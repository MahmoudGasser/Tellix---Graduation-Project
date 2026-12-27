from __future__ import annotations

from dataclasses import dataclass, field
from difflib import SequenceMatcher
import os
import re
from typing import Any, Callable, Optional


SECTION_TYPE_SUMMARY = "summary"
SECTION_TYPE_SKILLS = "skills"
SECTION_TYPE_EXPERIENCE = "experience"
SECTION_TYPE_EDUCATION = "education"
SECTION_TYPE_PROJECTS = "projects"
SECTION_TYPE_CERTIFICATIONS = "certifications"
SECTION_TYPE_AWARDS = "awards"
SECTION_TYPE_OTHER = "other"


EDIT_REPLACE_SPAN = "REPLACE_SPAN"
EDIT_INSERT_AFTER_SECTION = "INSERT_AFTER_SECTION"
EDIT_INSERT_BULLET = "INSERT_BULLET"
EDIT_INSERT_SECTION = "INSERT_SECTION"
EDIT_MERGE_BULLETS = "MERGE_BULLETS"


BULLET_RE = re.compile(r"^(\s*)([\u2022\-\*])\s+(.+?)\s*$")
DATE_RE = re.compile(
    r"(\b\d{1,2}[/-]\d{2,4}\b)|(\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b)|(\b(?:present|current)\b)",
    re.IGNORECASE,
)


SECTION_ALIASES: dict[str, set[str]] = {
    SECTION_TYPE_SUMMARY: {
        "summary",
        "professional summary",
        "profile",
        "objective",
        "career objective",
        "about me",
    },
    SECTION_TYPE_SKILLS: {
        "skills",
        "technical skills",
        "core skills",
        "key skills",
        "competencies",
    },
    SECTION_TYPE_EXPERIENCE: {
        "experience",
        "work experience",
        "professional experience",
        "employment history",
        "employment",
    },
    SECTION_TYPE_EDUCATION: {
        "education",
        "academic background",
        "qualifications",
    },
    SECTION_TYPE_PROJECTS: {
        "projects",
        "personal projects",
        "selected projects",
        "project experience",
    },
    SECTION_TYPE_CERTIFICATIONS: {
        "certifications",
        "licenses & certifications",
        "licenses and certifications",
        "certificates",
    },
    SECTION_TYPE_AWARDS: {
        "awards",
        "honors",
        "achievements",
    },
}


@dataclass
class Line:
    index: int
    start: int
    end: int
    text: str
    raw: str


@dataclass
class Section:
    id: str
    type: str
    heading: str
    heading_line_index: int
    heading_start: int
    heading_end: int
    body_start: int
    body_end: int
    order: int


@dataclass
class Block:
    id: str
    section_id: str
    section_type: str
    type: str
    start: int
    end: int
    text: str
    order: int
    bullet_marker: Optional[str] = None
    indent: str = ""
    entry_id: Optional[str] = None
    metadata: dict[str, Any] = field(default_factory=dict)


@dataclass
class ExperienceEntry:
    id: str
    section_id: str
    order: int
    start: int
    end: int
    header_start: int
    header_end: int
    header_text: str
    company: str = ""
    title: str = ""
    date_range: str = ""
    bullet_block_ids: list[str] = field(default_factory=list)


@dataclass
class DocumentModel:
    raw_text: str
    lines: list[Line]
    sections: list[Section]
    blocks: list[Block]
    experience_entries: list[ExperienceEntry] = field(default_factory=list)
    metadata: dict[str, Any] = field(default_factory=dict)


@dataclass
class AnchorCandidate:
    item_id: str
    json_path: str
    target_type: str
    target_id: Optional[str]
    start: Optional[int]
    end: Optional[int]
    confidence: float
    method: str
    reason: str
    source_text: str
    matched_text: str = ""
    metadata: dict[str, Any] = field(default_factory=dict)


@dataclass
class EditOperation:
    op_id: str
    type: str
    start: int
    end: int
    new_text: str
    source_json_path: str
    confidence: float
    reason: str
    metadata: dict[str, Any] = field(default_factory=dict)


@dataclass
class SimilarityScores:
    exact: float
    fuzzy: float
    semantic: float
    structural: float
    final: float


_SENTENCE_MODEL = None


ENTRY_SIGNAL_WEIGHTS = {
    "company_overlap": 0.28,
    "title_overlap": 0.24,
    "date_compatibility": 0.14,
    "skill_overlap": 0.14,
    "bullet_similarity": 0.20,
}
ENTRY_MATCH_THRESHOLD = 0.42
ENTRY_REPLACE_CONFIDENCE_THRESHOLD = 0.58
ENTRY_INSERT_CONFIDENCE_THRESHOLD = 0.40


@dataclass
class EntryMatchScore:
    company_score: float
    title_score: float
    date_score: float
    skill_score: float
    bullet_score: float
    weighted_score: float


@dataclass
class SectionStyle:
    heading_case: str
    bullet_marker: str
    indent: str
    spacing: int
    date_format: str


def _normalize_text(value: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"[^\w\s#+./-]", " ", value.lower())).strip()


def _lexical_similarity(a: str, b: str) -> float:
    na, nb = _normalize_text(a), _normalize_text(b)
    if not na or not nb:
        return 0.0
    return SequenceMatcher(None, na, nb).ratio()


def _token_set_similarity(a: str, b: str) -> float:
    ta = set(_normalize_text(a).split())
    tb = set(_normalize_text(b).split())
    if not ta or not tb:
        return 0.0
    return len(ta & tb) / len(ta | tb)


def _extract_skill_terms(text: str) -> set[str]:
    words = [_normalize_text(w) for w in re.findall(r"\b[A-Za-z][A-Za-z0-9+#./-]{1,}\b", text)]
    return {w for w in words if len(w) >= 2}


def score_company_overlap(item_company: str, entry_company: str) -> float:
    if not item_company or not entry_company:
        return 0.0
    return _token_set_similarity(item_company, entry_company)


def score_title_overlap(item_title: str, entry_title: str) -> float:
    if not item_title or not entry_title:
        return 0.0
    return _token_set_similarity(item_title, entry_title)


def score_date_compatibility(item_date: str, entry_date: str) -> float:
    if not item_date or not entry_date:
        return 0.0
    ni = _normalize_text(item_date)
    ne = _normalize_text(entry_date)
    if ni == ne:
        return 1.0
    return _token_set_similarity(ni, ne)


def score_skill_overlap(item_skills: list[str], entry_text: str) -> float:
    if not item_skills:
        return 0.0
    item_terms = set()
    for skill in item_skills:
        item_terms |= _extract_skill_terms(skill)
    entry_terms = _extract_skill_terms(entry_text)
    if not item_terms or not entry_terms:
        return 0.0
    return len(item_terms & entry_terms) / len(item_terms)


def score_bullet_similarity(
    source_bullet: str,
    entry_bullets_text: str,
    *,
    use_semantic: bool,
    semantic_provider: Optional[Callable[[str, str], float]],
) -> float:
    if not source_bullet or not entry_bullets_text:
        return 0.0
    return compute_similarity_scores(
        source_bullet,
        entry_bullets_text,
        use_semantic=use_semantic,
        semantic_provider=semantic_provider,
    ).final


def _is_heading_candidate(text: str) -> bool:
    stripped = text.strip()
    if not stripped or len(stripped) > 70:
        return False
    if stripped.endswith("."):
        return False
    if BULLET_RE.match(stripped):
        return False
    if stripped.count(".") > 1:
        return False
    words = stripped.split()
    if len(words) > 7:
        return False
    return stripped.isupper() or bool(_classify_heading(stripped))


def _classify_heading(line_text: str) -> Optional[str]:
    clean = re.sub(r"[:\-\|]+$", "", line_text.strip()).lower()
    clean = re.sub(r"\s+", " ", clean)
    if not clean:
        return None
    for section_type, aliases in SECTION_ALIASES.items():
        if clean in aliases:
            return section_type
    if "experience" in clean and len(clean.split()) <= 4:
        return SECTION_TYPE_EXPERIENCE
    if "skill" in clean and len(clean.split()) <= 4:
        return SECTION_TYPE_SKILLS
    if re.fullmatch(r"(professional\s+)?(summary|objective|profile|about me|career objective)", clean):
        return SECTION_TYPE_SUMMARY
    if "education" in clean:
        return SECTION_TYPE_EDUCATION
    if "project" in clean:
        return SECTION_TYPE_PROJECTS
    if "cert" in clean:
        return SECTION_TYPE_CERTIFICATIONS
    if "award" in clean or "honor" in clean:
        return SECTION_TYPE_AWARDS
    return None


def _build_lines(raw_cv_text: str) -> list[Line]:
    lines: list[Line] = []
    cursor = 0
    for idx, raw in enumerate(raw_cv_text.splitlines(keepends=True)):
        start = cursor
        cursor += len(raw)
        lines.append(Line(index=idx, start=start, end=cursor, text=raw.rstrip("\n"), raw=raw))
    if not raw_cv_text.endswith("\n"):
        if lines:
            lines[-1].end = len(raw_cv_text)
        else:
            lines = [Line(index=0, start=0, end=len(raw_cv_text), text=raw_cv_text, raw=raw_cv_text)]
    return lines


def detect_sections(lines: list[Line]) -> list[Section]:
    section_heads: list[tuple[int, str]] = []
    for line in lines:
        if not _is_heading_candidate(line.text):
            continue
        section_type = _classify_heading(line.text)
        if section_type:
            section_heads.append((line.index, section_type))

    if not section_heads:
        return [
            Section(
                id="sec_0",
                type=SECTION_TYPE_OTHER,
                heading="",
                heading_line_index=0 if lines else -1,
                heading_start=0,
                heading_end=0,
                body_start=0,
                body_end=lines[-1].end if lines else 0,
                order=0,
            )
        ]

    sections: list[Section] = []
    for order, (line_idx, section_type) in enumerate(section_heads):
        head_line = lines[line_idx]
        next_head_idx = section_heads[order + 1][0] if order + 1 < len(section_heads) else len(lines)
        body_start = head_line.end
        body_end = lines[next_head_idx - 1].end if next_head_idx - 1 >= 0 else body_start
        sections.append(
            Section(
                id=f"sec_{order}",
                type=section_type,
                heading=head_line.text.strip(),
                heading_line_index=line_idx,
                heading_start=head_line.start,
                heading_end=head_line.end,
                body_start=body_start,
                body_end=max(body_start, body_end),
                order=order,
            )
        )
    return sections


def extract_blocks(raw_cv_text: str, sections: list[Section]) -> list[Block]:
    blocks: list[Block] = []
    block_order = 0
    for section in sections:
        body = raw_cv_text[section.body_start : section.body_end]
        if not body:
            continue

        local_cursor = 0
        current_para_start: Optional[int] = None
        current_para_lines: list[str] = []

        for raw_line in body.splitlines(keepends=True):
            line_text = raw_line.rstrip("\n")
            global_start = section.body_start + local_cursor
            global_end = global_start + len(raw_line)
            local_cursor += len(raw_line)

            bullet_match = BULLET_RE.match(line_text)
            if bullet_match:
                if current_para_lines and current_para_start is not None:
                    para_text = "".join(current_para_lines).strip()
                    if para_text:
                        blocks.append(
                            Block(
                                id=f"blk_{block_order}",
                                section_id=section.id,
                                section_type=section.type,
                                type="paragraph",
                                start=current_para_start,
                                end=global_start,
                                text=para_text,
                                order=block_order,
                            )
                        )
                        block_order += 1
                current_para_start = None
                current_para_lines = []
                blocks.append(
                    Block(
                        id=f"blk_{block_order}",
                        section_id=section.id,
                        section_type=section.type,
                        type="bullet",
                        start=global_start,
                        end=global_end,
                        text=bullet_match.group(3).strip(),
                        order=block_order,
                        bullet_marker=bullet_match.group(2),
                        indent=bullet_match.group(1),
                    )
                )
                block_order += 1
                continue

            stripped = line_text.strip()
            if section.type == SECTION_TYPE_EXPERIENCE and stripped and not BULLET_RE.match(line_text):
                looks_entry = bool(DATE_RE.search(stripped)) and len(stripped.split()) <= 18
                if looks_entry:
                    blocks.append(
                        Block(
                            id=f"blk_{block_order}",
                            section_id=section.id,
                            section_type=section.type,
                            type="experience_entry",
                            start=global_start,
                            end=global_end,
                            text=stripped,
                            order=block_order,
                        )
                    )
                    block_order += 1

            if not stripped:
                if current_para_lines and current_para_start is not None:
                    para_text = "".join(current_para_lines).strip()
                    if para_text:
                        blocks.append(
                            Block(
                                id=f"blk_{block_order}",
                                section_id=section.id,
                                section_type=section.type,
                                type="paragraph",
                                start=current_para_start,
                                end=global_start,
                                text=para_text,
                                order=block_order,
                            )
                        )
                        block_order += 1
                current_para_start = None
                current_para_lines = []
                continue

            if current_para_start is None:
                current_para_start = global_start
            current_para_lines.append(raw_line)

        if current_para_lines and current_para_start is not None:
            para_text = "".join(current_para_lines).strip()
            if para_text:
                blocks.append(
                    Block(
                        id=f"blk_{block_order}",
                        section_id=section.id,
                        section_type=section.type,
                        type="paragraph",
                        start=current_para_start,
                        end=section.body_end,
                        text=para_text,
                        order=block_order,
                    )
                )
                block_order += 1
    return blocks


def _slice_lines(lines: list[Line], start: int, end: int) -> list[Line]:
    return [ln for ln in lines if ln.start >= start and ln.end <= end]


def _parse_entry_header(header_text: str) -> tuple[str, str, str]:
    clean = re.sub(r"\s+", " ", header_text.strip())
    parts = [p.strip() for p in re.split(r"\s*[|\u2014\-]\s*", clean) if p.strip()]
    company = ""
    title = ""
    date_range = ""

    if parts:
        date_candidates = [p for p in parts if DATE_RE.search(p)]
        if date_candidates:
            date_range = date_candidates[-1]
        non_date = [p for p in parts if p != date_range]
        if len(non_date) >= 2:
            title, company = non_date[0], non_date[1]
        elif len(non_date) == 1:
            title = non_date[0]

    if not date_range:
        m = DATE_RE.search(clean)
        if m:
            date_range = clean[m.start() :].strip()

    return company, title, date_range


def extract_experience_entries(doc: DocumentModel) -> list[ExperienceEntry]:
    entries: list[ExperienceEntry] = []
    exp_sections = [s for s in doc.sections if s.type == SECTION_TYPE_EXPERIENCE]
    if not exp_sections:
        return entries

    entry_counter = 0
    for section in exp_sections:
        section_lines = _slice_lines(doc.lines, section.body_start, section.body_end)
        if not section_lines:
            continue

        header_line_indices: list[int] = []
        for idx, line in enumerate(section_lines):
            text = line.text.strip()
            if not text or BULLET_RE.match(text):
                continue
            looks_header = False
            if DATE_RE.search(text) and len(text.split()) <= 18:
                looks_header = True
            if any(sep in text for sep in ("|", "—", " - ")) and len(text.split()) <= 20:
                looks_header = True
            if looks_header:
                header_line_indices.append(idx)

        if not header_line_indices:
            entry = ExperienceEntry(
                id=f"entry_{entry_counter}",
                section_id=section.id,
                order=entry_counter,
                start=section.body_start,
                end=section.body_end,
                header_start=section.body_start,
                header_end=section.body_start,
                header_text="",
            )
            entries.append(entry)
            entry_counter += 1
            continue

        for local_order, line_idx in enumerate(header_line_indices):
            line = section_lines[line_idx]
            next_idx = header_line_indices[local_order + 1] if local_order + 1 < len(header_line_indices) else len(section_lines)
            end = section_lines[next_idx - 1].end if next_idx > 0 else section.body_end
            company, title, date_range = _parse_entry_header(line.text)
            entry = ExperienceEntry(
                id=f"entry_{entry_counter}",
                section_id=section.id,
                order=entry_counter,
                start=line.start,
                end=max(line.end, end),
                header_start=line.start,
                header_end=line.end,
                header_text=line.text.strip(),
                company=company,
                title=title,
                date_range=date_range,
            )
            entries.append(entry)
            entry_counter += 1

    bullet_blocks = [b for b in doc.blocks if b.section_type == SECTION_TYPE_EXPERIENCE and b.type == "bullet"]
    for block in bullet_blocks:
        candidates = [e for e in entries if e.section_id == block.section_id and e.start <= block.start <= e.end]
        if not candidates:
            candidates = [e for e in entries if e.section_id == block.section_id and e.start <= block.start]
        if not candidates:
            continue
        selected = max(candidates, key=lambda e: e.start)
        block.entry_id = selected.id
        selected.bullet_block_ids.append(block.id)

    return entries


def build_document_model(raw_cv_text: str) -> DocumentModel:
    lines = _build_lines(raw_cv_text)
    sections = detect_sections(lines)
    blocks = extract_blocks(raw_cv_text, sections)
    doc = DocumentModel(raw_text=raw_cv_text, lines=lines, sections=sections, blocks=blocks)
    doc.experience_entries = extract_experience_entries(doc)
    return doc


def _get_injector_options(optimized_json: dict[str, Any]) -> dict[str, Any]:
    options = optimized_json.get("_injector_options", {})
    return options if isinstance(options, dict) else {}


def semantic_similarity_enabled(optimized_json: dict[str, Any]) -> bool:
    options = _get_injector_options(optimized_json)
    if "enable_semantic" in options:
        return bool(options["enable_semantic"])
    env = os.environ.get("CV_INJECTOR_ENABLE_SEMANTIC", "0").lower()
    return env in {"1", "true", "yes", "on"}


def _default_semantic_similarity(a: str, b: str) -> float:
    global _SENTENCE_MODEL
    try:
        if _SENTENCE_MODEL is None:
            from sentence_transformers import SentenceTransformer  # type: ignore

            _SENTENCE_MODEL = SentenceTransformer("all-MiniLM-L6-v2")
        vectors = _SENTENCE_MODEL.encode([a, b])
        va = vectors[0]
        vb = vectors[1]
        dot = float((va * vb).sum())
        norm_a = float((va * va).sum()) ** 0.5
        norm_b = float((vb * vb).sum()) ** 0.5
        if norm_a == 0 or norm_b == 0:
            return 0.0
        return max(0.0, min(1.0, dot / (norm_a * norm_b)))
    except Exception:
        return 0.0


def compute_similarity_scores(
    source_text: str,
    target_text: str,
    *,
    use_semantic: bool,
    semantic_provider: Optional[Callable[[str, str], float]] = None,
) -> SimilarityScores:
    exact = 1.0 if _normalize_text(source_text) == _normalize_text(target_text) else 0.0
    lexical = _lexical_similarity(source_text, target_text)
    token = _token_set_similarity(source_text, target_text)
    fuzzy = (0.7 * lexical) + (0.3 * token)

    semantic = 0.0
    if use_semantic:
        provider = semantic_provider or _default_semantic_similarity
        semantic = max(0.0, min(1.0, provider(source_text, target_text)))

    structural = max(exact, fuzzy)
    if use_semantic:
        final = (0.45 * exact) + (0.35 * fuzzy) + (0.20 * semantic)
        if structural < 0.3:
            final = min(final, 0.62)
    else:
        final = (0.55 * exact) + (0.45 * fuzzy)

    return SimilarityScores(exact=exact, fuzzy=fuzzy, semantic=semantic, structural=structural, final=final)


def rank_anchor_candidates(
    candidates: list[tuple[Block, SimilarityScores, dict[str, Any]]],
    *,
    min_structural: float,
) -> list[tuple[Block, SimilarityScores, dict[str, Any]]]:
    filtered = [c for c in candidates if c[1].structural >= min_structural]
    return sorted(filtered, key=lambda c: (c[1].final, c[1].structural), reverse=True)


def _extract_summary_candidate(optimized_json: dict[str, Any]) -> Optional[str]:
    for key in ("summary", "objective", "professional_summary", "profile"):
        value = optimized_json.get(key)
        if isinstance(value, str) and value.strip():
            return value.strip()
    return None


def _extract_skill_candidates(optimized_json: dict[str, Any]) -> list[str]:
    result: list[str] = []
    skills_obj = optimized_json.get("skills")
    if isinstance(skills_obj, dict):
        for bucket in ("strong", "medium"):
            items = skills_obj.get(bucket, [])
            if isinstance(items, list):
                for item in items:
                    if isinstance(item, dict):
                        skill = item.get("skill")
                        if isinstance(skill, str) and skill.strip():
                            result.append(skill.strip())
                    elif isinstance(item, str) and item.strip():
                        result.append(item.strip())

    for key in ("technical_skills", "skills_list", "skills"):
        value = optimized_json.get(key)
        if isinstance(value, list):
            for item in value:
                if isinstance(item, str) and item.strip():
                    result.append(item.strip())

    dedup: list[str] = []
    seen = set()
    for skill in result:
        norm = _normalize_text(skill)
        if norm and norm not in seen:
            seen.add(norm)
            dedup.append(skill)
    return dedup


def _extract_experience_items(optimized_json: dict[str, Any]) -> list[dict[str, Any]]:
    items: list[dict[str, Any]] = []
    experiences = optimized_json.get("experiences")
    if not isinstance(experiences, dict):
        return items
    for bucket in ("strong", "medium"):
        bucket_items = experiences.get(bucket, [])
        if not isinstance(bucket_items, list):
            continue
        for idx, item in enumerate(bucket_items):
            if not isinstance(item, dict):
                continue
            original = item.get("original")
            improved = item.get("improved") or item.get("soft_improved")
            if not (isinstance(original, str) and isinstance(improved, str) and original.strip() and improved.strip()):
                continue
            items.append(
                {
                    "id": f"exp_{bucket}_{idx}",
                    "json_path": f"experiences.{bucket}[{idx}]",
                    "original": original.strip(),
                    "improved": improved.strip(),
                    "bucket": bucket,
                    "company": str(item.get("company") or item.get("company_name") or "").strip(),
                    "title": str(item.get("title") or item.get("role") or "").strip(),
                    "date_range": str(item.get("duration") or item.get("dates") or "").strip(),
                    "skills": [str(x).strip() for x in (item.get("skills") or item.get("tech") or []) if str(x).strip()],
                }
            )
    return items


def _extract_project_items(optimized_json: dict[str, Any]) -> list[dict[str, str]]:
    items: list[dict[str, str]] = []
    enh = optimized_json.get("project_enhancements")
    if isinstance(enh, list):
        for idx, item in enumerate(enh):
            if not isinstance(item, dict):
                continue
            improved = item.get("improved")
            original = item.get("original")
            if isinstance(improved, str) and improved.strip():
                items.append(
                    {
                        "id": f"project_enh_{idx}",
                        "json_path": f"project_enhancements[{idx}]",
                        "text": improved.strip(),
                        "original": str(original or "").strip(),
                    }
                )
    projects = optimized_json.get("projects")
    if isinstance(projects, list):
        for idx, item in enumerate(projects):
            if isinstance(item, dict):
                name = str(item.get("project_name") or item.get("name") or "").strip()
                desc = str(item.get("description") or "").strip()
                if name or desc:
                    text = f"{name}: {desc}".strip(": ")
                    items.append(
                        {
                            "id": f"project_{idx}",
                            "json_path": f"projects[{idx}]",
                            "text": text,
                            "original": "",
                        }
                    )
            elif isinstance(item, str) and item.strip():
                items.append(
                    {
                        "id": f"project_{idx}",
                        "json_path": f"projects[{idx}]",
                        "text": item.strip(),
                        "original": "",
                    }
                )
    return items


def _extract_certification_items(optimized_json: dict[str, Any]) -> list[dict[str, str]]:
    values = optimized_json.get("certifications") or optimized_json.get("certs")
    if not isinstance(values, list):
        return []
    items: list[dict[str, str]] = []
    for idx, item in enumerate(values):
        if isinstance(item, dict):
            name = str(item.get("name") or item.get("title") or "").strip()
            issuer = str(item.get("issuer") or item.get("organization") or "").strip()
            date = str(item.get("date") or "").strip()
            text = " - ".join([x for x in (name, issuer, date) if x])
            if text:
                items.append({"id": f"cert_{idx}", "json_path": f"certifications[{idx}]", "text": text})
        elif isinstance(item, str) and item.strip():
            items.append({"id": f"cert_{idx}", "json_path": f"certifications[{idx}]", "text": item.strip()})
    return items


def _extract_award_items(optimized_json: dict[str, Any]) -> list[dict[str, str]]:
    values = optimized_json.get("awards") or optimized_json.get("honors")
    if not isinstance(values, list):
        return []
    items: list[dict[str, str]] = []
    for idx, item in enumerate(values):
        if isinstance(item, dict):
            name = str(item.get("name") or item.get("title") or "").strip()
            issuer = str(item.get("issuer") or item.get("organization") or "").strip()
            date = str(item.get("date") or "").strip()
            text = " - ".join([x for x in (name, issuer, date) if x])
            if text:
                items.append({"id": f"award_{idx}", "json_path": f"awards[{idx}]", "text": text})
        elif isinstance(item, str) and item.strip():
            items.append({"id": f"award_{idx}", "json_path": f"awards[{idx}]", "text": item.strip()})
    return items


def _find_section(doc: DocumentModel, section_type: str) -> Optional[Section]:
    return next((s for s in doc.sections if s.type == section_type), None)


def detect_optional_sections(doc: DocumentModel) -> dict[str, Optional[Section]]:
    return {
        SECTION_TYPE_PROJECTS: _find_section(doc, SECTION_TYPE_PROJECTS),
        SECTION_TYPE_CERTIFICATIONS: _find_section(doc, SECTION_TYPE_CERTIFICATIONS),
        SECTION_TYPE_AWARDS: _find_section(doc, SECTION_TYPE_AWARDS),
    }


def _find_insert_position_for_new_section(doc: DocumentModel, preferred_before: tuple[str, ...]) -> int:
    for sec in doc.sections:
        if sec.type in preferred_before:
            return sec.heading_start
    if doc.sections:
        return doc.sections[-1].body_end
    return len(doc.raw_text)


def infer_section_style(doc: DocumentModel) -> SectionStyle:
    existing_headings = [s.heading for s in doc.sections if s.heading.strip()]
    if existing_headings:
        upper = sum(1 for h in existing_headings if h.isupper())
        title = sum(1 for h in existing_headings if h.istitle())
        lower = sum(1 for h in existing_headings if h.islower())
        if upper >= max(title, lower):
            heading_case = "upper"
        elif title >= max(upper, lower):
            heading_case = "title"
        elif lower >= max(upper, title):
            heading_case = "lower"
        else:
            heading_case = "mixed"
    else:
        heading_case = "title"

    indent, marker = _preferred_bullet_style(doc)
    spacing_candidates: list[int] = []
    for idx, section in enumerate(doc.sections[:-1]):
        next_section = doc.sections[idx + 1]
        between = doc.raw_text[section.body_end : next_section.heading_start]
        blank_lines = len([ln for ln in between.splitlines() if not ln.strip()])
        spacing_candidates.append(blank_lines)
    spacing = round(sum(spacing_candidates) / len(spacing_candidates)) if spacing_candidates else 1
    spacing = max(1, min(3, spacing))

    date_format = "mixed"
    for line in doc.lines:
        t = line.text.strip()
        if not t:
            continue
        if re.search(r"\b\d{1,2}/\d{2,4}\b", t):
            date_format = "slash"
            break
        if re.search(r"\b\d{1,2}-\d{2,4}\b", t):
            date_format = "dash"
            break
        if re.search(r"\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b", t, re.IGNORECASE):
            date_format = "month_name"
            break

    return SectionStyle(
        heading_case=heading_case,
        bullet_marker=marker,
        indent=indent,
        spacing=spacing,
        date_format=date_format,
    )


def apply_section_style(style: SectionStyle, heading: str) -> str:
    if style.heading_case == "upper":
        return heading.upper()
    if style.heading_case == "lower":
        return heading.lower()
    if style.heading_case == "title":
        return heading.title()
    return heading


def format_inserted_section(heading: str, items: list[str], style: SectionStyle) -> str:
    styled_heading = apply_section_style(style, heading)
    body = "\n".join(f"{style.indent}{style.bullet_marker} {item}" for item in items)
    return f"{styled_heading}\n{body}\n" + ("\n" * style.spacing)


def _format_section_heading(section_type: str, doc: DocumentModel) -> str:
    style = doc.metadata.get("section_style") or infer_section_style(doc)
    titles = {
        SECTION_TYPE_SUMMARY: "Summary",
        SECTION_TYPE_SKILLS: "Skills",
        SECTION_TYPE_EXPERIENCE: "Experience",
        SECTION_TYPE_EDUCATION: "Education",
        SECTION_TYPE_PROJECTS: "Projects",
        SECTION_TYPE_CERTIFICATIONS: "Certifications",
        SECTION_TYPE_AWARDS: "Awards",
    }
    heading = titles.get(section_type, "Section")
    return apply_section_style(style, heading)


def _collect_section_blocks(doc: DocumentModel, section_type: str, block_type: Optional[str] = None) -> list[Block]:
    blocks = [b for b in doc.blocks if b.section_type == section_type]
    if block_type:
        blocks = [b for b in blocks if b.type == block_type]
    return blocks


def _is_near_duplicate(candidate: str, existing_texts: list[str], threshold: float = 0.86) -> bool:
    norm = _normalize_text(candidate)
    if not norm:
        return True
    for text in existing_texts:
        if _normalize_text(text) == norm:
            return True
        if _lexical_similarity(candidate, text) >= threshold:
            return True
    return False


def _preferred_bullet_style(doc: DocumentModel, section_type: Optional[str] = None) -> tuple[str, str]:
    blocks = doc.blocks
    if section_type:
        blocks = [b for b in blocks if b.section_type == section_type]
    bullets = [b for b in blocks if b.type == "bullet"]
    if bullets:
        return bullets[0].indent, bullets[0].bullet_marker or "•"
    return "", "•"


def _extract_existing_skills_from_section(doc: DocumentModel, skills_section: Section) -> tuple[list[str], str]:
    section_blocks = [b for b in doc.blocks if b.section_id == skills_section.id]
    bullet_blocks = [b for b in section_blocks if b.type == "bullet"]
    if bullet_blocks:
        return [b.text.strip() for b in bullet_blocks], "bullets"
    body = doc.raw_text[skills_section.body_start : skills_section.body_end]
    lines = [ln.strip() for ln in body.splitlines() if ln.strip()]
    if len(lines) > 1 and all(len(ln.split()) <= 5 for ln in lines):
        return lines, "line_list"
    merged = " ".join(lines)
    return [x.strip() for x in re.split(r"[,\|/]", merged) if x.strip()], "inline"


def compute_entry_match_scores(
    item: dict[str, Any],
    entry: ExperienceEntry,
    doc: DocumentModel,
    *,
    use_semantic: bool,
    semantic_provider: Optional[Callable[[str, str], float]],
) -> EntryMatchScore:
    bullets = [b for b in doc.blocks if b.id in entry.bullet_block_ids]
    entry_bullets_text = " ".join(b.text for b in bullets)
    entry_all_text = " ".join([entry.header_text, entry.company, entry.title, entry.date_range, entry_bullets_text]).strip()

    company_score = score_company_overlap(str(item.get("company", "")), entry.company)
    title_score = score_title_overlap(str(item.get("title", "")), entry.title)
    date_score = score_date_compatibility(str(item.get("date_range", "")), entry.date_range)
    skill_score = score_skill_overlap(item.get("skills", []) or [], entry_all_text)
    bullet_score = score_bullet_similarity(
        str(item.get("original", "")),
        entry_bullets_text or entry_all_text,
        use_semantic=use_semantic,
        semantic_provider=semantic_provider,
    )

    weighted = (
        (ENTRY_SIGNAL_WEIGHTS["company_overlap"] * company_score)
        + (ENTRY_SIGNAL_WEIGHTS["title_overlap"] * title_score)
        + (ENTRY_SIGNAL_WEIGHTS["date_compatibility"] * date_score)
        + (ENTRY_SIGNAL_WEIGHTS["skill_overlap"] * skill_score)
        + (ENTRY_SIGNAL_WEIGHTS["bullet_similarity"] * bullet_score)
    )
    return EntryMatchScore(
        company_score=company_score,
        title_score=title_score,
        date_score=date_score,
        skill_score=skill_score,
        bullet_score=bullet_score,
        weighted_score=weighted,
    )


def match_experience_entry(
    item: dict[str, Any],
    entries: list[ExperienceEntry],
    doc: DocumentModel,
    use_semantic: bool,
    semantic_provider: Optional[Callable[[str, str], float]],
) -> tuple[Optional[ExperienceEntry], list[dict[str, Any]]]:
    if not entries:
        return None, []

    scored: list[tuple[ExperienceEntry, EntryMatchScore]] = []
    for entry in entries:
        scored.append(
            (
                entry,
                compute_entry_match_scores(
                    item,
                    entry,
                    doc,
                    use_semantic=use_semantic,
                    semantic_provider=semantic_provider,
                ),
            )
        )

    scored.sort(key=lambda x: x[1].weighted_score, reverse=True)
    diagnostics = [
        {
            "entry_id": entry.id,
            "company": entry.company,
            "title": entry.title,
            "date_range": entry.date_range,
            "scores": {
                "company_overlap": round(score.company_score, 4),
                "title_overlap": round(score.title_score, 4),
                "date_compatibility": round(score.date_score, 4),
                "skill_overlap": round(score.skill_score, 4),
                "bullet_similarity": round(score.bullet_score, 4),
                "weighted_score": round(score.weighted_score, 4),
            },
        }
        for entry, score in scored
    ]

    if scored and scored[0][1].weighted_score >= ENTRY_MATCH_THRESHOLD:
        return scored[0][0], diagnostics
    return None, diagnostics


def find_experience_bullet_anchors(
    doc: DocumentModel,
    experience_items: list[dict[str, Any]],
    *,
    use_semantic: bool,
    semantic_provider: Optional[Callable[[str, str], float]],
) -> list[AnchorCandidate]:
    anchors: list[AnchorCandidate] = []
    all_exp_bullets = [b for b in doc.blocks if b.section_type == SECTION_TYPE_EXPERIENCE and b.type == "bullet"]

    for item in experience_items:
        item_entry, entry_diagnostics = match_experience_entry(
            item,
            doc.experience_entries,
            doc,
            use_semantic,
            semantic_provider,
        )
        candidate_blocks = all_exp_bullets
        scope = "section"
        entry_match_confidence = 0.0
        chosen_entry = None
        if item_entry and item_entry.bullet_block_ids:
            candidate_blocks = [b for b in all_exp_bullets if b.id in item_entry.bullet_block_ids]
            scope = "entry"
            chosen_entry = next((x for x in entry_diagnostics if x["entry_id"] == item_entry.id), None)
            entry_match_confidence = (chosen_entry or {}).get("scores", {}).get("weighted_score", 0.0)

        candidates: list[tuple[Block, SimilarityScores, dict[str, Any]]] = []
        for block in candidate_blocks:
            scores = compute_similarity_scores(
                item["original"],
                block.text,
                use_semantic=use_semantic,
                semantic_provider=semantic_provider,
            )
            candidates.append((block, scores, {"scope": scope, "entry_id": block.entry_id}))

        ranked = rank_anchor_candidates(candidates, min_structural=0.28)
        if ranked:
            best_block, best_scores, meta = ranked[0]
            anchors.append(
                AnchorCandidate(
                    item_id=item["id"],
                    json_path=item["json_path"],
                    target_type="block",
                    target_id=best_block.id,
                    start=best_block.start,
                    end=best_block.end,
                    confidence=best_scores.final,
                    method=f"similarity_{meta['scope']}",
                    reason="Matched experience bullet",
                    source_text=item["improved"],
                    matched_text=best_block.text,
                    metadata={
                        "bucket": item["bucket"],
                        "original": item["original"],
                        "scores": {
                            "exact": best_scores.exact,
                            "fuzzy": best_scores.fuzzy,
                            "semantic": best_scores.semantic,
                            "structural": best_scores.structural,
                            "final": best_scores.final,
                        },
                        "entry_id": meta.get("entry_id"),
                        "scope": meta.get("scope"),
                        "candidate_entries_considered": entry_diagnostics,
                        "chosen_entry": chosen_entry,
                        "entry_match_confidence": round(entry_match_confidence, 4),
                        "signals_used": [
                            "company_overlap",
                            "title_overlap",
                            "date_compatibility",
                            "skill_overlap",
                            "bullet_similarity",
                        ],
                        "decision_reason": "high_confidence_entry_match" if scope == "entry" else "fallback_to_section_level",
                    },
                )
            )
        else:
            anchors.append(
                AnchorCandidate(
                    item_id=item["id"],
                    json_path=item["json_path"],
                    target_type="block",
                    target_id=None,
                    start=None,
                    end=None,
                    confidence=0.0,
                    method="missing",
                    reason="No reliable bullet match",
                    source_text=item["improved"],
                    metadata={
                        "bucket": item["bucket"],
                        "original": item["original"],
                        "candidate_entries_considered": entry_diagnostics,
                        "signals_used": [
                            "company_overlap",
                            "title_overlap",
                            "date_compatibility",
                            "skill_overlap",
                            "bullet_similarity",
                        ],
                        "decision_reason": "low_confidence_skip",
                    },
                )
            )
    return anchors


def find_anchors(doc: DocumentModel, optimized_json: dict[str, Any]) -> list[AnchorCandidate]:
    anchors: list[AnchorCandidate] = []
    summary_text = _extract_summary_candidate(optimized_json)
    skills = _extract_skill_candidates(optimized_json)
    experience_items = _extract_experience_items(optimized_json)

    summary_section = _find_section(doc, SECTION_TYPE_SUMMARY)
    skills_section = _find_section(doc, SECTION_TYPE_SKILLS)

    if summary_text:
        if summary_section:
            anchors.append(
                AnchorCandidate(
                    item_id="summary",
                    json_path="summary",
                    target_type="section",
                    target_id=summary_section.id,
                    start=summary_section.body_start,
                    end=summary_section.body_end,
                    confidence=0.98,
                    method="section_direct",
                    reason="Summary section found",
                    source_text=summary_text,
                )
            )
        else:
            anchors.append(
                AnchorCandidate(
                    item_id="summary",
                    json_path="summary",
                    target_type="section",
                    target_id=None,
                    start=None,
                    end=None,
                    confidence=0.0,
                    method="missing",
                    reason="Summary section missing",
                    source_text=summary_text,
                )
            )

    for idx, skill in enumerate(skills):
        if skills_section:
            anchors.append(
                AnchorCandidate(
                    item_id=f"skill_{idx}",
                    json_path=f"skills[{idx}]",
                    target_type="section",
                    target_id=skills_section.id,
                    start=skills_section.body_start,
                    end=skills_section.body_end,
                    confidence=0.95,
                    method="section_direct",
                    reason="Skills section found",
                    source_text=skill,
                )
            )
        else:
            anchors.append(
                AnchorCandidate(
                    item_id=f"skill_{idx}",
                    json_path=f"skills[{idx}]",
                    target_type="section",
                    target_id=None,
                    start=None,
                    end=None,
                    confidence=0.0,
                    method="missing",
                    reason="Skills section missing",
                    source_text=skill,
                )
            )

    options = _get_injector_options(optimized_json)
    use_semantic = semantic_similarity_enabled(optimized_json)
    semantic_provider = options.get("semantic_provider") if callable(options.get("semantic_provider")) else None
    anchors.extend(
        find_experience_bullet_anchors(
            doc,
            experience_items,
            use_semantic=use_semantic,
            semantic_provider=semantic_provider,
        )
    )

    return anchors


def _append_optional_items(
    doc: DocumentModel,
    section_type: str,
    section: Optional[Section],
    items: list[dict[str, Any]],
    op_counter: int,
) -> tuple[list[EditOperation], int]:
    edits: list[EditOperation] = []
    if not items:
        return edits, op_counter
    style = doc.metadata.get("section_style") or infer_section_style(doc)

    existing_texts = [
        b.text
        for b in doc.blocks
        if b.section_type == section_type and b.type in ("bullet", "paragraph")
    ]

    if section:
        marker_indent, marker = _preferred_bullet_style(doc, section_type)
        insertion_pos = section.body_end
        append_lines: list[str] = []
        for item in items:
            text = item["text"].strip()
            if _is_near_duplicate(text, existing_texts):
                continue
            append_lines.append(f"{marker_indent}{marker} {text}")
            existing_texts.append(text)
        if append_lines:
            prefix = "\n" if insertion_pos > 0 and not doc.raw_text[max(0, insertion_pos - 1) : insertion_pos].endswith("\n") else ""
            edits.append(
                EditOperation(
                    op_id=f"op_{op_counter}",
                    type=EDIT_INSERT_BULLET,
                    start=insertion_pos,
                    end=insertion_pos,
                    new_text=prefix + "\n".join(append_lines) + "\n",
                    source_json_path=f"{section_type}",
                    confidence=0.72,
                    reason=f"Append {section_type} items",
                    metadata={
                        "audit": {
                            "anchor_type": "section",
                            "candidate_entries_considered": 0,
                            "chosen_entry": None,
                            "entry_match_scores": [],
                            "signals_used": ["duplicate_check", "section_presence"],
                            "decision_reason": "insert_due_to_missing_anchor",
                        }
                    },
                )
            )
            op_counter += 1
        return edits, op_counter

    heading = _format_section_heading(section_type, doc)
    insert_pos = _find_insert_position_for_new_section(
        doc,
        preferred_before=(SECTION_TYPE_EDUCATION,),
    )
    marker = style.bullet_marker
    body_lines: list[str] = []
    for item in items:
        text = item["text"].strip()
        if not _is_near_duplicate(text, existing_texts):
            body_lines.append(text)
            existing_texts.append(text)
    if body_lines:
        edits.append(
            EditOperation(
                op_id=f"op_{op_counter}",
                type=EDIT_INSERT_SECTION,
                start=insert_pos,
                end=insert_pos,
                new_text=format_inserted_section(heading, body_lines, style),
                source_json_path=section_type,
                confidence=0.74,
                reason=f"Insert missing {section_type} section",
                metadata={
                    "audit": {
                        "anchor_type": "missing_section",
                        "candidate_entries_considered": 0,
                        "chosen_entry": None,
                        "entry_match_scores": [],
                        "signals_used": ["style_template", "duplicate_check"],
                        "decision_reason": "insert_due_to_missing_anchor",
                    }
                },
            )
        )
        op_counter += 1
    return edits, op_counter


def plan_project_edits(doc: DocumentModel, optimized_json: dict[str, Any], op_counter: int) -> tuple[list[EditOperation], int]:
    projects = _extract_project_items(optimized_json)
    if not projects:
        return [], op_counter
    section = _find_section(doc, SECTION_TYPE_PROJECTS)
    edits: list[EditOperation] = []

    if section:
        project_blocks = [b for b in doc.blocks if b.section_id == section.id and b.type in ("bullet", "paragraph")]
        existing = [b.text for b in project_blocks]
        for item in projects:
            original = item.get("original", "")
            text = item["text"].strip()
            if _is_near_duplicate(text, existing):
                continue
            best: Optional[tuple[Block, SimilarityScores]] = None
            if original:
                for block in project_blocks:
                    scores = compute_similarity_scores(original, block.text, use_semantic=False)
                    if scores.structural >= 0.75 and (best is None or scores.final > best[1].final):
                        best = (block, scores)
            if best and best[1].final >= 0.82:
                block = best[0]
                line_end = "\n" if doc.raw_text[block.start : block.end].endswith("\n") else ""
                if block.type == "bullet":
                    marker = block.bullet_marker or "•"
                    replacement = f"{block.indent}{marker} {text}{line_end}"
                else:
                    replacement = text + line_end
                edits.append(
                    EditOperation(
                        op_id=f"op_{op_counter}",
                        type=EDIT_REPLACE_SPAN,
                        start=block.start,
                        end=block.end,
                        new_text=replacement,
                        source_json_path=item["json_path"],
                        confidence=best[1].final,
                        reason="Project local replacement",
                        metadata={
                            "audit": {
                                "anchor_type": "project_local",
                                "candidate_entries_considered": 0,
                                "chosen_entry": None,
                                "entry_match_scores": [],
                                "signals_used": ["exact_or_fuzzy_project_match"],
                                "decision_reason": "high_confidence_entry_match",
                            }
                        },
                    )
                )
                op_counter += 1
                existing.append(text)
            else:
                add_edits, op_counter = _append_optional_items(
                    doc,
                    SECTION_TYPE_PROJECTS,
                    section,
                    [item],
                    op_counter,
                )
                edits.extend(add_edits)
                existing.append(text)
        return edits, op_counter

    add_edits, op_counter = _append_optional_items(doc, SECTION_TYPE_PROJECTS, None, projects, op_counter)
    edits.extend(add_edits)
    return edits, op_counter


def plan_certification_edits(doc: DocumentModel, optimized_json: dict[str, Any], op_counter: int) -> tuple[list[EditOperation], int]:
    items = _extract_certification_items(optimized_json)
    section = _find_section(doc, SECTION_TYPE_CERTIFICATIONS)
    return _append_optional_items(doc, SECTION_TYPE_CERTIFICATIONS, section, items, op_counter)


def plan_award_edits(doc: DocumentModel, optimized_json: dict[str, Any], op_counter: int) -> tuple[list[EditOperation], int]:
    items = _extract_award_items(optimized_json)
    section = _find_section(doc, SECTION_TYPE_AWARDS)
    return _append_optional_items(doc, SECTION_TYPE_AWARDS, section, items, op_counter)


def plan_edits(doc: DocumentModel, optimized_json: dict[str, Any], anchors: list[AnchorCandidate]) -> list[EditOperation]:
    edits: list[EditOperation] = []
    summary_value = _extract_summary_candidate(optimized_json)
    skills_values = _extract_skill_candidates(optimized_json)
    exp_items = {item["id"]: item for item in _extract_experience_items(optimized_json)}

    replace_threshold = 0.89
    insert_threshold = 0.62
    style_template = doc.metadata.get("section_style") or infer_section_style(doc)

    op_counter = 0
    summary_anchor = next((a for a in anchors if a.item_id == "summary"), None)
    if summary_value:
        if summary_anchor and summary_anchor.target_id and summary_anchor.start is not None and summary_anchor.end is not None:
            edits.append(
                EditOperation(
                    op_id=f"op_{op_counter}",
                    type=EDIT_REPLACE_SPAN,
                    start=summary_anchor.start,
                    end=summary_anchor.end,
                    new_text=f"{summary_value.strip()}\n",
                    source_json_path=summary_anchor.json_path,
                    confidence=summary_anchor.confidence,
                    reason="Replace existing summary",
                    metadata={
                        "audit": {
                            "anchor_type": "section",
                            "candidate_entries_considered": 0,
                            "chosen_entry": None,
                            "entry_match_scores": [],
                            "signals_used": ["section_presence"],
                            "decision_reason": "high_confidence_entry_match",
                        }
                    },
                )
            )
            op_counter += 1
        else:
            heading = _format_section_heading(SECTION_TYPE_SUMMARY, doc)
            insertion_pos = _find_insert_position_for_new_section(
                doc, preferred_before=(SECTION_TYPE_SKILLS, SECTION_TYPE_EXPERIENCE, SECTION_TYPE_EDUCATION)
            )
            edits.append(
                EditOperation(
                    op_id=f"op_{op_counter}",
                    type=EDIT_INSERT_SECTION,
                    start=insertion_pos,
                    end=insertion_pos,
                    new_text=f"{heading}\n{summary_value.strip()}\n" + ("\n" * style_template.spacing),
                    source_json_path="summary",
                    confidence=0.82,
                    reason="Insert missing summary section",
                    metadata={
                        "audit": {
                            "anchor_type": "missing_section",
                            "candidate_entries_considered": 0,
                            "chosen_entry": None,
                            "entry_match_scores": [],
                            "signals_used": ["style_template"],
                            "decision_reason": "insert_due_to_missing_anchor",
                        }
                    },
                )
            )
            op_counter += 1

    if skills_values:
        skills_section = _find_section(doc, SECTION_TYPE_SKILLS)
        if skills_section:
            existing_skills, style = _extract_existing_skills_from_section(doc, skills_section)
            missing = [s for s in skills_values if not _is_near_duplicate(s, existing_skills, threshold=0.9)]
            if missing:
                merged = existing_skills + missing
                if style == "bullets":
                    bullet_blocks = _collect_section_blocks(doc, SECTION_TYPE_SKILLS, "bullet")
                    marker = bullet_blocks[0].bullet_marker if bullet_blocks else "•"
                    indent = bullet_blocks[0].indent if bullet_blocks else ""
                    new_body = "".join(f"{indent}{marker} {skill}\n" for skill in merged)
                elif style == "line_list":
                    new_body = "".join(f"{skill}\n" for skill in merged)
                else:
                    new_body = ", ".join(merged) + "\n"
                edits.append(
                    EditOperation(
                        op_id=f"op_{op_counter}",
                        type=EDIT_MERGE_BULLETS if style == "bullets" else EDIT_REPLACE_SPAN,
                        start=skills_section.body_start,
                        end=skills_section.body_end,
                        new_text=new_body,
                        source_json_path="skills",
                        confidence=0.9,
                        reason="Merge optimized skills without duplication",
                        metadata={"added_skills": missing, "style": style},
                    )
                )
                op_counter += 1
        else:
            heading = _format_section_heading(SECTION_TYPE_SKILLS, doc)
            insertion_pos = _find_insert_position_for_new_section(
                doc, preferred_before=(SECTION_TYPE_EXPERIENCE, SECTION_TYPE_EDUCATION)
            )
            marker = style_template.bullet_marker
            body = "".join(f"{marker} {skill}\n" for skill in skills_values)
            edits.append(
                EditOperation(
                    op_id=f"op_{op_counter}",
                    type=EDIT_INSERT_SECTION,
                    start=insertion_pos,
                    end=insertion_pos,
                    new_text=f"{heading}\n{body}" + ("\n" * style_template.spacing),
                    source_json_path="skills",
                    confidence=0.8,
                    reason="Insert missing skills section",
                    metadata={
                        "added_skills": skills_values,
                        "audit": {
                            "anchor_type": "missing_section",
                            "candidate_entries_considered": 0,
                            "chosen_entry": None,
                            "entry_match_scores": [],
                            "signals_used": ["style_template", "duplicate_check"],
                            "decision_reason": "insert_due_to_missing_anchor",
                        },
                    },
                )
            )
            op_counter += 1

    existing_bullets = [b.text for b in _collect_section_blocks(doc, SECTION_TYPE_EXPERIENCE, "bullet")]
    used_for_append = existing_bullets[:]
    anchor_by_id = {a.item_id: a for a in anchors if a.item_id.startswith("exp_")}

    for item_id, item in exp_items.items():
        anchor = anchor_by_id.get(item_id)
        if not anchor:
            continue
        improved = item["improved"]
        entry_conf = float(anchor.metadata.get("entry_match_confidence", 0.0))
        if (
            anchor.target_id
            and anchor.start is not None
            and anchor.end is not None
            and anchor.confidence >= replace_threshold
            and (anchor.metadata.get("scope") != "entry" or entry_conf >= ENTRY_REPLACE_CONFIDENCE_THRESHOLD)
        ):
            block = next((b for b in doc.blocks if b.id == anchor.target_id), None)
            if not block:
                continue
            line_end = "\n" if doc.raw_text[block.start : block.end].endswith("\n") else ""
            marker = block.bullet_marker or "•"
            edits.append(
                EditOperation(
                    op_id=f"op_{op_counter}",
                    type=EDIT_REPLACE_SPAN,
                    start=block.start,
                    end=block.end,
                    new_text=f"{block.indent}{marker} {improved}{line_end}",
                    source_json_path=item["json_path"],
                    confidence=anchor.confidence,
                    reason="High-confidence bullet replacement",
                    metadata={
                        "bucket": item["bucket"],
                        "entry_id": block.entry_id,
                        "audit": {
                            "anchor_type": anchor.method,
                            "candidate_entries_considered": len(anchor.metadata.get("candidate_entries_considered", [])),
                            "chosen_entry": anchor.metadata.get("chosen_entry"),
                            "entry_match_scores": anchor.metadata.get("candidate_entries_considered", []),
                            "signals_used": anchor.metadata.get("signals_used", []),
                            "decision_reason": "high_confidence_entry_match",
                        },
                    },
                )
            )
            op_counter += 1
            used_for_append.append(improved)
            continue

        if (
            anchor.target_id
            and insert_threshold <= anchor.confidence < replace_threshold
            and (anchor.metadata.get("scope") != "entry" or entry_conf >= ENTRY_INSERT_CONFIDENCE_THRESHOLD)
            and not _is_near_duplicate(improved, used_for_append)
        ):
            target_entry_id = anchor.metadata.get("entry_id")
            target_entry = next((e for e in doc.experience_entries if e.id == target_entry_id), None)
            exp_sections = [s for s in doc.sections if s.type == SECTION_TYPE_EXPERIENCE]
            if not exp_sections:
                continue
            target_pos = target_entry.end if target_entry else exp_sections[0].body_end
            exp_bullets = _collect_section_blocks(doc, SECTION_TYPE_EXPERIENCE, "bullet")
            marker = exp_bullets[0].bullet_marker if exp_bullets else "•"
            indent = exp_bullets[0].indent if exp_bullets else ""
            prefix = "\n" if target_pos > 0 and not doc.raw_text[max(0, target_pos - 1) : target_pos].endswith("\n") else ""
            edits.append(
                EditOperation(
                    op_id=f"op_{op_counter}",
                    type=EDIT_INSERT_BULLET,
                    start=target_pos,
                    end=target_pos,
                    new_text=f"{prefix}{indent}{marker} {improved}\n",
                    source_json_path=item["json_path"],
                    confidence=anchor.confidence,
                    reason="Medium-confidence bullet append",
                    metadata={
                        "bucket": item["bucket"],
                        "entry_id": target_entry_id,
                        "audit": {
                            "anchor_type": anchor.method,
                            "candidate_entries_considered": len(anchor.metadata.get("candidate_entries_considered", [])),
                            "chosen_entry": anchor.metadata.get("chosen_entry"),
                            "entry_match_scores": anchor.metadata.get("candidate_entries_considered", []),
                            "signals_used": anchor.metadata.get("signals_used", []),
                            "decision_reason": "fallback_to_section_level"
                            if anchor.metadata.get("scope") == "section"
                            else "insert_due_to_missing_anchor",
                        },
                    },
                )
            )
            op_counter += 1
            used_for_append.append(improved)

    project_edits, op_counter = plan_project_edits(doc, optimized_json, op_counter)
    cert_edits, op_counter = plan_certification_edits(doc, optimized_json, op_counter)
    award_edits, op_counter = plan_award_edits(doc, optimized_json, op_counter)
    edits.extend(project_edits)
    edits.extend(cert_edits)
    edits.extend(award_edits)

    return edits


def apply_edits(raw_cv_text: str, edits: list[EditOperation]) -> tuple[str, list[EditOperation], list[EditOperation]]:
    if not edits:
        return raw_cv_text, [], []

    sorted_edits = sorted(edits, key=lambda e: (e.start, e.end, -e.confidence))
    applied: list[EditOperation] = []
    skipped: list[EditOperation] = []
    cursor = 0
    chunks: list[str] = []

    for edit in sorted_edits:
        if edit.start < cursor:
            skipped.append(edit)
            continue
        if edit.start < 0 or edit.end < edit.start or edit.end > len(raw_cv_text):
            skipped.append(edit)
            continue
        chunks.append(raw_cv_text[cursor : edit.start])
        chunks.append(edit.new_text)
        cursor = edit.end
        applied.append(edit)

    chunks.append(raw_cv_text[cursor:])
    return "".join(chunks), applied, skipped


def deduplicate_content(text: str) -> str:
    lines = text.splitlines(keepends=False)
    out: list[str] = []
    seen_bullets: set[str] = set()

    for line in lines:
        stripped = line.strip()
        bullet_match = BULLET_RE.match(line)
        if bullet_match:
            normalized = _normalize_text(bullet_match.group(3))
            if normalized in seen_bullets:
                continue
            seen_bullets.add(normalized)

        if out and stripped and _normalize_text(stripped) == _normalize_text(out[-1].strip()):
            continue
        out.append(line)

    return "\n".join(out).rstrip() + ("\n" if text.endswith("\n") else "")


def validate_final_cv(before_doc: DocumentModel, final_text: str) -> dict[str, Any]:
    after_doc = build_document_model(final_text)
    issues: list[str] = []

    before_types = {s.type for s in before_doc.sections if s.type != SECTION_TYPE_OTHER}
    after_types = {s.type for s in after_doc.sections if s.type != SECTION_TYPE_OTHER}
    missing_original_sections = sorted(before_types - after_types)
    if missing_original_sections:
        issues.append(f"Missing original sections after edit: {', '.join(missing_original_sections)}")

    if not final_text.strip():
        issues.append("Final CV is empty")

    duplicate_line_count = 0
    normalized_lines: dict[str, int] = {}
    for line in [ln.strip() for ln in final_text.splitlines() if ln.strip()]:
        norm = _normalize_text(line)
        normalized_lines[norm] = normalized_lines.get(norm, 0) + 1
    for count in normalized_lines.values():
        if count > 2:
            duplicate_line_count += 1
    if duplicate_line_count > 0:
        issues.append("Excessive duplicated lines detected")

    return {
        "is_valid": not issues,
        "issues": issues,
        "before_sections": sorted(before_types),
        "after_sections": sorted(after_types),
    }


def _build_change_log(applied: list[EditOperation], skipped: list[EditOperation]) -> list[dict[str, Any]]:
    log: list[dict[str, Any]] = []
    for edit in applied:
        log.append(
            {
                "op_id": edit.op_id,
                "status": "applied",
                "type": edit.type,
                "source_json_path": edit.source_json_path,
                "confidence": round(edit.confidence, 3),
                "reason": edit.reason,
                "start": edit.start,
                "end": edit.end,
                "metadata": edit.metadata,
            }
        )
    for edit in skipped:
        log.append(
            {
                "op_id": edit.op_id,
                "status": "skipped",
                "type": edit.type,
                "source_json_path": edit.source_json_path,
                "confidence": round(edit.confidence, 3),
                "reason": "Skipped due to overlap or invalid span",
                "start": edit.start,
                "end": edit.end,
                "metadata": edit.metadata,
            }
        )
    return log


def inject_optimized_json_into_raw_cv(raw_cv_text: str, optimized_json: dict[str, Any]) -> dict[str, Any]:
    before_doc = build_document_model(raw_cv_text)
    before_doc.metadata["section_style"] = infer_section_style(before_doc)
    anchors = find_anchors(before_doc, optimized_json)
    planned_edits = plan_edits(before_doc, optimized_json, anchors)
    refined_text, applied, skipped = apply_edits(raw_cv_text, planned_edits)
    refined_text = deduplicate_content(refined_text)
    validation = validate_final_cv(before_doc, refined_text)

    skipped_items: list[dict[str, Any]] = []
    anchored_ids = {a.item_id for a in anchors if a.target_id}
    for anchor in anchors:
        if anchor.target_id is None and anchor.item_id not in ("summary",):
            skipped_items.append(
                {
                    "item_id": anchor.item_id,
                    "json_path": anchor.json_path,
                    "reason": anchor.reason,
                    "metadata": anchor.metadata,
                }
            )
    for edit in skipped:
        skipped_items.append(
            {
                "item_id": edit.op_id,
                "json_path": edit.source_json_path,
                "reason": "Edit conflict/invalid span",
                "metadata": edit.metadata,
            }
        )

    confidence_values = [e.confidence for e in applied]
    overall_confidence = round(sum(confidence_values) / len(confidence_values), 3) if confidence_values else 0.0

    return {
        "refined_text": refined_text,
        "applied_edits": [
            {
                "op_id": e.op_id,
                "type": e.type,
                "source_json_path": e.source_json_path,
                "confidence": round(e.confidence, 3),
                "reason": e.reason,
                "start": e.start,
                "end": e.end,
                "metadata": e.metadata,
            }
            for e in applied
        ],
        "skipped_items": skipped_items,
        "confidence": overall_confidence,
        "change_log": _build_change_log(applied, skipped),
        "validation": validation,
        "anchors_found": len(anchored_ids),
    }
