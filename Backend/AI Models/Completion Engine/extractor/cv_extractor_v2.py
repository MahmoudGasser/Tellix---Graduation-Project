"""
cv_extractor_v2.py
==================
Document segmentation engine for CV processing.

Determines the logical boundaries of sections and entries within a CV,
assigning boundary confidence scores and warning flags. Performs no
field-level parsing (which is left to the downstream parser).
"""

from __future__ import annotations

import re
import unicodedata
from dataclasses import dataclass, field
from typing import Optional, Any

# ---------------------------------------------------------------------------
# Constants
# ---------------------------------------------------------------------------

# Section header aliases → normalized internal section names
SECTION_ALIASES: dict[str, str] = {
    # contact / personal
    "contact": "contact",
    "contact information": "contact",
    "personal information": "contact",
    "personal details": "contact",
    "personal data": "contact",
    # summary / objective
    "summary": "summary",
    "professional summary": "summary",
    "career summary": "summary",
    "profile": "summary",
    "professional profile": "summary",
    "objective": "summary",
    "career objective": "summary",
    "about me": "summary",
    "about": "summary",
    "introduction": "summary",
    "bio": "summary",
    "background": "summary",
    # skills
    "skills": "skills",
    "soft skills": "skills",
    "technical skills": "skills",
    "core skills": "skills",
    "key skills": "skills",
    "competencies": "skills",
    "core competencies": "skills",
    "technologies": "skills",
    "tech stack": "skills",
    "tools": "skills",
    "tools & technologies": "skills",
    "technical competencies": "skills",
    "programming skills": "skills",
    "software skills": "skills",
    "professional skills": "skills",
    "skill set": "skills",
    "areas of expertise": "skills",
    "personal skills": "skills",
    "core proficiencies": "skills",
    "computer skills": "skills",
    "technical skills & languages": "skills",
    "skills & languages": "skills",
    "technical skills / languages": "skills",
    # experience
    "INTERNSHIP EXPERIENCE": "experience",
    "experience": "experience",
    "professional experience": "experience",
    "work experience": "experience",
    "working experience": "experience",
    "employment history": "experience",
    "employment": "experience",
    "career history": "experience",
    "work history": "experience",
    "relevant experience": "experience",
    "internship": "experience",
    "internships": "experience",
    "freelance experience": "experience",
    "experience & training": "experience",
    "technical experience & training": "experience",
    # volunteer
    "volunteer": "volunteer",
    "volunteer experience": "volunteer",
    "volunteer work": "volunteer",
    "volunteering": "volunteer",
    "community service": "volunteer",
    # education
    "education": "education",
    "educational background": "education",
    "education & certifications": "education",
    "academic background": "education",
    "academic qualifications": "education",
    "qualifications": "education",
    "academic history": "education",
    # projects
    "projects": "projects",
    "personal projects": "projects",
    "academic projects": "projects",
    "selected projects": "projects",
    "key projects": "projects",
    "portfolio": "projects",
    "graduation project": "projects",
    "technical projects": "projects",
    "project experience": "projects",
    # certifications
    "certifications": "certifications",
    "certification": "certifications",
    "certificates": "certifications",
    "certificate": "certifications",
    "licenses": "certifications",
    "licenses & certifications": "certifications",
    "professional certifications": "certifications",
    "accreditations": "certifications",
    "certifications & courses": "certifications",
    "courses & certifications": "certifications",
    # training
    "training": "training",
    "courses": "training",
    "training & courses": "training",
    "courses & training": "training",
    "training and courses": "training",
    "courses and training": "training",
    "online courses": "training",
    "professional development": "training",
    "workshops": "training",
    "bootcamp": "training",
    "courses & achievements": "training",
    # languages
    "languages": "languages",
    "language skills": "languages",
    "spoken languages": "languages",
    "language proficiency": "languages",
    # awards
    "awards": "awards",
    "achievements": "awards",
    "honors": "awards",
    "honours": "awards",
    "awards & achievements": "awards",
    "awards/activities": "awards",
    "recognitions": "awards",
    "accomplishments": "awards",
    # publications
    "publications": "publications",
    "research": "publications",
    "papers": "publications",
    "articles": "publications",
    "conference papers": "publications",
    # additional
    "additional information": "additional_information",
    "additional": "additional_information",
    "activities": "additional_information",
    "notable impact & achievements": "additional_information",
    "activity": "additional_information",
    "extracurricular activities": "additional_information",
    "extracurricular activity": "additional_information",
    "interests": "additional_information",
    "hobbies": "additional_information",
    "extra curricular activities": "additional_information",
    "co-curricular activities": "additional_information",
    "references": "references",
    "referees": "references",
    "military service": "military",
    "military": "military",
    "availability": "availability",
    "notice period": "notice_period",
}

# Known human language names
KNOWN_LANGUAGES: dict[str, str] = {
    "arabic": "Arabic",
    "english": "English",
    "french": "French",
    "german": "German",
    "spanish": "Spanish",
    "italic": "Italian",  # corrected key to match lowercase check
    "italian": "Italian",
    "portuguese": "Portuguese",
    "chinese": "Chinese",
    "mandarin": "Mandarin",
    "japanese": "Japanese",
    "korean": "Korean",
    "russian": "Russian",
    "hindi": "Hindi",
    "urdu": "Urdu",
    "turkish": "Turkish",
    "dutch": "Dutch",
    "swedish": "Swedish",
    "norwegian": "Norwegian",
    "danish": "Danish",
    "finnish": "Finnish",
    "polish": "Polish",
    "czech": "Czech",
    "hungarian": "Hungarian",
    "romanian": "Romanian",
    "greek": "Greek",
    "hebrew": "Hebrew",
    "persian": "Persian",
    "farsi": "Farsi",
    "indonesian": "Indonesian",
    "malay": "Malay",
    "thai": "Thai",
    "vietnamese": "Vietnamese",
    "swahili": "Swahili",
}

LANGUAGE_PROFICIENCY_TOKENS = {
    "native", "fluent", "proficient", "intermediate", "beginner",
    "basic", "advanced", "mother tongue", "bilingual", "conversational",
    "working proficiency", "professional proficiency", "elementary",
    "limited working proficiency", "full professional proficiency",
    "c2", "c1", "b2", "b1", "a2", "a1",
}

# Degree keyword patterns (lowercase fragments)
DEGREE_KEYWORDS = [
    r"\bb\.?sc\.?\b", r"\bm\.?sc\.?\b", r"\bb\.?a\.?\b", r"\bm\.?a\.?\b",
    r"\bb\.?eng\.?\b", r"\bm\.?eng\.?\b", r"\bph\.?d\.?\b", r"\bd\.?phil\.?\b",
    r"\bmba\b", r"\bllb\b", r"\bllm\b", r"\bmd\b", r"\bbds\b",
    r"\bbachelor", r"\bmaster", r"\bdoctor", r"\bassociate",
    r"\bdiploma\b", r"\bcertificate\b", r"\bhigh school\b", r"\bsecondary\b",
]
DEGREE_RE = re.compile("|".join(DEGREE_KEYWORDS), re.IGNORECASE)

# ---------------------------------------------------------------------------
# Regex Constants
# ---------------------------------------------------------------------------

DATE_RANGE_RE = re.compile(
    r"""
    (?<!\d)
    (?:
        (?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+(?:19\d{2}|20\d{2}|'\d{2}))
        |(?:(?:Spring|Summer|Fall|Autumn|Winter)\s+(?:19\d{2}|20\d{2}|'\d{2}))
        |(?:Q[1-4]\s*(?:19\d{2}|20\d{2}|'\d{2}))
        |(?:\b\d{1,2}[/\.\-](?:19\d{2}|20\d{2}|\d{2})\b)
        |(?:\b(?:19\d{2}|20\d{2})\b|'\d{2})
    )
    \s*(?:–|-|—|~|to|till|until)\s*
    (?:
        (?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+(?:19\d{2}|20\d{2}|'\d{2}))
        |(?:(?:Spring|Summer|Fall|Autumn|Winter)\s+(?:19\d{2}|20\d{2}|'\d{2}))
        |(?:Q[1-4]\s*(?:19\d{2}|20\d{2}|'\d{2}))
        |(?:\b\d{1,2}[/\.\-](?:19\d{2}|20\d{2}|\d{2})\b)
        |(?:Present|Current|Now|Ongoing|Till\s+date|Till\s+now)
        |(?:\b(?:19\d{2}|20\d{2})\b|'\d{2})
    )
    (?!\d)
    """,
    re.IGNORECASE | re.VERBOSE,
)

SINGLE_YEAR_RE = re.compile(r"\b(?:19|20)\d{2}\b|'\d{2}\b")
GPA_RE = re.compile(r"\bgpa[:\s]+(\d+\.?\d*)\s*(?:/\s*\d+\.?\d*)?\b", re.IGNORECASE)

VALID_TLDS = {
    "com", "net", "org", "io", "dev", "ai", "app", "co",
    "me", "info", "biz", "xyz", "tech", "site"
}

BARE_DOMAIN_RE = re.compile(
    r"(?<!@)\b([a-zA-Z0-9][a-zA-Z0-9\-]*)\.([a-zA-Z]{2,})(/[^\s<>\"']*)?\b",
    re.IGNORECASE,
)

PLATFORM_LINK_RE = re.compile(
    r"""
    (?<!@)
    \b
    (?:
        (?:https?://)?(?:www\.)?
        (?:
            linkedin\.com
            |github\.com
            |gitlab\.com
            |bitbucket\.org
            |behance\.net
            |dribbble\.com
            |artstation\.com
            |figma\.com
            |notion\.so
            |medium\.com
            |dev\.to
            |stackoverflow\.com
            |kaggle\.com
        )
        (?:/[^\s<>\"']*)?
        |
        https?://[^\s<>\"']+
        |
        www\.[^\s<>\"']+
    )
    """,
    re.IGNORECASE | re.VERBOSE,
)

SEPARATOR_LINE_RE = re.compile(r"^\s*[-_=~•·▪▸▹►◆◇○●■□✓✔✗✘─]{3,}\s*$")
EMAIL_RE = re.compile(r"[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}")

PHONE_RE = re.compile(
    r"""
    (?:\+?[\d]{1,3}[\s\-.]?)?          # optional country code
    (?:\([\d]{1,4}\)[\s\-.]?)?         # optional area code in parens
    [\d]{3,5}                           # first group of digits
    [\s\-.]?                            # separator
    [\d]{3,5}                           # second group of digits
    (?:[\s\-.]?[\d]{2,5})?             # optional third group
    """,
    re.VERBOSE,
)

# ---------------------------------------------------------------------------
# Dataclasses
# ---------------------------------------------------------------------------

@dataclass
class SectionBlock:
    name: str
    raw_text: str
    start_line: int
    end_line: int


@dataclass
class EntryBlock:
    section: str
    entry_type: str
    entry_index: int
    raw_text: str
    confidence: float
    flags: list[str]

    threshold: float = 0.6

    @property
    def needs_completion(self) -> bool:
        return self.confidence < self.threshold


# ---------------------------------------------------------------------------
# Utilities
# ---------------------------------------------------------------------------

def _is_separator_line(line: str) -> bool:
    """Return True for decorative separator lines."""
    return bool(SEPARATOR_LINE_RE.fullmatch(line))


def _is_likely_bullet_line(line: str) -> bool:
    """Return True if the line appears to be a bullet-pointed description item."""
    return bool(re.match(r"^\s*[-•*]\s+\S", line))


def _strip_bullet(line: str) -> str:
    """Remove leading bullet characters from a line."""
    return re.sub(r"^[\s\-•*]+", "", line).strip()


def _contains_date_range_like(text: str) -> bool:
    """Return True for supported date-range formats used in CV entries."""
    return bool(DATE_RANGE_RE.search(text))


def _split_project_title_and_description(line: str) -> tuple[str, str]:
    """Split a project line of the form 'Project Name: description'."""
    stripped = line.strip()
    if ":" not in stripped:
        return stripped, ""

    left, right = [part.strip() for part in stripped.split(":", 1)]
    if not left or not right:
        return stripped, ""

    metadata_labels = {
        "tech", "stack", "tools", "technologies", "built with",
        "github", "gitlab", "link", "links", "url", "demo", "role",
    }
    if left.lower() in metadata_labels:
        return stripped, ""

    project_markers = (
        "project", "application", "system", "website", "platform",
        "dashboard", "game", "app", "compiler",
    )
    if len(left) <= 100 and any(marker in left.lower() for marker in project_markers):
        return left, right

    return stripped, ""


def _is_project_entry_start(line: str) -> bool:
    """Return True when a line looks like the start of a project entry."""
    stripped = line.strip()
    if not stripped or _is_likely_bullet_line(stripped) or _is_inline_labeled_field(stripped):
        return False
    if "|" in stripped and _contains_date_range_like(stripped):
        return True
    title, _ = _split_project_title_and_description(stripped)
    if title != stripped:
        return True
    return False


def _is_training_entry_start(line: str) -> bool:
    """Return True when a line looks like the start of a training/course entry."""
    stripped = line.strip()
    if not stripped or _is_likely_bullet_line(stripped) or _is_inline_labeled_field(stripped):
        return False
    training_markers = (
        "training", "course", "courses", "intern", "internship",
        "workshop", "bootcamp", "certificate", "certification",
    )
    lower = stripped.lower()
    has_marker = any(marker in lower for marker in training_markers)
    if "|" in stripped and (_contains_date_range_like(stripped) or has_marker):
        return True
    if _contains_date_range_like(stripped) and has_marker:
        return True
    return bool(
        has_marker
        and len(stripped) <= 120
        and "." not in stripped
        and stripped[:1].isupper()
    )


def _is_activity_entry_start(line: str) -> bool:
    """Return True when a line looks like the start of an activity entry."""
    stripped = line.strip()
    if not stripped or _is_likely_bullet_line(stripped) or _is_inline_labeled_field(stripped):
        return False

    lower = stripped.lower()
    if _contains_date_range_like(stripped):
        return True

    activity_markers = (
        "camp", "club", "society", "chapter", "competition",
        "workshop", "bootcamp", "training", "league", "team",
    )
    return bool(
        len(stripped) <= 120
        and any(marker in lower for marker in activity_markers)
        and not stripped.endswith(".")
        and stripped[:1].isupper()
    )


def _extract_labeled_value(line: str, labels: list[str]) -> Optional[str]:
    """Extract the full labeled line when a supported field label is present."""
    stripped = line.strip()
    if not stripped or _is_separator_line(stripped):
        return None
    for label in labels:
        pattern = rf"\b{re.escape(label)}\b\s*[:\-]\s*(.+)"
        match = re.search(pattern, stripped, re.IGNORECASE)
        if match:
            return stripped[match.start():].strip()
    return None


def _is_inline_labeled_field(line: str) -> bool:
    """Return True when a line is an inline labeled field."""
    return any(
        extractor(line) is not None
        for extractor in (
            lambda l: _extract_labeled_value(l, ["military status", "military service status", "military service"]),
            lambda l: _extract_labeled_value(l, ["availability", "start date"]),
            lambda l: _extract_labeled_value(l, ["notice period", "notice"]),
        )
    )


# ---------------------------------------------------------------------------
# Normalization
# ---------------------------------------------------------------------------

def normalize_text(raw_text: str) -> str:
    """Lightly normalize raw CV text."""
    text = unicodedata.normalize("NFC", raw_text)
    text = text.replace("\r\n", "\n").replace("\r", "\n")

    # Normalize unicode bullets to "-"
    bullet_chars = "•·▪▸▹►◆◇○●■□✓✔✗✘→"
    for ch in bullet_chars:
        text = text.replace(ch, "-")

    lines = [line.rstrip() for line in text.split("\n")]

    # Collapse runs of more than 2 blank lines into 2
    cleaned: list[str] = []
    blank_run = 0
    for line in lines:
        if line.strip() == "":
            blank_run += 1
            if blank_run <= 2:
                cleaned.append(line)
        else:
            if SEPARATOR_LINE_RE.fullmatch(line):
                continue
            blank_run = 0
            cleaned.append(re.sub(r" {2,}", " ", line))

    text = "\n".join(cleaned)
    text = re.sub(r"(\w+)\s*@\s*(\w)", r"\1@\2", text)
    return text


def split_lines(text: str) -> list[str]:
    """Return list of lines from normalized text."""
    return text.split("\n")


# ---------------------------------------------------------------------------
# Section Detection
# ---------------------------------------------------------------------------

def _is_section_header(line: str) -> Optional[str]:
    """Heuristically determine if a line is a CV section header."""
    stripped = line.strip()
    if not stripped or len(stripped) > 60:
        return None

    candidate_text = re.sub(r"[:\|_\-=]+$", "", stripped).strip().lower()

    if candidate_text in SECTION_ALIASES:
        return SECTION_ALIASES[candidate_text]

    for alias, normalized in SECTION_ALIASES.items():
        if candidate_text.startswith(alias) or alias.startswith(candidate_text):
            if abs(len(candidate_text) - len(alias)) <= 8:
                return normalized

    return None


def detect_sections(lines: list[str]) -> list[SectionBlock]:
    """Detect section boundaries and build SectionBlocks."""
    sections: list[SectionBlock] = []
    current_header: Optional[str] = None
    current_start: int = 0
    current_lines: list[str] = []

    def flush_section(end_line: int) -> None:
        nonlocal current_header, current_start, current_lines
        if current_lines or current_header is not None:
            raw_text = "\n".join(current_lines).strip()
            name = current_header if current_header else "unknown"
            sections.append(
                SectionBlock(
                    name=name,
                    raw_text=raw_text,
                    start_line=current_start,
                    end_line=end_line,
                )
            )
        current_header = None
        current_start = end_line + 1
        current_lines = []

    for i, line in enumerate(lines):
        detected = _is_section_header(line)
        if detected is not None:
            flush_section(i - 1)
            current_header = detected
            current_start = i
            current_lines = [line]  # Include header line in SectionBlock raw_text
        else:
            current_lines.append(line)

    flush_section(len(lines) - 1)
    return sections


# ---------------------------------------------------------------------------
# Segmentation Utilities
# ---------------------------------------------------------------------------

def _get_section_lines_excluding_header(section_block: SectionBlock) -> list[str]:
    """Extract section block content lines, omitting the header line if present."""
    lines = section_block.raw_text.split("\n")
    if lines and _is_section_header(lines[0]) is not None:
        return lines[1:]
    return lines


def _merge_orphaned_blocks(blocks: list[str]) -> list[str]:
    """Merge blocks that appear to be isolated dates or locations into adjacent blocks."""
    merged_blocks: list[str] = []
    pending_orphan = ""
    
    for block in blocks:
        lines = block.split("\n")
        
        # An orphan has very few alphabetic characters after removing dates
        text_without_dates = DATE_RANGE_RE.sub("", block)
        text_without_dates = SINGLE_YEAR_RE.sub("", text_without_dates)
        alpha_text = re.sub(r"[^a-zA-Z]", "", text_without_dates)
        
        is_orphan = (len(alpha_text) < 15 and not any(_is_likely_bullet_line(l) for l in lines))
        
        if is_orphan:
            if pending_orphan:
                pending_orphan += "\n" + block
            else:
                pending_orphan = block
        else:
            if pending_orphan:
                block = pending_orphan + "\n" + block
                pending_orphan = ""
            merged_blocks.append(block)
            
    if pending_orphan:
        if merged_blocks:
            merged_blocks[-1] += "\n" + pending_orphan
        else:
            merged_blocks.append(pending_orphan)
            
    return merged_blocks


# ---------------------------------------------------------------------------
# Project Segmentation
# ---------------------------------------------------------------------------

def segment_project_entries(section_block: SectionBlock) -> list[EntryBlock]:
    """Split project section into logical project entries."""
    body_lines = _get_section_lines_excluding_header(section_block)
    section_text = "\n".join(body_lines)

    raw_blocks = re.split(r"\n\s*\n", section_text.strip())
    final_blocks: list[list[str]] = []

    for raw_block in raw_blocks:
        lines = [line for line in raw_block.strip().split("\n") if line.strip() and not _is_separator_line(line)]
        if not lines:
            continue

        current_block: list[str] = []
        for line in lines:
            stripped = line.strip()
            if _is_inline_labeled_field(stripped):
                continue

            starts_new = current_block and _is_project_entry_start(stripped)
            if starts_new:
                final_blocks.append(current_block)
                current_block = [stripped]
            else:
                current_block.append(stripped)

        if current_block:
            final_blocks.append(current_block)

    entry_blocks: list[EntryBlock] = []
    text_blocks = ["\n".join(block) for block in final_blocks]
    text_blocks = _merge_orphaned_blocks(text_blocks)
    
    for idx, block_text in enumerate(text_blocks):
        raw_entry_text = block_text.strip()
        if not raw_entry_text:
            continue
        conf, flags = estimate_confidence_and_flags(raw_entry_text, section_block.name, "project")
        entry_blocks.append(
            EntryBlock(
                section=section_block.name,
                entry_type="project",
                entry_index=idx,
                raw_text=raw_entry_text,
                confidence=conf,
                flags=flags,
            )
        )
    return entry_blocks


# ---------------------------------------------------------------------------
# Experience Segmentation
# ---------------------------------------------------------------------------

def segment_experience_entries(section_block: SectionBlock) -> list[EntryBlock]:
    """Split experience section into logical job entries."""
    body_lines = _get_section_lines_excluding_header(section_block)
    section_text = "\n".join(body_lines)

    raw_blocks = re.split(r"\n\s*\n", section_text.strip())
    cleaned_blocks: list[str] = []

    for block in raw_blocks:
        kept_lines = [
            line.strip()
            for line in block.split("\n")
            if line.strip() and not _is_separator_line(line) and not _is_inline_labeled_field(line)
        ]
        if kept_lines:
            cleaned_blocks.append("\n".join(kept_lines))

    # Perform line-based sub-splitting if multiple date ranges exist in a block
    final_blocks: list[str] = []
    for block in cleaned_blocks:
        lines = block.split("\n")
        current_entry: list[str] = []
        for line in lines:
            stripped = line.strip()
            has_existing_date = any(DATE_RANGE_RE.search(l) for l in current_entry)
            if current_entry and DATE_RANGE_RE.search(stripped) and has_existing_date:
                final_blocks.append("\n".join(current_entry))
                current_entry = [stripped]
            else:
                current_entry.append(stripped)
        if current_entry:
            final_blocks.append("\n".join(current_entry))

    final_blocks = _merge_orphaned_blocks(final_blocks)

    entry_blocks: list[EntryBlock] = []
    for idx, block_text in enumerate(final_blocks):
        raw_entry_text = block_text.strip()
        if not raw_entry_text:
            continue
        conf, flags = estimate_confidence_and_flags(raw_entry_text, section_block.name, "experience")
        entry_blocks.append(
            EntryBlock(
                section=section_block.name,
                entry_type="experience",
                entry_index=idx,
                raw_text=raw_entry_text,
                confidence=conf,
                flags=flags,
            )
        )
    return entry_blocks


# ---------------------------------------------------------------------------
# Education Segmentation
# ---------------------------------------------------------------------------

def segment_education_entries(section_block: SectionBlock) -> list[EntryBlock]:
    """Split education section into academic entries."""
    body_lines = _get_section_lines_excluding_header(section_block)
    
    blocks: list[list[str]] = []
    current_block: list[str] = []
    for line in body_lines:
        stripped = line.strip()
        if not stripped or _is_separator_line(stripped):
            continue
        if _is_inline_labeled_field(stripped):
            continue
        starts_new = (
            current_block
            and (DATE_RANGE_RE.search(stripped) or SINGLE_YEAR_RE.search(stripped))
            and any(DATE_RANGE_RE.search(existing) or SINGLE_YEAR_RE.search(existing) for existing in current_block)
            and len(current_block) >= 2
        )
        if starts_new:
            blocks.append(current_block)
            current_block = [stripped]
        else:
            current_block.append(stripped)
    if current_block:
        blocks.append(current_block)

    entry_blocks: list[EntryBlock] = []
    for idx, block_lines in enumerate(blocks):
        raw_entry_text = "\n".join(block_lines).strip()
        if not raw_entry_text:
            continue
        conf, flags = estimate_confidence_and_flags(raw_entry_text, section_block.name, "education")
        entry_blocks.append(
            EntryBlock(
                section=section_block.name,
                entry_type="education",
                entry_index=idx,
                raw_text=raw_entry_text,
                confidence=conf,
                flags=flags,
            )
        )
    return entry_blocks


# ---------------------------------------------------------------------------
# Training Segmentation
# ---------------------------------------------------------------------------

def segment_training_entries(section_block: SectionBlock) -> list[EntryBlock]:
    """Split training section into course/training entries."""
    body_lines = _get_section_lines_excluding_header(section_block)
    
    blocks: list[list[str]] = []
    current_block: list[str] = []
    pending_context: list[str] = []

    for line in body_lines:
        stripped = line.strip()
        if not stripped or _is_separator_line(stripped):
            continue
        if _is_inline_labeled_field(stripped):
            continue

        if _is_training_entry_start(stripped):
            if current_block:
                blocks.append(current_block)
            current_block = pending_context + [stripped]
            pending_context = []
            continue

        if current_block:
            current_block.append(stripped)
        else:
            pending_context.append(stripped)

    if current_block:
        blocks.append(current_block)
    elif pending_context:
        blocks.append(pending_context)

    entry_blocks: list[EntryBlock] = []
    for idx, block_lines in enumerate(blocks):
        raw_entry_text = "\n".join(block_lines).strip()
        if not raw_entry_text:
            continue
        conf, flags = estimate_confidence_and_flags(raw_entry_text, section_block.name, "training")
        entry_blocks.append(
            EntryBlock(
                section=section_block.name,
                entry_type="training",
                entry_index=idx,
                raw_text=raw_entry_text,
                confidence=conf,
                flags=flags,
            )
        )
    return entry_blocks


# ---------------------------------------------------------------------------
# Activities Segmentation
# ---------------------------------------------------------------------------

def segment_activity_entries(section_block: SectionBlock) -> list[EntryBlock]:
    """Split activities section into extracurricular/activity entries."""
    body_lines = _get_section_lines_excluding_header(section_block)
    
    blocks: list[list[str]] = []
    current_block: list[str] = []

    for line in body_lines:
        stripped = line.strip()
        if not stripped or _is_separator_line(stripped):
            continue
        if _is_inline_labeled_field(stripped):
            continue

        starts_new = current_block and _is_activity_entry_start(stripped)
        if starts_new:
            blocks.append(current_block)
            current_block = [stripped]
        else:
            current_block.append(stripped)

    if current_block:
        blocks.append(current_block)

    entry_blocks: list[EntryBlock] = []
    for idx, block_lines in enumerate(blocks):
        raw_entry_text = "\n".join(block_lines).strip()
        if not raw_entry_text:
            continue
        conf, flags = estimate_confidence_and_flags(raw_entry_text, section_block.name, "activity")
        entry_blocks.append(
            EntryBlock(
                section=section_block.name,
                entry_type="activity",
                entry_index=idx,
                raw_text=raw_entry_text,
                confidence=conf,
                flags=flags,
            )
        )
    return entry_blocks


# ---------------------------------------------------------------------------
# Certification Segmentation
# ---------------------------------------------------------------------------

def segment_certification_entries(section_block: SectionBlock) -> list[EntryBlock]:
    """Split certifications section into individual certification items."""
    body_lines = _get_section_lines_excluding_header(section_block)
    
    blocks: list[list[str]] = []
    current_block: list[str] = []
    
    for line in body_lines:
        stripped = line.strip()
        if not stripped or _is_separator_line(stripped):
            continue
        
        is_bullet = _is_likely_bullet_line(line)
        is_new = is_bullet
        
        if not is_new and current_block:
            prev = current_block[-1].strip()
            last_char = prev[-1] if prev else ""
            connectors = {"and", "or", "with", "for", "at", "in", "by", "of", "&", ","}
            ends_with_connector = any(prev.lower().endswith(f" {c}") for c in connectors) or prev.endswith(",")
            starts_with_lower = stripped[0].islower() if stripped else False
            no_sentence_end = last_char not in {".", "!", "?"}
            
            if starts_with_lower or ends_with_connector or (no_sentence_end and len(stripped) < 60):
                is_new = False
            else:
                is_new = True
                
        if is_new and current_block:
            blocks.append(current_block)
            current_block = [stripped]
        else:
            current_block.append(stripped)
            
    if current_block:
        blocks.append(current_block)
        
    entry_blocks: list[EntryBlock] = []
    for idx, block_lines in enumerate(blocks):
        raw_entry_text = "\n".join(block_lines).strip()
        if not raw_entry_text:
            continue
        conf, flags = estimate_confidence_and_flags(raw_entry_text, section_block.name, "certification")
        entry_blocks.append(
            EntryBlock(
                section=section_block.name,
                entry_type="certification",
                entry_index=idx,
                raw_text=raw_entry_text,
                confidence=conf,
                flags=flags,
            )
        )
    return entry_blocks


# ---------------------------------------------------------------------------
# Award Segmentation
# ---------------------------------------------------------------------------

def segment_award_entries(section_block: SectionBlock) -> list[EntryBlock]:
    """Split awards section into individual award items."""
    body_lines = _get_section_lines_excluding_header(section_block)
    
    blocks: list[list[str]] = []
    current_block: list[str] = []
    
    for line in body_lines:
        stripped = line.strip()
        if not stripped or _is_separator_line(stripped):
            continue
        
        is_bullet = _is_likely_bullet_line(line)
        is_new = is_bullet
        
        if not is_new and current_block:
            prev = current_block[-1].strip()
            last_char = prev[-1] if prev else ""
            connectors = {"and", "or", "with", "for", "at", "in", "by", "of", "&", ","}
            ends_with_connector = any(prev.lower().endswith(f" {c}") for c in connectors) or prev.endswith(",")
            starts_with_lower = stripped[0].islower() if stripped else False
            no_sentence_end = last_char not in {".", "!", "?"}
            
            if starts_with_lower or ends_with_connector or (no_sentence_end and len(stripped) < 40):
                is_new = False
            else:
                is_new = True
                
        if is_new and current_block:
            blocks.append(current_block)
            current_block = [stripped]
        else:
            current_block.append(stripped)
            
    if current_block:
        blocks.append(current_block)
        
    entry_blocks: list[EntryBlock] = []
    for idx, block_lines in enumerate(blocks):
        raw_entry_text = "\n".join(block_lines).strip()
        if not raw_entry_text:
            continue
        conf, flags = estimate_confidence_and_flags(raw_entry_text, section_block.name, "award")
        entry_blocks.append(
            EntryBlock(
                section=section_block.name,
                entry_type="award",
                entry_index=idx,
                raw_text=raw_entry_text,
                confidence=conf,
                flags=flags,
            )
        )
    return entry_blocks


# ---------------------------------------------------------------------------
# Volunteer Segmentation
# ---------------------------------------------------------------------------

def segment_volunteer_entries(section_block: SectionBlock) -> list[EntryBlock]:
    """Split volunteer section into volunteering entries."""
    body_lines = _get_section_lines_excluding_header(section_block)
    section_text = "\n".join(body_lines)
    
    raw_blocks = re.split(r"\n\s*\n", section_text.strip())
    cleaned_blocks: list[str] = []
    for block in raw_blocks:
        kept_lines = [
            line.strip()
            for line in block.split("\n")
            if line.strip() and not _is_separator_line(line) and not _is_inline_labeled_field(line)
        ]
        if kept_lines:
            cleaned_blocks.append("\n".join(kept_lines))
            
    cleaned_blocks = _merge_orphaned_blocks(cleaned_blocks)
            
    entry_blocks: list[EntryBlock] = []
    for idx, block_text in enumerate(cleaned_blocks):
        raw_entry_text = block_text.strip()
        if not raw_entry_text:
            continue
        conf, flags = estimate_confidence_and_flags(raw_entry_text, section_block.name, "volunteer")
        entry_blocks.append(
            EntryBlock(
                section=section_block.name,
                entry_type="volunteer",
                entry_index=idx,
                raw_text=raw_entry_text,
                confidence=conf,
                flags=flags,
            )
        )
    return entry_blocks


# ---------------------------------------------------------------------------
# References Segmentation
# ---------------------------------------------------------------------------

def segment_references_entries(section_block: SectionBlock) -> list[EntryBlock]:
    """Segment references section into individual reference entries by paragraph."""
    body_lines = _get_section_lines_excluding_header(section_block)
    section_text = "\n".join(body_lines).strip()
    if not section_text:
        return []
        
    raw_blocks = re.split(r"\n\s*\n", section_text)
    entry_blocks: list[EntryBlock] = []
    
    for idx, block in enumerate(raw_blocks):
        raw_entry_text = block.strip()
        if not raw_entry_text:
            continue
        conf, flags = estimate_confidence_and_flags(raw_entry_text, section_block.name, "references")
        entry_blocks.append(
            EntryBlock(
                section=section_block.name,
                entry_type="references",
                entry_index=idx,
                raw_text=raw_entry_text,
                confidence=conf,
                flags=flags,
            )
        )
    return entry_blocks


# ---------------------------------------------------------------------------
# Fallback / Generic Segmentation
# ---------------------------------------------------------------------------

def segment_generic_entries(section_block: SectionBlock) -> list[EntryBlock]:
    """Fallback segmenter that groups by paragraph/newline gaps."""
    body_lines = _get_section_lines_excluding_header(section_block)
    section_text = "\n".join(body_lines).strip()
    if not section_text:
        return []
        
    raw_blocks = re.split(r"\n\s*\n", section_text)
    entry_blocks: list[EntryBlock] = []
    
    for idx, block in enumerate(raw_blocks):
        raw_entry_text = block.strip()
        if not raw_entry_text:
            continue
        conf, flags = estimate_confidence_and_flags(raw_entry_text, section_block.name, "generic")
        entry_blocks.append(
            EntryBlock(
                section=section_block.name,
                entry_type="generic",
                entry_index=idx,
                raw_text=raw_entry_text,
                confidence=conf,
                flags=flags,
            )
        )
    return entry_blocks


# ---------------------------------------------------------------------------
# Confidence Scoring & Flagging
# ---------------------------------------------------------------------------

def estimate_confidence_and_flags(
    raw_text: str,
    section: str,
    entry_type: str
) -> tuple[float, list[str]]:
    """Estimate boundary confidence score (0.0 to 1.0) and output diagnostic flags."""
    confidence = 0.8
    flags: list[str] = []

    lines = raw_text.split("\n")
    if not lines:
        return 0.0, []

    # 1. Section Bleed / Header Inside Entry (High Penalty)
    has_header_inside = False
    for line in lines[1:]:  # Skip the first line, as it could be a section itself
        if _is_section_header(line) is not None:
            has_header_inside = True
            break
    if has_header_inside:
        flags.append("section_bleed")
        flags.append("header_inside_entry")
        confidence -= 0.4

    # 1.5 Personal Boilerplate Penalty
    text_lower = raw_text.lower()
    boilerplate_patterns = [
        r"military\s*status",
        r"marital\s*status",
        r"nationality\b",
        r"date\s*of\s*birth",
        r"\bdob\b",
        r"place\s*of\s*birth"
    ]
    if any(re.search(p, text_lower) for p in boilerplate_patterns):
        flags.append("personal_boilerplate")
        confidence -= 0.5

    # 2. Date and Year Detections
    date_ranges = DATE_RANGE_RE.findall(raw_text)
    years = SINGLE_YEAR_RE.findall(raw_text)
    total_dates = len(date_ranges) + len(years)

    if total_dates == 1 or len(date_ranges) == 1:
        confidence += 0.1
    elif total_dates > 1:
        flags.append("multiple_dates")
        flags.append("possible_merge")
        confidence -= 0.25

    # 3. Title Detections
    title_count = 0
    if entry_type == "project":
        for line in lines:
            if _is_project_entry_start(line):
                title_count += 1
    elif entry_type == "experience":
        role_keywords = {
            "engineer", "developer", "manager", "designer", "analyst",
            "consultant", "architect", "specialist", "lead", "director",
            "officer", "executive", "coordinator", "scientist", "researcher",
            "intern", "associate", "senior", "junior", "principal", "head",
        }
        for line in lines:
            words = {w.lower() for w in line.split()}
            if words & role_keywords and len(line) < 80:
                title_count += 1
    elif entry_type == "education":
        for line in lines:
            if DEGREE_RE.search(line):
                title_count += 1

    if title_count == 1:
        confidence += 0.05
    elif title_count > 1:
        if "possible_merge" not in flags:
            flags.append("possible_merge")
        flags.append("multiple_titles")
        confidence -= 0.25

    # 4. Experience Company Counts
    if entry_type == "experience":
        company_tokens = {"inc", "ltd", "llc", "co.", "corp", "group", "company", "solutions"}
        company_count = 0
        for line in lines:
            words = {w.lower() for w in re.split(r"\W+", line)}
            if words & company_tokens:
                company_count += 1
        if company_count > 1:
            if "possible_merge" not in flags:
                flags.append("possible_merge")
            confidence -= 0.15

    # 5. Short Orphan Penalty
    if entry_type in ("experience", "project", "volunteer"):
        alpha_text = re.sub(r"[^a-zA-Z]", "", raw_text)
        if len(alpha_text) < 20 and not any(_is_likely_bullet_line(line) for line in lines):
            flags.append("short_orphan")
            confidence -= 0.4

    # 5. Formatting Indicators (Bullets and Separators)
    has_bullets = any(_is_likely_bullet_line(l) for l in lines)
    if has_bullets:
        confidence += 0.05

    has_separator = any(_is_separator_line(l) for l in lines)
    if has_separator:
        confidence += 0.05

    # 6. Missing Separator check
    if title_count > 1 and not any(l.strip() == "" for l in lines):
        flags.append("missing_separator")
        confidence -= 0.1

    # 7. OCR Corruption / Excessive Special Characters
    special_char_ratio = sum(not c.isalnum() and not c.isspace() for c in raw_text) / (len(raw_text) + 1)
    if "\ufffd" in raw_text or special_char_ratio > 0.35:
        flags.append("unexpected_pattern")
        confidence -= 0.15

    # 8. Unbalanced Parentheses or Brackets
    open_p = raw_text.count("(")
    close_p = raw_text.count(")")
    open_b = raw_text.count("[")
    close_b = raw_text.count("]")
    if open_p != close_p or open_b != close_b:
        if "unexpected_pattern" not in flags:
            flags.append("unexpected_pattern")
        confidence -= 0.1

    # 9. Possible Split Detection
    if len(lines) > 20 and total_dates == 0:
        flags.append("possible_split")
        confidence -= 0.1

    # Bound and clean confidence
    confidence = max(0.0, min(1.0, confidence))
    flags = sorted(list(set(flags)))

    return round(confidence, 2), flags


# ---------------------------------------------------------------------------
# Diagnostics
# ---------------------------------------------------------------------------

def print_segmentation_diagnostics(entries: list[EntryBlock]) -> None:
    """Print clean diagnostics summarizing the segmented results."""
    from collections import defaultdict
    by_section = defaultdict(list)
    for entry in entries:
        by_section[entry.section].append(entry)

    for section_name, section_entries in by_section.items():
        print("Detected Section\n")
        print(f"{section_name.capitalize()}\n")
        print(f"Entries Found: {len(section_entries)}\n")

        for i, entry in enumerate(section_entries):
            print(f"Entry {entry.entry_index}\n")
            print(f"Confidence: {entry.confidence:.2f}\n")
            if entry.flags:
                print("Flags")
                for f in entry.flags:
                    print(f)
                print()
            else:
                print("Flags: []\n")

            if i < len(section_entries) - 1:
                print("------------------\n")
        print("==============================\n")


# ---------------------------------------------------------------------------
# Main Extraction Pipeline & API
# ---------------------------------------------------------------------------

def extract_candidates(raw_text: str) -> list[EntryBlock]:
    """
    Main extraction entry point.
    
    1. Normalizes CV raw text.
    2. Identifies section divisions.
    3. Segments each section into entry blocks.
    4. Evaluates confidence and generates warnings.
    5. Returns flat list of EntryBlock dataclasses.
    """
    normalized = normalize_text(raw_text)
    lines = split_lines(normalized)
    sections = detect_sections(lines)

    all_entries: list[EntryBlock] = []

    for sec in sections:
        if sec.name == "projects":
            all_entries.extend(segment_project_entries(sec))
        elif sec.name == "experience":
            all_entries.extend(segment_experience_entries(sec))
        elif sec.name == "education":
            all_entries.extend(segment_education_entries(sec))
        elif sec.name == "training":
            all_entries.extend(segment_training_entries(sec))
        elif sec.name in {"additional_information", "activities"}:
            all_entries.extend(segment_activity_entries(sec))
        elif sec.name == "certifications":
            all_entries.extend(segment_certification_entries(sec))
        elif sec.name == "awards":
            all_entries.extend(segment_award_entries(sec))
        elif sec.name == "volunteer":
            all_entries.extend(segment_volunteer_entries(sec))
        elif sec.name == "references":
            all_entries.extend(segment_references_entries(sec))
        else:
            # Fallback segmenter for general/untyped/unknown blocks
            all_entries.extend(segment_generic_entries(sec))

    return all_entries
