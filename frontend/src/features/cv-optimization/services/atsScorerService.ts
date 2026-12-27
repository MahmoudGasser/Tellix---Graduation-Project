import { extractJobDescriptionText } from "./cvOptimizationPipeline";
import type {
  AtsResultsSnapshot,
  AtsScorerResult,
  ParsedCvDocument,
} from "../types";

const ATS_SCORER_URL = import.meta.env.VITE_ATS_SCORER_URL?.trim();
const ATS_SCORER_MODE = import.meta.env.VITE_ATS_SCORER_MODE?.trim().toLowerCase() ?? "local";
const ATS_RESULTS_STORAGE_KEY = "ats-results-snapshot-v1";

interface RunAtsScorerParams {
  cvFile: File;
  jdFile: File | null;
  jdTextInput: string;
  parsedCv: ParsedCvDocument;
}

function normalizeToken(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9+#.\s]/g, "").replace(/\s+/g, " ");
}

function toTitleCase(value: string): string {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function unique(values: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  values.forEach((value) => {
    const trimmed = value.trim();
    if (!trimmed) return;

    const key = trimmed.toLowerCase();
    if (seen.has(key)) return;

    seen.add(key);
    result.push(trimmed);
  });

  return result;
}

function extractSkillCandidates(text: string, limit = 12): string[] {
  const lines = text
    .split(/\n|•|,|\||;/)
    .map((line) => line.trim())
    .filter(Boolean);

  const cleaned = lines
    .map((line) => line.replace(/^[-\d.)\s]+/, "").trim())
    .filter((line) => line.length >= 2 && line.length <= 40)
    .filter((line) => !/\b(responsibilit|requirement|qualification|experience|preferred)\b/i.test(line))
    .map((line) => line.replace(/\s{2,}/g, " "));

  return unique(cleaned).slice(0, limit);
}

function extractDetectedTitles(parsedCv: ParsedCvDocument): string[] {
  const topBlocks = [...parsedCv.content.blocks]
    .sort((a, b) => a.readingOrder - b.readingOrder)
    .slice(0, 12)
    .map((block) => block.text.trim())
    .filter(Boolean);

  return unique(
    topBlocks.filter(
      (line) =>
        line.length <= 70 &&
        /\b(engineer|developer|analyst|manager|designer|scientist|specialist|consultant|intern)\b/i.test(line),
    ),
  ).slice(0, 4);
}

function extractEstimatedYears(text: string): number | null {
  const match = text.match(/(\d+(?:\.\d+)?)\s*\+?\s*(?:years|yrs)/i);
  if (!match) return null;

  const years = Number(match[1]);
  return Number.isFinite(years) ? years : null;
}

function buildDemoResult(parsedCv: ParsedCvDocument, jdText: string): AtsScorerResult {
  const cvSkills = extractSkillCandidates(
    `${parsedCv.content.sections.skills ?? ""}\n${parsedCv.content.sections.experience ?? ""}`,
    18,
  );
  const jdSkills = extractSkillCandidates(jdText, 10);

  const cvSkillMap = new Map(cvSkills.map((skill) => [normalizeToken(skill), skill]));
  const matchedRequired = jdSkills.filter((skill) => cvSkillMap.has(normalizeToken(skill)));
  const missingRequired = jdSkills.filter((skill) => !cvSkillMap.has(normalizeToken(skill)));

  const preferredSkills = cvSkills
    .filter((skill) => !matchedRequired.some((matched) => normalizeToken(matched) === normalizeToken(skill)))
    .slice(0, 4);

  const requiredRatio = jdSkills.length ? matchedRequired.length / jdSkills.length : 0.72;
  const preferredRatio = preferredSkills.length ? Math.min(0.75, matchedRequired.length / Math.max(1, preferredSkills.length)) : 0.45;
  const titleDetected = extractDetectedTitles(parsedCv);
  const titleRatio = titleDetected.length ? 1 : 0.45;
  const yearsDetected = extractEstimatedYears(parsedCv.content.fullText);
  const jdYearsMatch = jdText.match(/(\d+)\s*\+?\s*(?:years|yrs)/i);
  const jdYearsMin = jdYearsMatch ? Number(jdYearsMatch[1]) : null;
  const yearsRatio =
    jdYearsMin && yearsDetected
      ? Math.min(1, yearsDetected / jdYearsMin)
      : yearsDetected
        ? 0.82
        : 0.55;
  const domainRatio = matchedRequired.length ? Math.min(1, 0.4 + matchedRequired.length / Math.max(1, jdSkills.length)) : 0.32;
  const educationRatio = /\b(bachelor|master|faculty|university|degree)\b/i.test(parsedCv.content.fullText) ? 1 : 0.45;

  const breakdown = {
    required: Number(requiredRatio.toFixed(2)),
    preferred: Number(preferredRatio.toFixed(2)),
    years: Number(yearsRatio.toFixed(2)),
    title: Number(titleRatio.toFixed(2)),
    domain: Number(domainRatio.toFixed(2)),
    education: Number(educationRatio.toFixed(2)),
  };

  const score = Math.round(
    breakdown.required * 55 +
      breakdown.preferred * 15 +
      breakdown.years * 15 +
      breakdown.title * 7 +
      breakdown.domain * 5 +
      breakdown.education * 3,
  );

  const fit_level = score >= 80 ? "high" : score >= 60 ? "medium" : "low";

  return {
    score,
    fit_level,
    normalization: {
      active_components: ["domain", "education", "preferred", "required", "title", "years"],
      weights_used: {
        required: 0.55,
        preferred: 0.15,
        years: 0.15,
        title: 0.07,
        domain: 0.05,
        education: 0.03,
      },
      component_contribution_pct: {
        required: Number((breakdown.required * 55).toFixed(1)),
        preferred: Number((breakdown.preferred * 15).toFixed(1)),
        years: Number((breakdown.years * 15).toFixed(1)),
        title: Number((breakdown.title * 7).toFixed(1)),
        domain: Number((breakdown.domain * 5).toFixed(1)),
        education: Number((breakdown.education * 3).toFixed(1)),
      },
    },
    breakdown,
    matches: {
      required_skills_matched: matchedRequired,
      required_skills_missing: missingRequired,
      required_phrases_matched: [],
      required_phrases_missing: [],
      preferred_skills_matched: preferredSkills.slice(0, Math.min(preferredSkills.length, 2)),
      preferred_skills_missing: preferredSkills.slice(2),
      preferred_phrases_matched: [],
      preferred_phrases_missing: [],
    },
    cv_summary: {
      detected_skills: cvSkills,
      estimated_years_experience: yearsDetected,
      detected_titles: titleDetected,
    },
    normalized_jd: {
      job_title: extractSkillCandidates(jdText, 1)[0] ?? "Target Role",
      seniority: /\b(senior|lead|principal)\b/i.test(jdText)
        ? "Senior"
        : /\b(junior|intern)\b/i.test(jdText)
          ? "Junior"
          : "Mid",
      required_skills: jdSkills,
      required_phrases: [],
      preferred_skills: preferredSkills,
      preferred_phrases: [],
      domain_keywords: unique(
        extractSkillCandidates(jdText, 6).filter((item) => item.split(/\s+/).length >= 2),
      ).slice(0, 3),
      responsibilities: jdText
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.length > 24)
        .slice(0, 5),
      education_requirements: /\b(bachelor|master|degree|university)\b/i.test(jdText)
        ? ["Degree requirement detected in job description"]
        : [],
      years_min: jdYearsMin,
      years_max: null,
    },
  };
}

function isAtsScorerResult(payload: unknown): payload is AtsScorerResult {
  if (!payload || typeof payload !== "object") return false;

  const candidate = payload as Record<string, unknown>;
  return typeof candidate.score === "number" && typeof candidate.fit_level === "string";
}

function unwrapAtsResponse(payload: unknown): AtsScorerResult {
  if (isAtsScorerResult(payload)) {
    return payload;
  }

  if (
    payload &&
    typeof payload === "object" &&
    "data" in payload &&
    isAtsScorerResult((payload as { data?: unknown }).data)
  ) {
    return (payload as { data: AtsScorerResult }).data;
  }

  throw new Error("ATS scorer returned an unexpected response shape.");
}

function buildSnapshot(
  result: AtsScorerResult,
  parsedCv: ParsedCvDocument,
  cvFile: File,
  jdSourceLabel: string,
  scorerMode: "local" | "remote",
): AtsResultsSnapshot {
  return {
    result,
    template: parsedCv.template,
    cvFileName: cvFile.name,
    jdSourceLabel,
    createdAtIso: new Date().toISOString(),
    scorerMode,
  };
}

function shouldUseRemoteAtsScorer(): boolean {
  return ATS_SCORER_MODE === "remote" && Boolean(ATS_SCORER_URL);
}

async function buildLocalSnapshot(
  parsedCv: ParsedCvDocument,
  cvFile: File,
  jdSourceLabel: string,
  finalJdText: string,
): Promise<AtsResultsSnapshot> {
  await new Promise((resolve) => window.setTimeout(resolve, 900));
  return buildSnapshot(buildDemoResult(parsedCv, finalJdText), parsedCv, cvFile, jdSourceLabel, "local");
}

export async function runAtsScorer({
  cvFile,
  jdFile,
  jdTextInput,
  parsedCv,
}: RunAtsScorerParams): Promise<AtsResultsSnapshot> {
  const extractedJdText = jdFile ? await extractJobDescriptionText(jdFile) : "";
  const finalJdText = jdTextInput.trim() || extractedJdText.trim();
  const jdSourceLabel = jdFile?.name ?? "Pasted job description";

  if (!finalJdText) {
    throw new Error("Job description content could not be read.");
  }

  if (!shouldUseRemoteAtsScorer()) {
    return buildLocalSnapshot(parsedCv, cvFile, jdSourceLabel, finalJdText);
  }

  const formData = new FormData();
  formData.append("cv_file", cvFile);
  formData.append("cv_filename", cvFile.name);
  formData.append("cv_text", parsedCv.content.fullText);
  formData.append("cv_sections", JSON.stringify(parsedCv.content.sections));
  formData.append("jd_text", finalJdText);
  formData.append("jd_source_label", jdSourceLabel);

  if (jdFile) {
    formData.append("jd_file", jdFile);
  }

  try {
    const response = await fetch(ATS_SCORER_URL!, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error((await response.text()) || "Failed to fetch ATS scorer results.");
    }

    const payload = await response.json();
    const result = unwrapAtsResponse(payload);
    return buildSnapshot(result, parsedCv, cvFile, jdSourceLabel, "remote");
  } catch {
    return buildLocalSnapshot(parsedCv, cvFile, jdSourceLabel, finalJdText);
  }
}

export function saveAtsResultsSnapshot(snapshot: AtsResultsSnapshot): void {
  sessionStorage.setItem(ATS_RESULTS_STORAGE_KEY, JSON.stringify(snapshot));
}

export function loadAtsResultsSnapshot(): AtsResultsSnapshot | null {
  const raw = sessionStorage.getItem(ATS_RESULTS_STORAGE_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as AtsResultsSnapshot;
  } catch {
    sessionStorage.removeItem(ATS_RESULTS_STORAGE_KEY);
    return null;
  }
}

export function getFitLabel(fitLevel: string): string {
  return toTitleCase(fitLevel || "unknown");
}

export function isRemoteAtsScorerEnabled(): boolean {
  return shouldUseRemoteAtsScorer();
}
