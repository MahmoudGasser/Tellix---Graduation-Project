from __future__ import annotations
import copy
import json
import re
from collections import Counter
from datetime import date
from typing import Any, Dict, Iterable, List, Optional, Sequence, Tuple
import json5


# Schemas
RESUME_SCHEMA_TEMPLATE: Dict[str, Any] = {
    "name": "",
    "job_title": "",
    "email": "",
    "phone_number": "",
    "location": "",
    "summary": "",
    "technical_skills": [],
    "soft_skills": [],
    "experience": [
        {
            "company_name": "",
            "title": "",
            "duration": "",
            "description": "",
        }
    ],
    "education": [
        {
            "university_name": "",
            "degree": "",
            "specialization": "",
            "graduation_date": "",
            "graduation_status": "",
            "GPA": "",
            "coursework": [],
        }
    ],
    "trainings_courses": [
        {
            "institution": "",
            "title": "",
            "description": "",
        }
    ],
    "certifications": [],
    "projects": [
        {
            "project_name": "",
            "description": "",
            "tools": [],
            "duration": "",
            "link": "",
        }
    ],
    "languages": [],
    "linkedin": "",
    "github": "",
}


JOB_DESCRIPTION_SCHEMA_TEMPLATE: Dict[str, Any] = {
    "job_title": "",
    "seniority": "",
    "required_skills": [],
    "preferred_skills": [],
    "required_tools_tech": [],
    "preferred_tools_tech": [],
    "responsibilities": [],
    "domain_keywords": [],
    "education_requirements": [],
    "years_experience_required": "",
    "employment_type": "",
    "location_type": "",
    "must_have_phrases": [],
}


ATS_OUTPUT_SCHEMA_TEMPLATE: Dict[str, Any] = {
    "overall_score_fit": {
        "score": 0,
        "fit_label": "Weak",
    },
    "top_strengths": [],
    "critical_missing_requirements": [],
    "skills_tools_match": {
        "match_percent": 0,
        "matched_skills": [],
        "missing_skills": [],
    },
    "experience_seniority": {
        "candidate_years_experience": 0.0,
        "required_years_experience": "",
        "years_match_percent": 0,
        "candidate_seniority": "",
        "required_seniority": "",
        "seniority_match": "Unknown",
    },
    "education_match": {
        "match_percent": 0,
        "relevant_degrees_certifications": [],
        "missing_requirements": [],
    },
    "responsibilities_domain_relevance": {
        "match_percent": 0,
        "matched_responsibilities": [],
        "missing_key_responsibilities": [],
        "matched_domain_keywords": [],
        "missing_domain_keywords": [],
    },
    "final_recommendation": "",
    "grammar_check": {
        "score": 0,
        "issues": [],
        "corrected_texts": {},
    },
}

STOPWORDS = {
    "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "in",
    "into", "is", "it", "of", "on", "or", "the", "to", "with", "using",
    "use", "your", "our", "their", "this", "that", "will", "can", "able",
    "experience", "years", "year",
}

MONTH_MAP = {
    "jan": 1, "january": 1, "feb": 2, "february": 2, "mar": 3, "march": 3,
    "apr": 4, "april": 4, "may": 5, "jun": 6, "june": 6, "jul": 7, "july": 7,
    "aug": 8, "august": 8, "sep": 9, "sept": 9, "september": 9, "oct": 10,
    "october": 10, "nov": 11, "november": 11, "dec": 12, "december": 12,
}

WORD_TO_NUM = {
    "one": "1", "two": "2", "three": "3", "four": "4", "five": "5",
    "six": "6", "seven": "7", "eight": "8", "nine": "9", "ten": "10",
    "eleven": "11", "twelve": "12", "thirteen": "13", "fourteen": "14", "fifteen": "15"
}

TERM_VARIANTS: Dict[str, List[str]] = {
    "javascript": ["javascript", "js"],
    "typescript": ["typescript", "ts"],
    "node.js": ["node.js", "nodejs", "node js"],
    "react": ["react", "react.js", "reactjs"],
    "next.js": ["next.js", "nextjs", "next js"],
    "python": ["python"],
    "sql": ["sql"],
    "sql server": ["sql server", "mssql", "ms sql server"],
    "postgresql": ["postgresql", "postgres", "postgre sql"],
    "mongodb": ["mongodb", "mongo db"],
    "power bi": ["power bi", "powerbi"],
    "tableau": ["tableau"],
    "excel": ["excel", "microsoft excel"],
    "azure": ["azure", "microsoft azure"],
    "aws": ["aws", "amazon web services"],
    "gcp": ["gcp", "google cloud", "google cloud platform"],
    "docker": ["docker"],
    "kubernetes": ["kubernetes", "k8s"],
    "git": ["git"],
    "github": ["github"],
    "rest api": ["rest api", "restful api", "restful apis", "apis"],
    "machine learning": ["machine learning", "ml"],
    "deep learning": ["deep learning", "dl"],
    "nlp": ["nlp", "natural language processing"],
    "computer vision": ["computer vision", "cv"],
    "pandas": ["pandas"],
    "numpy": ["numpy"],
    "scikit-learn": ["scikit-learn", "sklearn"],
    "pytorch": ["pytorch", "torch"],
    "tensorflow": ["tensorflow", "tf"],
    "llm": ["llm", "large language model", "large language models"],
    "qwen": ["qwen", "qwen2.5", "qwen 2.5"],
    "c++": ["c++"],
    "c#": ["c#", "c sharp"],
    ".net": [".net", "dotnet", "asp.net", "asp.net core", "asp net", "asp net core"],
    "java": ["java"],
    "spring boot": ["spring boot", "springboot"],
    "html": ["html", "html5"],
    "css": ["css", "css3"],
    "tailwind css": ["tailwind", "tailwind css"],
    "bootstrap": ["bootstrap"],
    "figma": ["figma"],
    "agile": ["agile", "scrum"],
    "jira": ["jira"],
    "linux": ["linux"],
    "etl": ["etl", "extract transform load"],
    "data analysis": ["data analysis", "analyzing data", "analytical"],
    "data engineering": ["data engineering", "data engineer"],
    "data visualization": ["data visualization", "data visualisation"],
    "communication": ["communication", "communication skills"],
    "problem solving": ["problem solving", "problem-solving"],
}


TERM_TO_CANONICAL: Dict[str, str] = {}
for _canonical, _variants in TERM_VARIANTS.items():
    for _variant in _variants:
        TERM_TO_CANONICAL[_variant] = _canonical


SENIORITY_LEVELS = {
    "intern": 0,
    "entry": 1,
    "junior": 1,
    "associate": 1,
    "mid": 2,
    "mid-level": 2,
    "mid level": 2,
    "specialist": 2,
    "senior": 3,
    "lead": 4,
    "principal": 4,
    "staff": 4,
    "architect": 4,
    "manager": 4,
    "head": 4,
    "director": 4,
}


WEIGHTS = {
    "skills_tools": 0.35,
    "experience_seniority": 0.20,
    "education": 0.10,
    "responsibility_domain": 0.20,
    "must_have": 0.10,
    "title_alignment": 0.05,
}


def clone_resume_schema() -> Dict[str, Any]:
    return copy.deepcopy(RESUME_SCHEMA_TEMPLATE)


def clone_job_description_schema() -> Dict[str, Any]:
    return copy.deepcopy(JOB_DESCRIPTION_SCHEMA_TEMPLATE)


def clone_ats_output_schema() -> Dict[str, Any]:
    return copy.deepcopy(ATS_OUTPUT_SCHEMA_TEMPLATE)


def _clean_str(value: Any) -> str:
    if value is None:
        return ""
    return str(value).strip()


def _unique_strings(values: Iterable[Any]) -> List[str]:
    output: List[str] = []
    seen = set()
    for value in values or []:
        cleaned = _clean_str(value)
        if not cleaned:
            continue
        key = cleaned.casefold()
        if key in seen:
            continue
        seen.add(key)
        output.append(cleaned)
    return output


def normalize_text(text: Any) -> str:
    value = _clean_str(text)
    value = value.replace("\u2013", "-").replace("\u2014", "-").replace("\u2212", "-")
    value = value.replace("\u00a0", " ")
    value = re.sub(r"[^a-z0-9+#./& -]+", " ", value.lower())
    return re.sub(r"\s+", " ", value).strip()


def normalize_phrase(text: Any) -> str:
    value = normalize_text(text)
    return TERM_TO_CANONICAL.get(value, value)


def expand_variants(term: str) -> List[str]:
    term_norm = normalize_phrase(term)
    if term_norm in TERM_VARIANTS:
        return [normalize_text(item) for item in TERM_VARIANTS[term_norm]]
    return [term_norm]


def tokenize(text: Any) -> List[str]:
    return [token for token in re.findall(r"[a-z0-9+#./-]+", normalize_text(text)) if token]


def important_tokens(text: Any) -> List[str]:
    return [token for token in tokenize(text) if token not in STOPWORDS and len(token) > 1]


def token_overlap_score(left: Any, right: Any) -> float:
    left_counter = Counter(important_tokens(left))
    right_counter = Counter(important_tokens(right))
    if not left_counter and not right_counter:
        return 1.0
    if not left_counter or not right_counter:
        return 0.0
    overlap = sum((left_counter & right_counter).values())
    precision = overlap / sum(left_counter.values())
    recall = overlap / sum(right_counter.values())
    if precision + recall == 0:
        return 0.0
    return 2 * precision * recall / (precision + recall)


def _fuzzy_term_match(term: str, candidate: str, threshold: int = 85) -> bool:
    try:
        from thefuzz import fuzz 
        return fuzz.token_set_ratio(term, candidate) >= threshold
    except ImportError:
        return False


_SENTENCE_MODEL: Any = None
_SENTENCE_MODEL_LOADED: bool = False


def _get_sentence_model() -> Any:
    global _SENTENCE_MODEL, _SENTENCE_MODEL_LOADED
    if _SENTENCE_MODEL_LOADED:
        return _SENTENCE_MODEL
    try:
        from sentence_transformers import SentenceTransformer 
        _SENTENCE_MODEL = SentenceTransformer("all-MiniLM-L6-v2")
    except ImportError:
        _SENTENCE_MODEL = None
    finally:
        _SENTENCE_MODEL_LOADED = True
    return _SENTENCE_MODEL


def _cosine_similarity_matrix(matrix_a: Any, matrix_b: Any) -> Any:
    import numpy as np 
    norms_a = np.linalg.norm(matrix_a, axis=1, keepdims=True) + 1e-9
    norms_b = np.linalg.norm(matrix_b, axis=1, keepdims=True) + 1e-9
    return (matrix_a / norms_a) @ (matrix_b / norms_b).T


# Schema normalisation
def ensure_resume_schema(resume: Optional[Dict[str, Any]]) -> Dict[str, Any]:
    resume = resume or {}
    output = clone_resume_schema()
    for key, default_value in output.items():
        value = resume.get(key, default_value)
        if isinstance(default_value, list):
            output[key] = value if isinstance(value, list) else []
        elif isinstance(default_value, dict):
            output[key] = value if isinstance(value, dict) else copy.deepcopy(default_value)
        else:
            output[key] = _clean_str(value)

    cleaned_experience = []
    for item in output["experience"]:
        if not isinstance(item, dict):
            continue
        cleaned_experience.append(
            {
                "company_name": _clean_str(item.get("company_name")),
                "title": _clean_str(item.get("title")),
                "duration": _clean_str(item.get("duration")),
                "description": _clean_str(item.get("description")),
            }
        )
    output["experience"] = cleaned_experience

    cleaned_education = []
    for item in output["education"]:
        if not isinstance(item, dict):
            continue
        cleaned_education.append(
            {
                "university_name": _clean_str(item.get("university_name")),
                "degree": _clean_str(item.get("degree")),
                "specialization": _clean_str(item.get("specialization")),
                "graduation_date": _clean_str(item.get("graduation_date")),
                "graduation_status": _clean_str(item.get("graduation_status")),
                "GPA": _clean_str(item.get("GPA")),
                "coursework": _unique_strings(item.get("coursework") or []),
            }
        )
    output["education"] = cleaned_education

    cleaned_trainings = []
    for item in output["trainings_courses"]:
        if not isinstance(item, dict):
            continue
        cleaned_trainings.append(
            {
                "institution": _clean_str(item.get("institution")),
                "title": _clean_str(item.get("title")),
                "description": _clean_str(item.get("description")),
            }
        )
    output["trainings_courses"] = cleaned_trainings

    cleaned_projects = []
    for item in output["projects"]:
        if not isinstance(item, dict):
            continue
        cleaned_projects.append(
            {
                "project_name": _clean_str(item.get("project_name")),
                "description": _clean_str(item.get("description")),
                "tools": _unique_strings(item.get("tools") or []),
                "duration": _clean_str(item.get("duration")),
                "link": _clean_str(item.get("link")),
            }
        )
    output["projects"] = cleaned_projects

    output["technical_skills"] = _unique_strings(output["technical_skills"])
    output["soft_skills"] = _unique_strings(output["soft_skills"])
    output["certifications"] = _unique_strings(output["certifications"])
    output["languages"] = _unique_strings(output["languages"])
    return output


def ensure_job_description_schema(job_description: Optional[Dict[str, Any]]) -> Dict[str, Any]:
    job_description = job_description or {}
    output = clone_job_description_schema()
    for key, default_value in output.items():
        value = job_description.get(key, default_value)
        if isinstance(default_value, list):
            output[key] = _unique_strings(value if isinstance(value, list) else [])
        else:
            output[key] = _clean_str(value)
    return output


# Resume text helpers
def build_resume_text_blob(resume: Dict[str, Any]) -> str:
    chunks: List[str] = []
    for key in ["job_title", "summary", "location"]:
        if resume.get(key):
            chunks.append(_clean_str(resume[key]))

    chunks.extend(resume.get("technical_skills") or [])
    chunks.extend(resume.get("soft_skills") or [])
    chunks.extend(resume.get("certifications") or [])
    chunks.extend(resume.get("languages") or [])

    for item in resume.get("experience") or []:
        chunks.extend([
            _clean_str(item.get("company_name")),
            _clean_str(item.get("title")),
            _clean_str(item.get("duration")),
            _clean_str(item.get("description")),
        ])

    for item in resume.get("education") or []:
        chunks.extend([
            _clean_str(item.get("degree")),
            _clean_str(item.get("specialization")),
            _clean_str(item.get("graduation_date")),
            _clean_str(item.get("graduation_status")),
        ])
        chunks.extend(item.get("coursework") or [])

    for item in resume.get("trainings_courses") or []:
        chunks.extend([
            _clean_str(item.get("institution")),
            _clean_str(item.get("title")),
            _clean_str(item.get("description")),
        ])

    for item in resume.get("projects") or []:
        chunks.extend([
            _clean_str(item.get("project_name")),
            _clean_str(item.get("description")),
            _clean_str(item.get("duration")),
            _clean_str(item.get("link")),
        ])
        chunks.extend(item.get("tools") or [])

    return "\n".join(chunk for chunk in chunks if _clean_str(chunk))


def build_resume_inventory(resume: Dict[str, Any]) -> Dict[str, Any]:
    explicit_terms: List[str] = []
    explicit_terms.extend(resume.get("technical_skills") or [])
    explicit_terms.extend(resume.get("soft_skills") or [])
    explicit_terms.extend(resume.get("certifications") or [])
    explicit_terms.extend(resume.get("languages") or [])

    for item in resume.get("experience") or []:
        explicit_terms.extend([item.get("title", ""), item.get("company_name", "")])
    for item in resume.get("education") or []:
        explicit_terms.extend([item.get("degree", ""), item.get("specialization", "")])
        explicit_terms.extend(item.get("coursework") or [])
    for item in resume.get("trainings_courses") or []:
        explicit_terms.extend([item.get("institution", ""), item.get("title", "")])
    for item in resume.get("projects") or []:
        explicit_terms.extend([item.get("project_name", ""), item.get("duration", "")])
        explicit_terms.extend(item.get("tools") or [])

    canonical_terms = {normalize_phrase(item) for item in explicit_terms if normalize_phrase(item)}
    return {
        "raw_terms": _unique_strings(explicit_terms),
        "canonical_terms": canonical_terms,
        "text_blob": normalize_text(build_resume_text_blob(resume)),
    }


# contains_term with fuzzy fallback
def contains_term(term: str, inventory: Dict[str, Any]) -> bool:
    variants = expand_variants(term)

    if any(variant in inventory["canonical_terms"] for variant in variants):
        return True

    text_blob = inventory["text_blob"]

    for variant in variants:
        if not variant:
            continue
        if re.search(rf"(?<![a-z0-9]){re.escape(variant)}(?![a-z0-9])", text_blob):
            return True
        tokens = important_tokens(variant)
        if tokens and all(token in text_blob for token in tokens):
            return True

    term_norm = normalize_text(term)
    for raw_term in inventory["raw_terms"]:
        raw_norm = normalize_text(raw_term)
        if not raw_norm:
            continue
        if _fuzzy_term_match(term_norm, raw_norm, threshold=85):
            return True

    return False


# Skills / tools scoring
def score_term_group(
    required_terms: Sequence[str],
    preferred_terms: Sequence[str],
    inventory: Dict[str, Any],
) -> Dict[str, Any]:
    required_terms = _unique_strings(required_terms)
    preferred_terms = _unique_strings(preferred_terms)

    matched_required = [term for term in required_terms if contains_term(term, inventory)]
    missing_required = [term for term in required_terms if term not in matched_required]
    matched_preferred = [term for term in preferred_terms if contains_term(term, inventory)]
    missing_preferred = [term for term in preferred_terms if term not in matched_preferred]

    weighted_total = len(required_terms) + (0.5 * len(preferred_terms))
    weighted_matched = len(matched_required) + (0.5 * len(matched_preferred))
    percent = 100.0 if weighted_total == 0 else (weighted_matched / weighted_total) * 100.0

    return {
        "match_percent": round(percent, 2),
        "matched_required": matched_required,
        "missing_required": missing_required,
        "matched_preferred": matched_preferred,
        "missing_preferred": missing_preferred,
    }


def compute_skills_tools_match(resume: Dict[str, Any], job_description: Dict[str, Any]) -> Dict[str, Any]:
    inventory = build_resume_inventory(resume)
    skill_match = score_term_group(
        job_description.get("required_skills") or [],
        job_description.get("preferred_skills") or [],
        inventory,
    )
    tool_match = score_term_group(
        job_description.get("required_tools_tech") or [],
        job_description.get("preferred_tools_tech") or [],
        inventory,
    )

    combined_percent = (skill_match["match_percent"] * 0.6) + (tool_match["match_percent"] * 0.4)
    return {
        "match_percent": int(round(combined_percent)),
        "matched_skills": _unique_strings(
            skill_match["matched_required"] + skill_match["matched_preferred"] +
            tool_match["matched_required"] + tool_match["matched_preferred"]
        ),
        "missing_skills": _unique_strings(
            skill_match["missing_required"] + skill_match["missing_preferred"] +
            tool_match["missing_required"] + tool_match["missing_preferred"]
        ),
    }


# Duration / date parsing
def month_index(year: int, month: int) -> int:
    return year * 12 + month


def parse_year_token(token: str) -> Optional[int]:
    match = re.search(r"\b(19|20)\d{2}\b", _clean_str(token))
    return int(match.group(0)) if match else None


def parse_month_year_fragment(fragment: str) -> Optional[Tuple[int, int]]:
    text = normalize_text(fragment)
    if not text:
        return None

    mm_yyyy = re.search(r"\b(\d{1,2})[/-](\d{4})\b", text)
    if mm_yyyy:
        month = int(mm_yyyy.group(1))
        year = int(mm_yyyy.group(2))
        if 1 <= month <= 12:
            return year, month

    yyyy_mm = re.search(r"\b(\d{4})[/-](\d{1,2})\b", text)
    if yyyy_mm:
        year = int(yyyy_mm.group(1))
        month = int(yyyy_mm.group(2))
        if 1 <= month <= 12:
            return year, month

    month_name = re.search(
        r"\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\b",
        text,
    )
    year_token = parse_year_token(text)
    if month_name and year_token:
        return year_token, MONTH_MAP[month_name.group(1)]
    if year_token:
        return year_token, 1
    return None


def parse_duration_range(duration: str, today: Optional[date] = None) -> Optional[Tuple[int, int]]:
    today = today or date.today()
    duration_text = normalize_text(duration)
    if not duration_text:
        return None
    if "-" not in duration_text and " to " not in duration_text:
        return None

    parts = re.split(r"\s*(?:-|to)\s*", duration_text, maxsplit=1)
    if len(parts) != 2:
        return None

    start = parse_month_year_fragment(parts[0])
    if not start:
        return None

    if re.search(r"\b(present|current|now|ongoing)\b", parts[1]):
        end = (today.year, today.month)
    else:
        end = parse_month_year_fragment(parts[1])
    if not end:
        return None

    start_idx = month_index(start[0], start[1])
    end_idx = month_index(end[0], end[1])
    if end_idx < start_idx:
        return None
    return start_idx, end_idx


def parse_duration_months(duration: str) -> Optional[int]:
    text = normalize_text(duration)
    if not text or parse_duration_range(text):
        return None

    years_match = re.search(r"(\d+(?:\.\d+)?)\+?\s*years?", text)
    months_match = re.search(r"(\d+(?:\.\d+)?)\+?\s*months?", text)

    total_months = 0.0
    found = False
    if years_match:
        total_months += float(years_match.group(1)) * 12.0
        found = True
    if months_match:
        total_months += float(months_match.group(1))
        found = True
    return int(round(total_months)) if found else None


def merge_month_ranges(ranges: Sequence[Tuple[int, int]]) -> List[Tuple[int, int]]:
    if not ranges:
        return []
    sorted_ranges = sorted(ranges, key=lambda item: item[0])
    merged = [sorted_ranges[0]]
    for start, end in sorted_ranges[1:]:
        last_start, last_end = merged[-1]
        if start <= last_end + 1:
            merged[-1] = (last_start, max(last_end, end))
        else:
            merged.append((start, end))
    return merged


# Relevant experience
def _build_jd_relevance_keywords(job_description: Dict[str, Any]) -> set:
    keywords: set = set()
    for field in ("job_title",):
        keywords.update(important_tokens(job_description.get(field, "")))
    for lst_field in ("required_skills", "required_tools_tech", "domain_keywords"):
        for item in job_description.get(lst_field) or []:
            keywords.update(important_tokens(item))
    return {kw for kw in keywords if len(kw) > 2}


def _is_experience_relevant(
    exp_item: Dict[str, Any],
    jd_keywords: set,
    relevance_threshold: float = 0.12,
) -> bool:

    if not jd_keywords:
        return True  

    exp_text = " ".join([
        _clean_str(exp_item.get("title", "")),
        _clean_str(exp_item.get("description", "")),
        _clean_str(exp_item.get("company_name", "")),
    ])
    if not exp_text.strip():
        return True 

    exp_tokens = set(important_tokens(exp_text))
    if not exp_tokens:
        return True

    overlap = jd_keywords & exp_tokens
    ratio = len(overlap) / len(jd_keywords)
    return ratio >= relevance_threshold


def estimate_candidate_experience(
    resume: Dict[str, Any],
    job_description: Optional[Dict[str, Any]] = None,
    today: Optional[date] = None,
) -> Dict[str, Any]:

    today = today or date.today()

    jd_keywords: set = set()
    if job_description:
        jd_keywords = _build_jd_relevance_keywords(job_description)

    parsed_ranges: List[Tuple[int, int]] = []
    loose_months = 0

    for item in resume.get("experience") or []:
        if jd_keywords and not _is_experience_relevant(item, jd_keywords):
            continue

        duration = _clean_str(item.get("duration"))
        range_value = parse_duration_range(duration, today=today)
        if range_value:
            parsed_ranges.append(range_value)
            continue
        month_value = parse_duration_months(duration)
        if month_value:
            loose_months += month_value

    merged_ranges = merge_month_ranges(parsed_ranges)
    range_months = sum(max(1, end - start) for start, end in merged_ranges)
    total_months = range_months + loose_months
    return {
        "months": total_months,
        "years": round(total_months / 12.0, 2),
    }


# Seniority
def parse_years_requirement(years_text: str) -> Dict[str, Optional[float]]:
    value = normalize_text(years_text)
    if not value:
        return {"min_years": None, "max_years": None}

    for word, num in WORD_TO_NUM.items():
        value = re.sub(rf"\b{word}\b", num, value)

    range_match = re.search(r"(\d+(?:\.\d+)?)\s*(?:-|to)\s*(\d+(?:\.\d+)?)", value)
    if range_match:
        return {"min_years": float(range_match.group(1)), "max_years": float(range_match.group(2))}

    minimum_match = re.search(r"(\d+(?:\.\d+)?)\+?\s*years?", value)
    if minimum_match:
        return {"min_years": float(minimum_match.group(1)), "max_years": None}
        
    return {"min_years": None, "max_years": None}


def normalize_seniority(value: str) -> str:
    text = normalize_text(value)
    if not text:
        return ""
    for key in (
        "director", "head", "manager", "principal", "staff", "architect",
        "lead", "senior", "mid-level", "mid level", "mid", "associate",
        "junior", "entry", "intern",
    ):
        if key in text:
            return "mid" if key.startswith("mid") else key
    return ""


def infer_candidate_seniority(resume: Dict[str, Any], years_experience: float) -> str:
    titles = [_clean_str(resume.get("job_title"))]
    titles.extend(_clean_str(item.get("title")) for item in resume.get("experience") or [])
    inferred = normalize_seniority(" ".join(item for item in titles if item))
    if inferred:
        if inferred in {"director", "head", "manager", "principal", "staff", "architect"}:
            return "lead"
        if inferred in {"associate", "entry"}:
            return "junior"
        return inferred

    if years_experience < 1:
        return "intern"
    if years_experience < 3:
        return "junior"
    if years_experience < 6:
        return "mid"
    if years_experience < 10:
        return "senior"
    return "lead"


def seniority_score(candidate_seniority: str, required_seniority: str) -> Dict[str, Any]:
    candidate_norm = normalize_seniority(candidate_seniority)
    required_norm = normalize_seniority(required_seniority)

    if candidate_norm in {"director", "head", "manager", "principal", "staff", "architect"}:
        candidate_norm = "lead"
    if required_norm in {"director", "head", "manager", "principal", "staff", "architect"}:
        required_norm = "lead"

    if not required_norm:
        return {"score": 100, "label": "Not specified", "required_seniority": ""}

    candidate_level = SENIORITY_LEVELS.get(candidate_norm, 0)
    required_level = SENIORITY_LEVELS.get(required_norm, 0)
    delta = candidate_level - required_level

    if delta >= 0:
        return {
            "score": 100 if delta == 0 else 95,
            "label": "Matched" if delta == 0 else "Above required",
            "required_seniority": required_norm,
        }
    if delta == -1:
        return {"score": 60, "label": "Slightly below", "required_seniority": required_norm}
    return {"score": 25, "label": "Below required", "required_seniority": required_norm}


def compute_experience_seniority(resume: Dict[str, Any], job_description: Dict[str, Any]) -> Dict[str, Any]:
    experience = estimate_candidate_experience(resume, job_description=job_description)
    candidate_years = experience["years"]
    years_requirement = parse_years_requirement(job_description.get("years_experience_required", ""))
    min_years = years_requirement["min_years"]

    if min_years in (None, 0):
        years_match_percent = 100
    elif candidate_years >= min_years:
        years_match_percent = 100
    else:
        years_match_percent = int(round((candidate_years / min_years) * 100))

    candidate_seniority = infer_candidate_seniority(resume, candidate_years)
    seniority = seniority_score(candidate_seniority, job_description.get("seniority", ""))
    combined_score = (max(0, min(100, years_match_percent)) * 0.6) + (seniority["score"] * 0.4)

    return {
        "candidate_years_experience": candidate_years,
        "required_years_experience": _clean_str(job_description.get("years_experience_required", "")),
        "years_match_percent": max(0, min(100, years_match_percent)),
        "candidate_seniority": candidate_seniority,
        "required_seniority": seniority["required_seniority"],
        "seniority_match": seniority["label"],
        "_score": round(combined_score, 2),
    }


# Education
def collect_candidate_education_lines(resume: Dict[str, Any]) -> List[str]:
    lines: List[str] = []
    for item in resume.get("education") or []:
        lines.extend([
            item.get("degree", ""),
            item.get("specialization", ""),
            item.get("graduation_status", ""),
            item.get("university_name", ""),
        ])
        lines.extend(item.get("coursework") or [])
    lines.extend(resume.get("certifications") or [])
    for item in resume.get("trainings_courses") or []:
        lines.extend([item.get("title", ""), item.get("institution", "")])
    return _unique_strings(lines)


def requirement_matches_candidate(requirement: str, candidate_lines: Sequence[str]) -> Tuple[bool, str]:
    requirement_norm = normalize_phrase(requirement)
    requirement_tokens = set(important_tokens(requirement))
    best_line = ""
    best_score = 0.0

    for line in candidate_lines:
        line_norm = normalize_phrase(line)
        if requirement_norm and requirement_norm in line_norm:
            return True, line
        score = token_overlap_score(requirement, line)
        if score > best_score:
            best_score = score
            best_line = line
        line_tokens = set(important_tokens(line))
        if requirement_tokens and requirement_tokens.issubset(line_tokens):
            return True, line

    return (best_score >= 0.45, best_line if best_score >= 0.45 else "")


def compute_education_match(resume: Dict[str, Any], job_description: Dict[str, Any]) -> Dict[str, Any]:
    requirements = _unique_strings(job_description.get("education_requirements") or [])
    candidate_lines = collect_candidate_education_lines(resume)

    if not requirements:
        return {
            "match_percent": 100,
            "relevant_degrees_certifications": _unique_strings(candidate_lines[:5]),
            "missing_requirements": [],
            "_score": 100.0,
        }

    matched_lines: List[str] = []
    missing_requirements: List[str] = []
    for requirement in requirements:
        matched, evidence = requirement_matches_candidate(requirement, candidate_lines)
        if matched:
            if evidence:
                matched_lines.append(evidence)
        else:
            missing_requirements.append(requirement)

    match_percent = 100.0 * (len(requirements) - len(missing_requirements)) / len(requirements)
    return {
        "match_percent": int(round(match_percent)),
        "relevant_degrees_certifications": _unique_strings(matched_lines),
        "missing_requirements": missing_requirements,
        "_score": round(match_percent, 2),
    }


# Responsibilities
def split_resume_evidence_sentences(resume: Dict[str, Any]) -> List[str]:
    sentences: List[str] = []
    blocks = [
        resume.get("summary", ""),
        *[_clean_str(item.get("description")) for item in resume.get("experience") or []],
        *[_clean_str(item.get("description")) for item in resume.get("projects") or []],
        *[_clean_str(item.get("title")) for item in resume.get("experience") or []],
        *[_clean_str(item.get("project_name")) for item in resume.get("projects") or []],
    ]
    for text in blocks:
        cleaned = _clean_str(text)
        if not cleaned:
            continue
        sentences.extend(_unique_strings(re.split(r"(?<=[.!?])\s+|\n+", cleaned)))
    return [sentence for sentence in sentences if len(important_tokens(sentence)) >= 2]


def _semantic_best_scores(
    responsibilities: List[str],
    evidence_sentences: List[str],
) -> List[float]:

    if not responsibilities:
        return []
    if not evidence_sentences:
        return [0.0] * len(responsibilities)

    model = _get_sentence_model()

    if model is not None:
        try:
            import numpy as np 
            resp_emb = model.encode(responsibilities, convert_to_numpy=True, show_progress_bar=False)
            sent_emb = model.encode(evidence_sentences, convert_to_numpy=True, show_progress_bar=False)
            sim_matrix = _cosine_similarity_matrix(resp_emb, sent_emb) 
            sim_matrix = np.clip(sim_matrix, 0.0, 1.0)
            return [float(sim_matrix[i].max()) for i in range(len(responsibilities))]
        except Exception:
            pass 

    scores: List[float] = []
    for responsibility in responsibilities:
        best = max(
            (token_overlap_score(responsibility, sentence) for sentence in evidence_sentences),
            default=0.0,
        )
        scores.append(best)
    return scores


def compute_responsibilities_domain_relevance(
    resume: Dict[str, Any],
    job_description: Dict[str, Any],
) -> Dict[str, Any]:
    responsibilities = _unique_strings(job_description.get("responsibilities") or [])
    domain_keywords = _unique_strings(job_description.get("domain_keywords") or [])
    evidence_sentences = split_resume_evidence_sentences(resume)
    inventory = build_resume_inventory(resume)

    semantic_scores = _semantic_best_scores(responsibilities, evidence_sentences)
    using_semantic = _get_sentence_model() is not None
    match_threshold = 0.35 if using_semantic else 0.40

    matched_responsibilities: List[str] = []
    missing_responsibilities: List[str] = []
    responsibility_scores: List[float] = []

    for i, responsibility in enumerate(responsibilities):
        sem_score = semantic_scores[i] if i < len(semantic_scores) else 0.0
        inventory_bonus = 0.80 if contains_term(responsibility, inventory) else 0.0
        best_score = max(sem_score, inventory_bonus)

        responsibility_scores.append(best_score)
        if best_score >= match_threshold:
            matched_responsibilities.append(responsibility)
        else:
            missing_responsibilities.append(responsibility)

    matched_domain = [kw for kw in domain_keywords if contains_term(kw, inventory)]
    missing_domain = [kw for kw in domain_keywords if kw not in matched_domain]

    responsibility_percent = (
        100.0
        if not responsibilities
        else (sum(responsibility_scores) / len(responsibilities)) * 100.0
    )
    domain_percent = (
        100.0
        if not domain_keywords
        else (len(matched_domain) / len(domain_keywords)) * 100.0
    )
    combined_percent = min((responsibility_percent * 0.75) + (domain_percent * 0.25), 100.0)

    return {
        "match_percent": int(round(combined_percent)),
        "matched_responsibilities": matched_responsibilities,
        "missing_key_responsibilities": missing_responsibilities,
        "matched_domain_keywords": matched_domain,
        "missing_domain_keywords": missing_domain,
        "_score": round(combined_percent, 2),
    }


# Must-have phrases & title alignment
def compute_must_have_score(resume: Dict[str, Any], job_description: Dict[str, Any]) -> Dict[str, Any]:
    must_haves = _unique_strings(job_description.get("must_have_phrases") or [])
    inventory = build_resume_inventory(resume)
    matched = [phrase for phrase in must_haves if contains_term(phrase, inventory)]
    missing = [phrase for phrase in must_haves if phrase not in matched]
    percent = 100.0 if not must_haves else (len(matched) / len(must_haves)) * 100.0
    return {"matched": matched, "missing": missing, "score": round(percent, 2)}


def compute_title_alignment(resume: Dict[str, Any], job_description: Dict[str, Any]) -> Dict[str, Any]:
    job_title = _clean_str(job_description.get("job_title"))
    if not job_title:
        return {"score": 100.0, "label": "Not specified"}

    candidate_titles = [_clean_str(resume.get("job_title"))]
    candidate_titles.extend(_clean_str(item.get("title")) for item in resume.get("experience") or [])
    score = token_overlap_score(job_title, " ".join(_unique_strings(candidate_titles))) * 100.0
    if score >= 75:
        label = "Strong title alignment"
    elif score >= 40:
        label = "Partial title alignment"
    else:
        label = "Weak title alignment"
    return {"score": round(score, 2), "label": label}


# Scoring helpers
def fit_label_from_score(score: float) -> str:
    if score >= 85:
        return "Strong"
    if score >= 70:
        return "Good"
    if score >= 55:
        return "Moderate"
    return "Weak"


def build_top_strengths(rule_output: Dict[str, Any], job_description: Dict[str, Any]) -> List[str]:
    strengths: List[str] = []
    skills_match = rule_output["skills_tools_match"]
    exp_match = rule_output["experience_seniority"]
    edu_match = rule_output["education_match"]
    resp_match = rule_output["responsibilities_domain_relevance"]

    if skills_match["matched_skills"]:
        strengths.append(f"Matches key skills such as {', '.join(skills_match['matched_skills'][:4])}.")

    if exp_match["years_match_percent"] >= 100:
        strengths.append(
            f"Meets or exceeds the relevant experience requirement with about "
            f"{exp_match['candidate_years_experience']} relevant years."
        )
    if exp_match["seniority_match"] in {"Matched", "Above required"}:
        strengths.append(
            f"Seniority alignment is {exp_match['seniority_match'].lower()} "
            f"for the requested {job_description.get('seniority', '') or 'role level'}."
        )
    if edu_match["match_percent"] >= 70 and edu_match["relevant_degrees_certifications"]:
        strengths.append(
            f"Relevant education or certifications include "
            f"{', '.join(edu_match['relevant_degrees_certifications'][:3])}."
        )
    if resp_match["matched_responsibilities"]:
        strengths.append(
            f"Resume evidence aligns with responsibilities like "
            f"{', '.join(resp_match['matched_responsibilities'][:3])}."
        )
    return strengths[:5]


def build_missing_requirements(rule_output: Dict[str, Any], must_have_score: Dict[str, Any]) -> List[str]:
    gaps: List[str] = []
    skills_match = rule_output["skills_tools_match"]
    exp_match = rule_output["experience_seniority"]
    edu_match = rule_output["education_match"]
    resp_match = rule_output["responsibilities_domain_relevance"]

    for item in skills_match["missing_skills"][:3]:
        gaps.append(f"Missing important skill: {item}.")

    for item in must_have_score["missing"][:2]:
        gaps.append(f"Required phrase or capability not clearly evidenced: {item}.")
    if exp_match["years_match_percent"] < 100 and exp_match["required_years_experience"]:
        gaps.append(
            f"Relevant experience is below the stated requirement of "
            f"{exp_match['required_years_experience']}."
        )
    if exp_match["seniority_match"] in {"Slightly below", "Below required"}:
        gaps.append(
            f"Seniority appears {exp_match['seniority_match'].lower()} "
            f"compared with the target level."
        )
    for item in edu_match["missing_requirements"][:2]:
        gaps.append(f"Education requirement not clearly matched: {item}.")
    for item in resp_match["missing_key_responsibilities"][:2]:
        gaps.append(f"Missing clear evidence for responsibility: {item}.")
    return gaps[:5]


def build_final_recommendation(score: float, strengths: Sequence[str], gaps: Sequence[str]) -> str:
    fit = fit_label_from_score(score)
    if fit == "Strong":
        text = "Candidate is a strong fit for the role and should move forward in the pipeline."
    elif fit == "Good":
        text = "Candidate is a good fit overall, with a few manageable gaps worth validating in interview."
    elif fit == "Moderate":
        text = "Candidate has partial alignment and may fit if the missing requirements are not strict blockers."
    else:
        text = "Candidate is currently a weak fit because several core requirements are missing or not clearly evidenced."

    if strengths:
        text += f" Main strength: {strengths[0]}"
    if gaps:
        text += f" Biggest gap: {gaps[0]}"
    return text


# Grammar check
_lt_tool: Any = None
_lt_available: Optional[bool] = None


def _get_lt_tool() -> Any:
    global _lt_tool, _lt_available
    if _lt_available is False:
        return None
    if _lt_tool is not None:
        return _lt_tool
    try:
        import language_tool_python  # type: ignore
        _lt_tool = language_tool_python.LanguageTool("en-US")
        _lt_available = True
        return _lt_tool
    except Exception:
        _lt_available = False
        return None


_LT_IGNORE_RULES = {
    # Suppress rules that produce too many false positives on CVs
    "WHITESPACE_RULE",
    "EN_QUOTES",
    "COMMA_PARENTHESIS_WHITESPACE",
    "UPPERCASE_SENTENCE_START",  # handled heuristically
}

_WEAK_OPENERS = re.compile(
    r"^\s*(responsible for|duties include|worked on|helped with|assisted in|tasked with)\b",
    re.IGNORECASE,
)
_REPEATED_WORD = re.compile(r"\b(\w+)\s+\1\b", re.IGNORECASE)
_DOUBLE_PUNCT = re.compile(r"[.!?,;]{2,}")
_MISSING_SPACE_AFTER_PUNCT = re.compile(r"[!?,;](?=[A-Za-z])|(?<![A-Z])\.(?=[a-z])")
_SPACE_BEFORE_PUNCT = re.compile(r"\s+[,;:]")
_ARTICLE_AGREEMENT = re.compile(r"\b(a)\s+[aeiou]\w+|\b(an)\s+[^aeiouAEIOU\W]\w*", re.IGNORECASE)
_SENTENCE_SPLIT = re.compile(r"(?<=[.!?])\s+")
_FILLER_WORDS = re.compile(
    r"\b(very|really|basically|literally|actually|just|quite|rather|somewhat)\b",
    re.IGNORECASE,
)


def _collect_text_fields(resume: Dict[str, Any]) -> Dict[str, str]:
    texts: Dict[str, str] = {}
    if resume.get("summary"):
        texts["summary"] = resume["summary"]
    for i, exp in enumerate(resume.get("experience") or []):
        if exp.get("description"):
            label = f"experience[{i}] ({exp.get('title', '')} at {exp.get('company_name', '')})"
            texts[label] = exp["description"]
    for i, proj in enumerate(resume.get("projects") or []):
        if proj.get("description"):
            label = f"project[{i}] ({proj.get('project_name', '')})"
            texts[label] = proj["description"]
    return texts


def _check_text(label: str, text: str) -> List[str]:
    issues: List[str] = []

    # LanguageTool (real English grammar)
    lt = _get_lt_tool()
    if lt is not None:
        try:
            matches = lt.check(text)
            for m in matches:
                if m.rule_id in _LT_IGNORE_RULES:
                    continue
                suggestion = f" Suggestion: '{m.replacements[0]}'" if m.replacements else ""
                context = text[max(0, m.offset - 15): m.offset + m.error_length + 15].strip()
                issues.append(
                    f'[{label}] {m.message} (rule: {m.rule_id}) near: "...{context}...".{suggestion}'
                )
        except Exception as e:
            print(f"LanguageTool warning on {label}: {e}")
            pass

    # Heuristic checks (mechanical, always run)
    # Repeated words
    for m in _REPEATED_WORD.finditer(text):
        issues.append(f'[{label}] Repeated word: "{m.group(0)}".')

    # Double punctuation
    for m in _DOUBLE_PUNCT.finditer(text):
        issues.append(f'[{label}] Double punctuation: "{m.group(0)}".')

    # Space before punctuation (e.g. "Core , Entity")
    for m in _SPACE_BEFORE_PUNCT.finditer(text):
        issues.append(f'[{label}] Unwanted space before punctuation: "...{text[max(0,m.start()-10):m.end()+5]}...".')

    # Missing space after punctuation
    for m in _MISSING_SPACE_AFTER_PUNCT.finditer(text):
        issues.append(f'[{label}] Missing space after punctuation near: "...{text[max(0,m.start()-5):m.end()+5]}...".')

    # Article agreement (a/an misuse)
    for m in _ARTICLE_AGREEMENT.finditer(text):
        issues.append(f'[{label}] Possible article agreement error (a/an): "{m.group(0)}".')

    # Sentence-level checks
    sentences = _SENTENCE_SPLIT.split(text.strip())
    for sent in sentences:
        sent = sent.strip()
        if not sent:
            continue
        # Capitalization
        if sent[0].islower():
            issues.append(f'[{label}] Sentence starts with lowercase: "{sent[:60]}...".')
        # Weak openers
        if _WEAK_OPENERS.match(sent):
            issues.append(f'[{label}] Weak opener (use action verbs): "{sent[:60]}...".')
        # Filler words
        fillers = _FILLER_WORDS.findall(sent)
        if fillers:
            issues.append(f'[{label}] Filler word(s) found ({", ".join(set(w.lower() for w in fillers))}): "{sent[:60]}...".')

    # No ending punctuation on last sentence
    stripped = text.strip()
    if stripped and stripped[-1] not in ".!?":
        issues.append(f'[{label}] Text does not end with punctuation.')

    return issues


def _lt_correct(text: str) -> str:
    lt = _get_lt_tool()
    if lt is None:
        return text
    try:
        import language_tool_python  # type: ignore
        return language_tool_python.utils.correct(text, lt.check(text))
    except Exception:
        return text


def compute_grammar_check(resume: Dict[str, Any]) -> Dict[str, Any]:
    texts = _collect_text_fields(resume)
    all_issues: List[str] = []

    for label, text in texts.items():
        all_issues.extend(_check_text(label, text))

    # Score: start at 100, deduct 5 per issue, floor at 0
    score = max(0, 100 - len(all_issues) * 5)

    # Corrected texts: LT correction first, then mechanical regex fixes
    corrected: Dict[str, str] = {}
    for label, text in texts.items():
        # Apply LanguageTool corrections (real grammar)
        fixed = _lt_correct(text)
        # Apply mechanical regex fixes on top
        fixed = _DOUBLE_PUNCT.sub(lambda m: m.group(0)[0], fixed)
        fixed = _SPACE_BEFORE_PUNCT.sub(lambda m: m.group(0).lstrip(), fixed)
        fixed = _MISSING_SPACE_AFTER_PUNCT.sub(lambda m: m.group(0) + " ", fixed)
        fixed = _REPEATED_WORD.sub(lambda m: m.group(1), fixed)
        if fixed != text:
            corrected[label] = fixed

    return {
        "score": score,
        "issues": all_issues,
        "corrected_texts": corrected,
    }


# LLM grammar system prompt
GRAMMAR_CHECK_SYSTEM_PROMPT = """You are a professional resume editor.
You will receive resume text fields and a list of heuristic grammar issues.
Return ONLY one valid JSON object. Do not return markdown or explanations.

Return this exact JSON schema:
{
  "score": 0,
  "issues": [],
  "corrected_texts": {}
}

Rules:
- "score" is an integer 0-100 reflecting overall grammar/style quality.
- "issues" is a list of strings describing grammar, spelling, punctuation, or style problems found. Each issue must include the field label in brackets, e.g. "[summary] Missing comma after introductory clause."
- "corrected_texts" is a dict mapping field label to the fully corrected text. Only include fields that had issues.
"""


# LLM refinement (Qwen)
ATS_EXPLANATION_SYSTEM_PROMPT = """You are an ATS analyst.
Return ONLY one valid JSON object.
Do not return markdown.
Do not return explanations.
Do not change numeric scores provided by the rule engine.

Return this exact JSON schema:
{
  "top_strengths": [],
  "critical_missing_requirements": [],
  "final_recommendation": ""
}
"""

# LLM Smart Reviewer system prompt
SMART_REVIEWER_SYSTEM_PROMPT = """You are an expert technical recruiter and ATS auditor.
Your task is to review items that a rule-based system marked as 'missing' from a candidate's resume.
Evaluate if the candidate possesses these missing items SEMANTICALLY based on the CONTEXT and MEANING of their resume text.
You must strictly require evidence. If the resume implies the skill/responsibility clearly, mark it as matched.

Return ONLY one valid JSON object matching this exact schema:
{
  "recovered_skills": [
    {"item": "skill name", "is_matched": true, "evidence_from_resume": "quote or explanation"}
  ],
  "recovered_responsibilities": [
    {"item": "responsibility text", "is_matched": true, "evidence_from_resume": "..."}
  ],
  "recovered_must_haves": [
    {"item": "must have phrase", "is_matched": true, "evidence_from_resume": "..."}
  ]
}
"""

def parse_json_safe(text: str) -> Dict[str, Any]:
    cleaned = re.sub(r"```json|```", "", _clean_str(text)).strip()
    start = cleaned.find("{")
    end = cleaned.rfind("}")
    if start == -1 or end == -1:
        raise ValueError("No JSON object found in model output.")
    candidate = cleaned[start : end + 1]
    candidate = re.sub(r",\s*}", "}", candidate)
    candidate = re.sub(r",\s*]", "]", candidate)
    try:
        return json5.loads(candidate)
    except Exception:
        return json.loads(candidate)


def load_qwen_model(
    model_name: str = "unsloth/Qwen2.5-7B-Instruct-bnb-4bit",
    max_seq_length: int = 4096,
    load_in_4bit: bool = True,
):
    from unsloth import FastLanguageModel 
    import transformers 

    transformers.logging.set_verbosity_error()
    model, tokenizer = FastLanguageModel.from_pretrained(
        model_name=model_name,
        max_seq_length=max_seq_length,
        dtype=None,
        load_in_4bit=load_in_4bit,
    )
    FastLanguageModel.for_inference(model)
    return model, tokenizer


def call_qwen_json(
    system_prompt: str,
    user_prompt: str,
    model: Any,
    tokenizer: Any,
    max_new_tokens: int = 700,
) -> Dict[str, Any]:
    import torch  
    from unsloth import FastLanguageModel  

    FastLanguageModel.for_inference(model)
    messages = [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": user_prompt},
    ]
    prompt_text = tokenizer.apply_chat_template(
        messages,
        tokenize=False,
        add_generation_prompt=True,
    )
    inputs = tokenizer(prompt_text, return_tensors="pt", add_special_tokens=False)
    device = next(model.parameters()).device
    inputs = {key: value.to(device) for key, value in inputs.items()}

    with torch.no_grad():
        output_ids = model.generate(
            **inputs,
            max_new_tokens=max_new_tokens,
            temperature=0.0,
            repetition_penalty=1.03,
            num_beams=1,
            do_sample=False,
            eos_token_id=tokenizer.eos_token_id,
            pad_token_id=tokenizer.eos_token_id,
            use_cache=True,
        )

    generated = output_ids[0][inputs["input_ids"].shape[-1] :]
    decoded = tokenizer.decode(generated, skip_special_tokens=True).strip()
    return parse_json_safe(decoded)


def llm_refine_recommendation(
    resume: Dict[str, Any],
    job_description: Dict[str, Any],
    base_output: Dict[str, Any],
    model: Any,
    tokenizer: Any,
) -> Dict[str, Any]:
    prompt = (
        "Resume JSON:\n"
        f"{json.dumps(resume, indent=2, ensure_ascii=False)}\n\n"
        "Job Description JSON:\n"
        f"{json.dumps(job_description, indent=2, ensure_ascii=False)}\n\n"
        "Rule-based ATS Result JSON:\n"
        f"{json.dumps(base_output, indent=2, ensure_ascii=False)}\n"
    )
    llm_json = call_qwen_json(
        ATS_EXPLANATION_SYSTEM_PROMPT,
        prompt,
        model=model,
        tokenizer=tokenizer,
    )
    return {
        "top_strengths": _unique_strings(llm_json.get("top_strengths") or []),
        "critical_missing_requirements": _unique_strings(
            llm_json.get("critical_missing_requirements") or []
        ),
        "final_recommendation": _clean_str(llm_json.get("final_recommendation")),
    }


def llm_refine_grammar(
    resume: Dict[str, Any],
    heuristic_grammar: Dict[str, Any],
    model: Any,
    tokenizer: Any,
) -> Dict[str, Any]:
    texts = _collect_text_fields(resume)
    prompt = (
        "Resume text fields:\n"
        f"{json.dumps(texts, indent=2, ensure_ascii=False)}\n\n"
        "Heuristic issues found:\n"
        f"{json.dumps(heuristic_grammar['issues'], indent=2, ensure_ascii=False)}\n"
    )
    llm_json = call_qwen_json(
        GRAMMAR_CHECK_SYSTEM_PROMPT,
        prompt,
        model=model,
        tokenizer=tokenizer,
    )
    score = llm_json.get("score")
    issues = llm_json.get("issues") or []
    corrected = llm_json.get("corrected_texts") or {}

    # Always merge heuristic issues in — LLM may miss mechanical ones
    merged_issues = _unique_strings(heuristic_grammar["issues"] + issues)

    # Always recompute score from final issue count — never trust LLM score blindly
    final_score = max(0, 100 - len(merged_issues) * 5)

    # LLM corrections take priority over heuristics when both modify the same field.
    merged_corrected = {**heuristic_grammar["corrected_texts"], **corrected}

    return {
        "score": final_score,
        "issues": merged_issues,
        "corrected_texts": merged_corrected,
    }


def llm_smart_review(
    resume: Dict[str, Any],
    skills_tools: Dict[str, Any],
    responsibilities_domain: Dict[str, Any],
    must_have_score: Dict[str, Any],
    model: Any,
    tokenizer: Any,
) -> Dict[str, Any]:
    missing_skills = skills_tools.get("missing_skills", [])
    missing_resps = responsibilities_domain.get("missing_key_responsibilities", [])
    missing_must_haves = must_have_score.get("missing", [])
    if not missing_skills and not missing_resps and not missing_must_haves:
        return {}
    resume_text = build_resume_text_blob(resume)
    prompt = (
        "Candidate Resume Text:\n"
        f"\"\"\"{resume_text}\"\"\"\n\n"
        "Missing Skills to Review:\n"
        f"{json.dumps(missing_skills, ensure_ascii=False)}\n\n"
        "Missing Responsibilities to Review:\n"
        f"{json.dumps(missing_resps, ensure_ascii=False)}\n\n"
        "Missing Must-Haves to Review:\n"
        f"{json.dumps(missing_must_haves, ensure_ascii=False)}\n"
    )
    try:
        return call_qwen_json(
            SMART_REVIEWER_SYSTEM_PROMPT,
            prompt,
            model=model,
            tokenizer=tokenizer,
        )
    except Exception as e:
        print(f"Smart Review LLM failed: {e}")
        return {}


# Main entry point
def score_candidate(
    resume_json: Dict[str, Any],
    job_description_json: Dict[str, Any],
    use_llm: bool = False,
    model: Any = None,
    tokenizer: Any = None,
) -> Dict[str, Any]:
    resume = ensure_resume_schema(resume_json)
    job_description = ensure_job_description_schema(job_description_json)

    output = clone_ats_output_schema()
    skills_tools = compute_skills_tools_match(resume, job_description)
    experience_seniority = compute_experience_seniority(resume, job_description)
    education_match = compute_education_match(resume, job_description)
    responsibilities_domain = compute_responsibilities_domain_relevance(resume, job_description)
    must_have_score = compute_must_have_score(resume, job_description)
    title_alignment = compute_title_alignment(resume, job_description)

    if use_llm and model is not None and tokenizer is not None:
        review_data = llm_smart_review(resume, skills_tools, responsibilities_domain, must_have_score, model, tokenizer)

        for item in review_data.get("recovered_skills", []):
            if item.get("is_matched") and item.get("item") in skills_tools["missing_skills"]:
                skills_tools["missing_skills"].remove(item["item"])
                skills_tools["matched_skills"].append(item["item"])
        total_skills = len(skills_tools["matched_skills"]) + len(skills_tools["missing_skills"])
        if total_skills > 0:
            skills_tools["match_percent"] = int(round((len(skills_tools["matched_skills"]) / total_skills) * 100))

        for item in review_data.get("recovered_responsibilities", []):
            if item.get("is_matched") and item.get("item") in responsibilities_domain["missing_key_responsibilities"]:
                responsibilities_domain["missing_key_responsibilities"].remove(item["item"])
                responsibilities_domain["matched_responsibilities"].append(item["item"])
        total_resps = len(responsibilities_domain["matched_responsibilities"]) + len(responsibilities_domain["missing_key_responsibilities"])
        resp_percent = (len(responsibilities_domain["matched_responsibilities"]) / total_resps * 100.0) if total_resps > 0 else 100.0
        
        matched_domain = responsibilities_domain.get("matched_domain_keywords", [])
        missing_domain = responsibilities_domain.get("missing_domain_keywords", [])
        total_domain = len(matched_domain) + len(missing_domain)
        domain_percent = (len(matched_domain) / total_domain * 100.0) if total_domain > 0 else 100.0
        combined_resp_domain = min((resp_percent * 0.75) + (domain_percent * 0.25), 100.0)
        responsibilities_domain["match_percent"] = int(round(combined_resp_domain))
        responsibilities_domain["_score"] = round(combined_resp_domain, 2)

        for item in review_data.get("recovered_must_haves", []):
            if item.get("is_matched") and item.get("item") in must_have_score["missing"]:
                must_have_score["missing"].remove(item["item"])
                must_have_score["matched"].append(item["item"])
        total_mh = len(must_have_score["matched"]) + len(must_have_score["missing"])
        if total_mh > 0:
            must_have_score["score"] = round((len(must_have_score["matched"]) / total_mh * 100.0), 2)

    overall_score = (
        (skills_tools["match_percent"] * WEIGHTS["skills_tools"])
        + (experience_seniority["_score"] * WEIGHTS["experience_seniority"])
        + (education_match["_score"] * WEIGHTS["education"])
        + (responsibilities_domain["_score"] * WEIGHTS["responsibility_domain"])
        + (must_have_score["score"] * WEIGHTS["must_have"])
        + (title_alignment["score"] * WEIGHTS["title_alignment"])
    )
    overall_score = round(overall_score, 2)
    fit_label = fit_label_from_score(overall_score)

    output["overall_score_fit"] = {"score": int(round(overall_score)), "fit_label": fit_label}
    output["skills_tools_match"] = {
        "match_percent": skills_tools["match_percent"],
        "matched_skills": skills_tools["matched_skills"],
        "missing_skills": skills_tools["missing_skills"],
    }
    output["experience_seniority"] = {
        "candidate_years_experience": experience_seniority["candidate_years_experience"],
        "required_years_experience": experience_seniority["required_years_experience"],
        "years_match_percent": experience_seniority["years_match_percent"],
        "candidate_seniority": experience_seniority["candidate_seniority"],
        "required_seniority": experience_seniority["required_seniority"],
        "seniority_match": experience_seniority["seniority_match"],
    }
    output["education_match"] = {
        "match_percent": education_match["match_percent"],
        "relevant_degrees_certifications": education_match["relevant_degrees_certifications"],
        "missing_requirements": education_match["missing_requirements"],
    }
    output["responsibilities_domain_relevance"] = {
        "match_percent": responsibilities_domain["match_percent"],
        "matched_responsibilities": responsibilities_domain["matched_responsibilities"],
        "missing_key_responsibilities": responsibilities_domain["missing_key_responsibilities"],
        "matched_domain_keywords": responsibilities_domain["matched_domain_keywords"],
        "missing_domain_keywords": responsibilities_domain["missing_domain_keywords"],
    }

    heuristic_strengths = build_top_strengths(output, job_description)
    heuristic_gaps = build_missing_requirements(output, must_have_score)
    output["top_strengths"] = heuristic_strengths
    output["critical_missing_requirements"] = heuristic_gaps
    output["final_recommendation"] = build_final_recommendation(
        overall_score, heuristic_strengths, heuristic_gaps
    )

    grammar = compute_grammar_check(resume)
    output["grammar_check"] = grammar

    if use_llm:
        if model is None or tokenizer is None:
            raise ValueError("use_llm=True requires both model and tokenizer.")
        refined = llm_refine_recommendation(
            resume,
            job_description,
            output,
            model=model,
            tokenizer=tokenizer,
        )
        if refined["top_strengths"]:
            output["top_strengths"] = refined["top_strengths"][:5]
        if refined["critical_missing_requirements"]:
            output["critical_missing_requirements"] = refined["critical_missing_requirements"][:5]
        if refined["final_recommendation"]:
            output["final_recommendation"] = refined["final_recommendation"]

        refined_grammar = llm_refine_grammar(resume, grammar, model=model, tokenizer=tokenizer)
        output["grammar_check"] = refined_grammar

    return output


def pretty_json(value: Dict[str, Any]) -> str:
    return json.dumps(value, indent=2, ensure_ascii=False)
