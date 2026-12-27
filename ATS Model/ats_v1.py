import json
import re
from dataclasses import dataclass
from typing import Dict, List, Tuple, Set, Optional

try:
    from sentence_transformers import SentenceTransformer
    import numpy as np
except Exception:
    SentenceTransformer = None
    np = None


RE_WS = re.compile(r"\s+")

REQUIRED_TRIGGERS = [
    "required",
    "must",
    "minimum",
    "need to",
    "mandatory",
]

PREFERRED_TRIGGERS = [
    "preferred",
    "nice to have",
    "nice-to-have",
    "bonus",
    "plus",
]


@dataclass
class EvidencePair:
    jd: str
    cv: str


@dataclass
class ScoreResult:
    fit_level: str
    score: int
    cv_years: float
    jd_min_years: Optional[int]
    jd_max_years: Optional[int]
    years_score: float
    missing_must_haves: List[str]
    matched_must_haves: List[str]
    evidence: List[EvidencePair]
    unknown_required_lines: List[str]
    missing_unknown_requirements: List[str]
    warnings: List[str]
    confidence: float



class RoleExtractor:
    def __init__(self, roles: Dict[str, Dict[str, List[str]]]):
        self.patterns = self._build_patterns(roles)

    @staticmethod
    def _normalize(text: str) -> str:
        text = text.lower()
        text = text.replace("/", " ")
        text = re.sub(r"[^a-z0-9\+\#\.\s-]", " ", text)
        text = RE_WS.sub(" ", text).strip()
        return text

    def _build_patterns(self, roles: Dict[str, Dict[str, List[str]]]):
        patterns = []
        for _, group in roles.get("categories", {}).items():
            for canon, aliases in group.items():
                terms = [canon] + list(aliases or [])
                escaped = []
                for t in terms:
                    t = self._normalize(t)
                    if not t:
                        continue
                    pat = r"(?<![a-z0-9])" + re.escape(t) + r"(?![a-z0-9])"
                    escaped.append(pat)
                if escaped:
                    patterns.append((canon, re.compile("|".join(escaped))))
        return patterns

    def extract(self, text: str) -> Set[str]:
        text_n = self._normalize(text)
        found = set()
        for canon, pat in self.patterns:
            if pat.search(text_n):
                found.add(canon)
        return found

class SkillExtractor:
    def __init__(self, skills: Dict[str, Dict[str, List[str]]]):
        self.patterns = self._build_patterns(skills)

    @staticmethod
    def _normalize(text: str) -> str:
        text = text.lower()
        text = text.replace("/", " ")
        text = re.sub(r"[^a-z0-9\+\#\.\s-]", " ", text)
        text = RE_WS.sub(" ", text).strip()
        return text

    def _build_patterns(self, skills: Dict[str, Dict[str, List[str]]]):
        patterns = []
        for _, group in skills.get("categories", {}).items():
            for canon, aliases in group.items():
                terms = [canon] + list(aliases or [])
                escaped = []
                for t in terms:
                    t = self._normalize(t)
                    if not t:
                        continue
                    # word boundary on both sides for stability
                    pat = r"(?<![a-z0-9])" + re.escape(t) + r"(?![a-z0-9])"
                    escaped.append(pat)
                if escaped:
                    patterns.append((canon, re.compile("|".join(escaped))))
        return patterns

    def extract(self, text: str) -> Set[str]:
        text_n = self._normalize(text)
        found = set()
        for canon, pat in self.patterns:
            if pat.search(text_n):
                found.add(canon)
        return found


class ATSScorerV1:
    def __init__(self, skills_path: str, roles_path: str = None, use_embeddings: bool = False):
        with open(skills_path, "r", encoding="utf-8") as f:
            skills = json.load(f)
        self.extractor = SkillExtractor(skills)
        self.role_extractor = None
        if roles_path:
            with open(roles_path, 'r', encoding='utf-8') as rf:
                roles = json.load(rf)
            self.role_extractor = RoleExtractor(roles)
        self.use_embeddings = use_embeddings and SentenceTransformer is not None
        self.model = None
        if self.use_embeddings:
            self.model = SentenceTransformer("all-MiniLM-L6-v2")

    @staticmethod
    def _split_lines(text: str) -> List[str]:
        lines = [ln.strip() for ln in text.splitlines()]
        return [ln for ln in lines if ln]

    def _classify_jd_lines(self, jd_text: str) -> Tuple[List[str], List[str], List[str]]:
        required, preferred, other = [], [], []
        section = None
        for ln in self._split_lines(jd_text):
            ln_l = ln.lower().strip()
            if ln_l in {"requirements", "requirement"}:
                section = "required"
                continue
            if ln_l in {"preferred", "nice to have", "nice-to-have"}:
                section = "preferred"
                continue

            if any(t in ln_l for t in REQUIRED_TRIGGERS):
                required.append(ln)
            elif any(t in ln_l for t in PREFERRED_TRIGGERS):
                preferred.append(ln)
            elif section == "required":
                required.append(ln)
            elif section == "preferred":
                preferred.append(ln)
            else:
                other.append(ln)
        return required, preferred, other

    @staticmethod
    def _extract_unknown_candidates(line: str) -> List[str]:
        stop = {
            "and", "or", "with", "in", "of", "for", "to", "a", "an", "the",
            "experience", "knowledge", "required", "must", "minimum", "need",
            "preferred", "nice", "have", "skills", "skill", "ability", "understanding",
            "familiarity", "proficiency", "proficient", "strong", "good", "basic",
            "advanced", "hands", "hands-on", "hands-on experience", "years", "year",
        }
        tokens = re.findall(r"[A-Za-z0-9\.\+\#\-]+", line)
        candidates = []
        for t in tokens:
            tl = t.lower()
            if tl in stop:
                continue
            if any(ch.isupper() for ch in t) or any(ch in t for ch in [".", "+", "#", "-"]):
                candidates.append(t)
        # build 1-3 word chunks from remaining non-stop tokens
        cleaned = [t for t in tokens if t.lower() not in stop]
        for i in range(len(cleaned)):
            for j in range(i + 1, min(i + 3, len(cleaned)) + 1):
                chunk = " ".join(cleaned[i:j])
                if chunk and chunk not in candidates:
                    candidates.append(chunk)
        # dedupe preserve order
        seen = set()
        out = []
        for c in candidates:
            if c not in seen:
                seen.add(c)
                out.append(c)
        return out[:10]

    def _skill_sets(self, jd_text: str) -> Tuple[Set[str], Set[str], Set[str], List[str], List[str]]:
        req_lines, pref_lines, other_lines = self._classify_jd_lines(jd_text)
        must_have = set()
        nice_to_have = set()
        unknown_required_lines = []
        unknown_candidates = []
        for ln in req_lines:
            extracted = self.extractor.extract(ln)
            if extracted:
                must_have |= extracted
            else:
                unknown_required_lines.append(ln)
                unknown_candidates.extend(self._extract_unknown_candidates(ln))
        for ln in pref_lines:
            nice_to_have |= self.extractor.extract(ln)
        all_jd = self.extractor.extract(jd_text)
        # dedupe candidates
        seen = set()
        dedup = []
        for c in unknown_candidates:
            if c not in seen:
                seen.add(c)
                dedup.append(c)
        return must_have, nice_to_have, all_jd, unknown_required_lines, dedup

    
    def _must_have_evidence(self, jd_text: str, cv_text: str, matched: List[str], missing: List[str], max_items: int = 3) -> List[EvidencePair]:
        jd_lines = self._split_lines(jd_text)
        cv_lines = self._split_lines(cv_text)
        out = []

        # matched: show JD line that mentions the skill + CV line that mentions it
        for skill in matched[:max_items]:
            jd_line = next((ln for ln in jd_lines if skill in self.extractor.extract(ln)), "")
            cv_line = next((ln for ln in cv_lines if skill in self.extractor.extract(ln)), "")
            if jd_line or cv_line:
                out.append(EvidencePair(jd=jd_line or f"Requires: {skill}", cv=cv_line or f"Found skill: {skill}"))

        # missing: show JD line only
        for skill in missing[:max_items]:
            jd_line = next((ln for ln in jd_lines if skill in self.extractor.extract(ln)), "")
            if jd_line:
                out.append(EvidencePair(jd=jd_line, cv=f"Missing: {skill}"))

        return out


    def _estimate_years(self, text: str) -> float:
        # Estimate total years from date ranges in text.
        # Supports: "Jan 2020 - Present", "2019 - 2022", "2018–2021"
        lines = self._split_lines(text)
        ranges = []

        # Month map
        months = {
            "jan": 1, "january": 1, "feb": 2, "february": 2, "mar": 3, "march": 3,
            "apr": 4, "april": 4, "may": 5, "jun": 6, "june": 6, "jul": 7, "july": 7,
            "aug": 8, "august": 8, "sep": 9, "sept": 9, "september": 9, "oct": 10, "october": 10,
            "nov": 11, "november": 11, "dec": 12, "december": 12
        }

        def parse_date(s: str):
            s = s.lower().strip()
            if "present" in s or "current" in s:
                return (2026, 2)  # fixed current date in this environment
            m = re.search(r"(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)\w*\s+(\d{4})", s)
            if m:
                return (int(m.group(2)), months[m.group(1)])
            m = re.search(r"(\d{4})", s)
            if m:
                return (int(m.group(1)), 1)
            return None

        date_pat = re.compile(r"(?P<start>(?:[A-Za-z]{3,9}\s+\d{4})|(?:\d{4}))\s*(?:to|-|–)\s*(?P<end>(?:[A-Za-z]{3,9}\s+\d{4})|(?:\d{4})|(?:Present|Current))", re.IGNORECASE)

        for ln in lines:
            m = date_pat.search(ln)
            if not m:
                continue
            s = parse_date(m.group("start"))
            e = parse_date(m.group("end"))
            if not s or not e:
                continue
            # months delta
            start_m = s[0] * 12 + (s[1] - 1)
            end_m = e[0] * 12 + (e[1] - 1)
            if end_m > start_m and (end_m - start_m) < 600:
                ranges.append((start_m, end_m))

        # merge overlapping ranges to avoid double counting
        if ranges:
            ranges.sort()
            merged = [ranges[0]]
            for cur_start, cur_end in ranges[1:]:
                last_start, last_end = merged[-1]
                if cur_start <= last_end:
                    merged[-1] = (last_start, max(last_end, cur_end))
                else:
                    merged.append((cur_start, cur_end))
            total_months = sum(e - s for s, e in merged)
        else:
            total_months = 0

        # fallback: years mentioned like "3+ years"
        if total_months == 0:
            m = re.search(r"(\d{1,2})\s*\+?\s*years", text.lower())
            if m:
                return float(m.group(1))

        return round(total_months / 12.0, 1) if total_months > 0 else 0.0

    def _extract_jd_years(self, jd_text: str):
        # Extract min/max years from JD text
        t = jd_text.lower()
        m = re.search(r"(\d+)\s*[-–—]\s*(\d+)\s*years", t)
        if m:
            return int(m.group(1)), int(m.group(2))
        m = re.search(r"(\d+)\s*\+\s*years", t)
        if m:
            return int(m.group(1)), None
        m = re.search(r"(\d+)\s*years", t)
        if m:
            return int(m.group(1)), None
        return None, None

    def _years_score(self, cv_years: float, jd_min: int, jd_max: int) -> float:
        if jd_min is None:
            return 1.0
        if cv_years >= jd_min and (jd_max is None or cv_years <= jd_max + 5):
            return 1.0
        if cv_years >= 0.7 * jd_min:
            return 0.5
        return 0.0

    def _semantic_evidence(self, jd_text: str, cv_text: str, top_k: int = 3) -> List[EvidencePair]:
        if not self.use_embeddings or self.model is None:
            return []
        jd_lines = self._split_lines(jd_text)
        cv_lines = self._split_lines(cv_text)
        if not jd_lines or not cv_lines:
            return []
        jd_emb = self.model.encode(jd_lines, normalize_embeddings=True)
        cv_emb = self.model.encode(cv_lines, normalize_embeddings=True)
        sims = jd_emb @ cv_emb.T
        pairs = []
        for i, jd_line in enumerate(jd_lines):
            j = int(sims[i].argmax())
            pairs.append((float(sims[i][j]), jd_line, cv_lines[j]))
        pairs.sort(key=lambda x: x[0], reverse=True)
        out = []
        for _, jd_line, cv_line in pairs[:top_k]:
            out.append(EvidencePair(jd=jd_line, cv=cv_line))
        return out

    def score(self, cv_text: str, jd_text: str) -> ScoreResult:
        must_have, nice_to_have, all_jd, unknown_required_lines, unknown_candidates = self._skill_sets(jd_text)
        cv_years = self._estimate_years(cv_text)
        jd_min, jd_max = self._extract_jd_years(jd_text)
        years_score = self._years_score(cv_years, jd_min, jd_max)
        cv_skills = self.extractor.extract(cv_text)

        cv_roles = self.role_extractor.extract(cv_text) if self.role_extractor else set()
        jd_roles = self.role_extractor.extract(jd_text) if self.role_extractor else set()
        role_match = 1.0 if (jd_roles and cv_roles and (jd_roles & cv_roles)) else  0.0
        

        matched_must = sorted(list(must_have & cv_skills))
        missing_must = sorted(list(must_have - cv_skills))

        must_cov = (len(matched_must) / len(must_have)) if must_have else 1.0
        nice_cov = (len(nice_to_have & cv_skills) / len(nice_to_have)) if nice_to_have else 0.0
        overall_cov = (len(all_jd & cv_skills) / len(all_jd)) if all_jd else 0.0

        # semantic similarity (optional)
        sem_score = 0.0
        evidence = []
        if self.use_embeddings:
            evidence = self._semantic_evidence(jd_text, cv_text, top_k=3)
            if evidence:
                # naive proxy: average of top evidence similarities via embedding cosine
                # we don't expose raw similarity in output, only evidence lines
                sem_score = 1.0 if evidence else 0.0

        # weighted score (0-100)
        score = 100.0 * (
            0.40 * must_cov +
            0.15 * nice_cov +
            0.15 * overall_cov +
            0.20 * years_score +
            0.05 * role_match +
            0.05 * sem_score
        )

        # gates
        if must_cov < 0.6:
            score = min(score, 40.0)
        if years_score == 0.0:
            score = min(score, 50.0)
        # penalty for unknown required lines
        warnings = []
        confidence = 1.0
        if unknown_required_lines:
            warnings.append("JD has required skills not in taxonomy; score may be inflated")
            if len(unknown_required_lines) >= 3:
                score *= 0.80
                confidence = 0.7
            else:
                score *= 0.85
                confidence = 0.8

        if score < 50:
            fit = "weak"
        elif score < 75:
            fit = "medium"
        else:
            fit = "strong"

        # If no embedding evidence, add must-have evidence
        if not evidence:
            evidence = self._must_have_evidence(jd_text, cv_text, matched_must, missing_must, max_items=3)

        return ScoreResult(
            fit_level=fit,
            score=int(round(score)),
            cv_years=cv_years,
            jd_min_years=jd_min,
            jd_max_years=jd_max,
            years_score=years_score,
            missing_must_haves=missing_must,
            matched_must_haves=matched_must,
            evidence=evidence,
            unknown_required_lines=unknown_required_lines,
            missing_unknown_requirements=unknown_candidates,
            warnings=warnings,
            confidence=confidence,
        )


def score_from_files(cv_path: str, jd_path: str, skills_path: str, roles_path: str = None, use_embeddings: bool = False) -> dict:
    with open(cv_path, "r", encoding="utf-8") as f:
        cv_text = f.read()
    with open(jd_path, "r", encoding="utf-8") as f:
        jd_text = f.read()

    scorer = ATSScorerV1(skills_path, roles_path=roles_path, use_embeddings=use_embeddings)
    res = scorer.score(cv_text, jd_text)
    return {
        "fit_level": res.fit_level,
        "score": res.score,
        "cv_years": res.cv_years,
        "jd_min_years": res.jd_min_years,
        "jd_max_years": res.jd_max_years,
        "years_score": res.years_score,
        "missing_must_haves": res.missing_must_haves,
        "matched_must_haves": res.matched_must_haves,
        "evidence": [{"jd": e.jd, "cv": e.cv} for e in res.evidence],
        "unknown_required_lines": res.unknown_required_lines,
        "missing_unknown_requirements": res.missing_unknown_requirements,
        "warnings": res.warnings,
        "confidence": res.confidence,
        "continue": res.continue_scoring,
        "contor": res.contor,
        'role_match': res.role_match,
        'must_cov': res.must_cov,
        'nice_cov': res.nice_cov,
        'overall_cov': res.overall_cov,
    }
    

if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="ATS v1 scorer (raw text)")
    parser.add_argument("--cv", required=True, help="Path to CV text file")
    parser.add_argument("--jd", required=True, help="Path to JD text file")
    parser.add_argument("--skills", required=True, help="Path to skills.json")
    parser.add_argument("--roles", required=False, help="Path to roles.json (optional)")
    parser.add_argument("--embeddings", action="store_true", help="Use sentence-transformers for evidence")
    args = parser.parse_args()

    out = score_from_files(args.cv, args.jd, args.skills, roles_path=args.roles, use_embeddings=args.embeddings)
    print(json.dumps(out, indent=2, ensure_ascii=False))
