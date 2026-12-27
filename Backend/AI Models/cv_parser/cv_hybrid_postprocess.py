import json
import re
from typing import Iterable, List, Sequence

try:
    import json5
except Exception:
    json5 = None

try:
    from json_repair import repair_json 
except Exception:
    repair_json = None

HEADER_HINTS = {
    "SUMMARY",
    "PROFILE",
    "OBJECTIVE",
    "EDUCATION",
    "SKILLS",
    "TECHNICAL SKILLS",
    "TECHNICAL EXPERTISE",
    "EXPERIENCE",
    "WORK EXPERIENCE",
    "PROFESSIONAL EXPERIENCE",
    "INTERNSHIP EXPERIENCE",
    "PROJECTS",
    "COURSES",
    "TRAINING",
    "TRAININGS",
    "CERTIFICATIONS",
    "LANGUAGES",
    "ACHIEVEMENTS",
    "CONTACT",
}

SKILL_SECTION_NAMES = ("SKILLS", "TECHNICAL SKILLS", "TECHNICAL EXPERTISE")

SKILL_CATEGORY_PREFIXES = (
    "Programming & Frameworks",
    "Programming Languages",
    "Languages",
    "Frontend",
    "Front End",
    "Backend",
    "Back End",
    "Databases",
    "Database",
    "Tools",
    "Technologies",
    "Frameworks",
    "Libraries",
    "Testing/DevOps",
    "Testing",
    "DevOps",
    "Core CS",
    "Core Concepts",
    "Networking",
    "Methodologies",
    "Platforms",
    "Cloud",
    "Soft Skills",
)

JOB_TITLE_RE = re.compile(
    r"\b("
    r"developer|engineer|analyst|scientist|designer|specialist|intern|student|"
    r"devops|security|qa|full[- ]stack|backend|front[- ]end|software|data|"
    r"administrator|support|architect|consultant|manager"
    r")\b",
    re.I,
)

BAD_HEADER_TITLE_RE = re.compile(
    r"linkedin|github|@|\+?20\d|\bemail\b|\bphone\b|egypt|cairo|giza|"
    r"alexandria|maadi|nasr city",
    re.I,
)

LINKEDIN_URL_RE = re.compile(r"(https?://(?:www\.)?linkedin\.com/[^\s|,;]+)", re.I)
GITHUB_URL_RE = re.compile(
    r"(https?://(?:www\.)?github\.com/[^\s,;|]+|"
    r"(?:www\.)?github\.com/[^\s,;|]+)",
    re.I,
)

_EMAIL_RE = re.compile(
    r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}(?:\.[A-Za-z]{2,})?\b",
    re.I,
)

def _clean_text(value) -> str:
    return re.sub(r"\s+", " ", str(value or "")).strip()


def _clean_line(value: str) -> str:
    text = str(value or "")
    text = re.sub(r"[\u2500-\u257f]+", " ", text)
    text = re.sub(r"[•·▪●]+", " ", text)
    return _clean_text(text)


def _normalise_em_dash(value: str) -> str:
    return re.sub(r"[\u2013\u2014]", "-", str(value or ""))


def _clean_field(value: str) -> str:
    return _normalise_em_dash(_clean_text(value))


def _normalise_location(loc: str) -> str:
    loc = _normalise_em_dash((loc or "").strip())
    loc = re.sub(r"\s+,", ",", loc)      
    loc = re.sub(r",(?!\s)", ", ", loc)       
    loc = re.sub(
        r"\s*[-–—]\s*(?:open to|available for|willing to|seeking|remote)\b.*$",
        "", loc, flags=re.I,
    )
    return loc.strip().rstrip(".")


def _normalise_header(value: str) -> str:
    value = re.sub(r"[^A-Za-z ]+", " ", _clean_line(value))
    return _clean_text(value).upper()


def _is_header_line(line: str) -> bool:
    header = _normalise_header(line)
    if not header:
        return False
    if header in HEADER_HINTS:
        return True
    return bool(re.fullmatch(r"[A-Z][A-Z ]{3,}", header)) and len(header.split()) <= 5


def _split_lines(text: str) -> List[str]:
    return [_clean_line(line) for line in str(text or "").splitlines()]


def _unique_strings(values: Iterable[str]) -> List[str]:
    seen: set = set()
    output: List[str] = []
    for value in values or []:
        cleaned = _clean_text(value)
        if not cleaned:
            continue
        key = cleaned.lower()
        if key in seen:
            continue
        seen.add(key)
        output.append(cleaned)
    return output


def extract_resume_text_from_user_prompt(user_content: str) -> str:
    user_content = str(user_content or "")
    for marker in ("\nCV:\n", "\nCV:\r\n", "CV:\n", "CV:\r\n"):
        if marker in user_content:
            return user_content.split(marker, 1)[1].strip()
    if user_content.startswith("CV:"):
        return user_content[3:].strip()
    return user_content.strip()


def extract_section_lines(resume_text: str, section_names: Sequence[str]) -> List[str]:
    wanted = {name.upper() for name in section_names}
    lines = [line for line in _split_lines(resume_text) if line]
    start = None
    for index, line in enumerate(lines):
        if _normalise_header(line) in wanted:
            start = index + 1
            break
    if start is None:
        return []

    output = []
    for line in lines[start:]:
        header = _normalise_header(line)
        if header in wanted:
            continue
        if _is_header_line(line):
            break
        output.append(line)
    return output

def _extract_emails_from_resume_text(resume_text: str) -> str:
    if not resume_text: 
        return ""
        
    matches = _EMAIL_RE.findall(resume_text)
    if not matches: 
        return ""
        
    seen = set()
    cleaned_emails = []
    
    for m in matches:
        cleaned = m.strip().lower()
        
        cleaned = re.sub(r"[.,;:\s]+$", "", cleaned)
        
        if cleaned and cleaned not in seen:
            seen.add(cleaned)
            cleaned_emails.append(cleaned)
            
    if not cleaned_emails:
        return ""

    return cleaned_emails[0]

_SKILL_NOISE_START_RE = re.compile(r"^[-|]\s+|^and\s+|^or\s+", re.I)

_PARTIAL_CATEGORY_RE = re.compile(
    r"^(?:programming|frontend|front[-\s]end|backend|back[-\s]end|"
    r"databases?|tools?|technologies|frameworks?|libraries|testing|"
    r"devops|cloud|networking|platforms?|methodologies|core\s+(?:cs|concepts)|"
    r"soft\s+skills|languages?)\s*[&/]?\s*$",
    re.I,
)

_SENTENCE_FRAG_RE = re.compile(
    r"\b(?:experience|responsible|including|completing|leveraging|ensuring|"
    r"working|providing|managing|handling)\b",
    re.I,
)


def _is_noise_skill(item: str) -> bool:
    if not item:
        return True
    if _SKILL_NOISE_START_RE.match(item):
        return True
    if _PARTIAL_CATEGORY_RE.match(item):
        return True
    if len(item) > 110:
        return True
    if item.endswith(".") and not re.search(r"(?:\.[A-Z]{1,4}|[A-Z]\.)$", item):
        return True
    if " | " in item:
        return True
    if _SENTENCE_FRAG_RE.search(item):
        return True
    return False


def _strip_item_artifact(item: str) -> str:
    return re.sub(r"^[-|•·▪●]\s*", "", item).strip()


def _split_combined_skill_items(values: Iterable[str]) -> List[str]:
    output = []
    for raw_item in values or []:
        item = _clean_text(raw_item)
        if not item:
            continue
        item = re.sub(r"^([A-Za-z/&+ .-]{2,40})\s*:\s*", "", item)
        if item.endswith(".") and not re.search(r"(?:\.[A-Z]{1,4}|[A-Z]\.)$", item):
            item = item[:-1].strip()
        parts = [_clean_text(p) for p in re.split(r",(?![^()]*\))", item) if _clean_text(p)]
        if len(parts) > 1:
            output.extend(parts)
        else:
            output.append(item)
    return _unique_strings(output)


def extract_technical_skills_from_resume_text(resume_text: str) -> List[str]:
    lines = extract_section_lines(resume_text, SKILL_SECTION_NAMES)
    if not lines:
        return []

    output = []
    for raw_line in lines:
        line = f" {_clean_line(raw_line)} "
        for category in SKILL_CATEGORY_PREFIXES:
            escaped = re.escape(category)
            line = re.sub(rf"\s({escaped})\s*:", rf"\n\1:", line, flags=re.I)

        for segment in [_clean_text(chunk) for chunk in line.split("\n") if _clean_text(chunk)]:
            if re.match(r"^soft skills\s*:", segment, flags=re.I):
                continue
            segment = re.sub(r"^([A-Za-z/&+ .-]{2,40})\s*:\s*", "", segment)
            for part in _split_combined_skill_items([segment]):
                cleaned = _strip_item_artifact(part)
                if cleaned and not _is_noise_skill(cleaned):
                    output.append(cleaned)

    return _unique_strings(output)

_SOFT_SKILL_CATEGORY_RE = re.compile(r"^[A-Za-z &/-]{3,40}:\s+\S", re.I)

def _filter_soft_skills(skills: List[str]) -> List[str]:
    result = []
    for item in skills or []:
        cleaned = _clean_text(item)
        if not cleaned:
            continue
        if len(cleaned) > 80:
            continue
        if _SOFT_SKILL_CATEGORY_RE.match(cleaned):
            continue
        result.append(cleaned)
    return result

def _clean_job_title(title: str) -> str:
    t = (title or "").strip()
    if not t:
        return ""
    if len(t) > 90:
        return ""   
    if re.search(r"\b\d+(?:st|nd|rd|th)?\s+year\b.*\bstudent\b", t, re.I):
        return ""
    if re.search(r"\b(?:aspiring|seeking)\b.*\bstudent\b", t, re.I):
        return ""
    if re.match(r"^[)\d]", t):
        return ""
    if ". " in t and len(t) > 50:
        return ""
    t = re.sub(
        r"\s+(?:specialized|experienced|focusing)\s+in\b.*$", "", t, flags=re.I
    ).strip()
    return t

def extract_header_job_title(resume_text: str) -> str:
    lines = [line for line in _split_lines(resume_text) if line][:8]
    for line in lines[1:5]:
        if BAD_HEADER_TITLE_RE.search(line):
            continue
        if len(line) < 4 or len(line) > 90:
            continue
        if JOB_TITLE_RE.search(line):
            return _clean_job_title(_clean_text(line))
    return ""

_NAME_LINE_RE = re.compile(r'^[A-Z][a-z]+(?: [A-Z][a-z]+){1,3}$')

def _find_name_in_body(resume_text: str) -> str:
    for line in _split_lines(resume_text):
        line = _clean_text(line)
        if _NAME_LINE_RE.match(line) and not BAD_HEADER_TITLE_RE.search(line):
            return line
    return ""

def _find_linkedin_from_resume_text(resume_text: str) -> str:
    match = LINKEDIN_URL_RE.search(resume_text or "")
    if match:
        return match.group(1).rstrip(".,;)")
    return ""

def _clean_linkedin(value: str, resume_text: str) -> str:
    found = _find_linkedin_from_resume_text(resume_text)
    if found:
        found = re.sub(r'^https?://(?:www\.)?', '', found).rstrip('.,;)')
        return found
    cleaned = _clean_text(value)
    cleaned = re.sub(r'^https?://(?:www\.)?', '', cleaned, flags=re.I)
    cleaned = re.sub(r'\blinkedln\b', 'linkedin', cleaned, flags=re.I)

    lowered = cleaned.lower()
    if not cleaned:
        return ""

    if lowered in {"linkedin", "linkedin.com", "www.linkedin.com"}:
        return ""

    if re.fullmatch(r'(?:www\.)?linkedin\.com/?', cleaned, re.I):
        return ""

    return cleaned

_PHONE_RE = re.compile(r"^\+?\d[\d\s\-()]{7,}$")
_GITHUB_REJECT_RE = re.compile(
    r"^(?:github|linkedin|tools?|skills?|frameworks?|languages?|contact|"
    r"profile|resume|cv)$",
    re.I,
)


def _find_github_from_resume_text(resume_text: str) -> str:
    header_text = "\n".join(_split_lines(resume_text or "")[:15])
    match = GITHUB_URL_RE.search(header_text)
    if match:
        url = match.group(1).rstrip(".,;)")
        path_after_host = re.sub(
            r"^(?:https?://)?(?:www\.)?github\.com/[^/\s]+", "", url, flags=re.I
        ).strip("/")
        if path_after_host:
            return ""
        return url
    return ""


_USERNAME_RE = re.compile(r'^[A-Za-z0-9][A-Za-z0-9_-]{2,38}$')

def _clean_github(value: str, resume_text: str) -> str:
    found = _find_github_from_resume_text(resume_text)
    if found:
        found = re.sub(r'^https?://(?:www\.)?', '', found).rstrip('.,;)')
        return found

    cleaned = _clean_text(value)
    cleaned = re.sub(r'^https?://(?:www\.)?', '', cleaned, flags=re.I)
    if not cleaned:
        return ""
    
    if _GITHUB_REJECT_RE.match(cleaned):
        return ""
        
    if _PHONE_RE.match(cleaned):
        return ""

    if _USERNAME_RE.match(cleaned):
        return cleaned

    path_after_host = re.sub(
        r"^(?:https?://)?(?:www\.)?github\.com/[^/\s]+", "", cleaned, flags=re.I
    ).strip("/")
    if re.search(r"github\.com/", cleaned, re.I) and path_after_host:
        return ""

    return cleaned


def _normalise_projects(projects) -> List[dict]:
    normalised = []
    for project in projects or []:
        item = dict(project or {})

        name = _clean_field(item.get("project_name", ""))
        name = re.sub(r"\s*[-\u2013\u2014]\s*Thesis\b.*$", "", name, flags=re.I).strip()

        tools_raw = item.get("tools") or []
        tools = _unique_strings(
            re.sub(r"\.$", "", str(t)).strip()
            for t in _split_combined_skill_items(tools_raw)
            if t
        )

        item["project_name"] = name

        link = _clean_text(item.get("link", ""))
        if link.lower() == "github":
            link = ""

        duration = _clean_field(item.get("duration", "") or "")
        duration = re.sub(r'\s*-\s*', '-', duration)

        item["tools"] = tools
        item["link"] = link
        item["duration"] = duration
        normalised.append(item)
    return normalised

def _normalise_experience(experience) -> List[dict]:
    normalised = []
    for exp in experience or []:
        item = dict(exp or {})
        if item.get("duration"):
            item["duration"] = _clean_field(item["duration"])
        if item.get("company_name"):
            item["company_name"] = _clean_field(item["company_name"])
        normalised.append(item)
    return normalised

_SHORT_DEGREE_RE = re.compile(
    r"^(B\.?Sc\.?|M\.?Sc\.?|B\.?S\.?|M\.?S\.?|B\.?A\.?|M\.?A\.?|"
    r"Ph\.?D\.?|B\.?E\.?|M\.?E\.?|B\.?Tech\.?|M\.?Tech\.?)$",
    re.I,
)

_DEGREE_PREFIX_RE = re.compile(
    r"^(B\.?Sc\.?|M\.?Sc\.?|B\.?S\.?|M\.?S\.?|B\.?A\.?|M\.?A\.?|"
    r"Ph\.?D\.?|B\.?E\.?|M\.?E\.?|B\.?Tech\.?|M\.?Tech\.?|"
    r"bachelor'?s?(?:\s+degree)?|master'?s?(?:\s+degree)?|bsc|msc)\s+in\s+(.+)$",
    re.I,
)

_FACULTY_NAME_RE = re.compile(
    r"^(?:faculty|department|dept|school|college)\b",
    re.I,
)

def _normalise_dateish_grad(value: str) -> str:
    text = _clean_field(value)
    text = re.sub(r'\s*-\s*', '-', text) 
    return text

def _normalise_education(education) -> List[dict]:
    normalised = []
    for edu in education or []:
        item = dict(edu or {})

        degree = _clean_field(item.get("degree", "") or "")
        spec = _clean_field(item.get("specialization", "") or "")
        grad = _normalise_dateish_grad(item.get("graduation_date", "") or "")
        uni  = _clean_field(item.get("university_name", "") or "")

        if _SHORT_DEGREE_RE.match(degree) and spec and not spec.lower().startswith("major"):
            degree = f"{degree} in {spec}"
            spec = ""

        if _FACULTY_NAME_RE.match(degree) and not spec:
            spec = degree
            degree = ""

        item["degree"] = degree
        item["specialization"] = spec
        item["graduation_date"] = grad
        gpa_raw = _clean_field(item.get("GPA", "") or "")
        m = re.search(r'(\d+\.\d+)', gpa_raw)
        item["GPA"] = m.group(1) if m else gpa_raw
        item["university_name"] = uni
        normalised.append(item)

    normalised.sort(key=lambda e: (
        0 if re.search(r'\buniversity\b|\bcollege\b|\binstitute\b|\bacademy\b', 
                    e.get('university_name',''), re.I) else 1
    ))
    return normalised

_TRAINING_DATE_TITLE_RE = re.compile(
    r"^\d{1,2}/\d{4}(?:\s*[-\u2013\u2014]\s*(?:\d{1,2}/\d{4}|present))?$"
    r"|^\d{4}$",
    re.I,
)

_TRAINING_DATE_DESC_RE = re.compile(
    r"^\d{1,2}/\d{4}|^\d{4}\s*[-\u2013\u2014]\s*\d{4}",
    re.I,
)


def _normalise_trainings(trainings) -> List[dict]:
    normalised = []
    for tr in trainings or []:
        item = dict(tr or {})
        title = _clean_field(item.get("title", "") or "")
        inst  = _clean_field(item.get("institution", "") or "")
        desc  = _clean_field(item.get("description", "") or "")

        if _TRAINING_DATE_TITLE_RE.match(title.strip()):
            title, inst = inst, title
            if _TRAINING_DATE_TITLE_RE.match(inst.strip()):
                inst = ""

        inst  = re.sub(r"\.$", "", inst).strip()
        title = re.sub(r"\.$", "", title).strip()

        if not inst and desc and len(desc) <= 25 and " " not in desc[:15]:
            inst, desc = desc, ""

        if desc and _TRAINING_DATE_DESC_RE.match(desc.strip()):
            desc = ""

        item["title"] = title
        item["institution"] = inst
        item["description"] = desc
        normalised.append(item)
    return normalised

_TRAINING_KEYWORDS_RE = re.compile(
    r"\b(?:training|bootcamp|boot\s*camp|workshop|participant|intensive\s+program)\b",
    re.I,
)
_KNOWN_TRAINING_ORGS_RE = re.compile(
    r"\b(?:ITI|NTI|DEPI|Sprints|Udemy|Coursera|Academy|Institute)\b",
    re.I,
)

def _reclassify_training_from_experience(
    experience: List[dict],
    trainings: List[dict],
    target_exp_count: int = 2,
) -> tuple:

    if trainings:
        return experience, trainings
    if len(experience) <= target_exp_count:
        return experience, trainings

    remaining, recovered = [], []
    for exp in experience:
        title   = exp.get("title", "")
        company = exp.get("company_name", "")
        is_training = _TRAINING_KEYWORDS_RE.search(title) and (
            not company or _KNOWN_TRAINING_ORGS_RE.search(company)
        )
        if is_training:
            recovered.append({
                "institution": company,
                "title":       title,
                "description": exp.get("description", ""),
            })
        else:
            remaining.append(exp)

    if recovered:
        return remaining, recovered
    return experience, trainings

def _simplify_graduation_date(date_str: str, status: str) -> str:
    m = re.match(r"^\d{4}-(\d{4})$", (date_str or "").strip())
    if m and "expected" in (status or "").lower():
        return m.group(1)
    return date_str

def _clean_name(name: str) -> str:
    name = _clean_text(name)
    name = re.sub(
        r'\s+(?:software|engineer|developer|analyst|designer|intern|'
        r'oftware|ngineer|eveloper)\b.*$', '', name, flags=re.I
    ).strip()
    return name

def _derive_grad_status(date_str: str) -> str:
    from datetime import date as _d
    today = _d.today()
    text = re.sub(r'[\u2013\u2014]', '-', (date_str or "").strip())
    m = re.fullmatch(r'(\d{4})', text)
    if m:
        y = int(m.group(1))
        return "Expected" if y > today.year else "Graduated"
    m = re.match(r'\d{4}-(\d{4})', text)
    if m:
        y = int(m.group(1))
        return "Expected" if y > today.year else "Graduated"
    m = re.match(r'(\d{1,2})/(\d{4})', text)
    if m:
        mo, y = int(m.group(1)), int(m.group(2))
        if y > today.year: return "Expected"
        if y < today.year: return "Graduated"
        return "Expected" if mo > today.month else "Graduated"
    return ""

def augment_resume_prediction(parsed: dict, resume_text: str) -> dict:
    parsed = dict(parsed or {})
    resume_text = extract_resume_text_from_user_prompt(resume_text)

    # location
    if parsed.get("location"):
        parsed["location"] = _normalise_location(parsed["location"])

    # email
    extracted_email = _extract_emails_from_resume_text(resume_text)
    if extracted_email:
        parsed["email"] = extracted_email
        
    # name
    if parsed.get("name"):
        parsed["name"] = _clean_name(parsed["name"])

    if not parsed.get("name"):
        parsed["name"] = _find_name_in_body(resume_text)

    # job title
    extracted_title = extract_header_job_title(resume_text)
    if extracted_title:
        parsed["job_title"] = extracted_title
    elif parsed.get("job_title"):
        parsed["job_title"] = _clean_job_title(parsed["job_title"])

    # technical skills
    extracted_skills = extract_technical_skills_from_resume_text(resume_text)
    model_skills = _split_combined_skill_items(parsed.get("technical_skills") or [])
    merged_skills = _unique_strings(
        [s for s in model_skills if not _is_noise_skill(s)] + extracted_skills
    )
    if merged_skills:
        parsed["technical_skills"] = merged_skills

    # soft skills: remove noise items
    if parsed.get("soft_skills"):
        parsed["soft_skills"] = _filter_soft_skills(parsed["soft_skills"])

    # linkedin
    parsed["linkedin"] = _clean_linkedin(parsed.get("linkedin", ""), resume_text)

    # github
    parsed["github"] = _clean_github(parsed.get("github", ""), resume_text)

    # projects
    parsed["projects"] = _normalise_projects(parsed.get("projects") or [])

    # experience
    parsed["experience"] = _normalise_experience(parsed.get("experience") or [])

    # training reclassification
    parsed["experience"], parsed["trainings_courses"] = _reclassify_training_from_experience(
        parsed.get("experience") or [],
        parsed.get("trainings_courses") or [],
    )

    # education
    parsed["education"] = _normalise_education(parsed.get("education") or [])

    from datetime import date as _date_cls
    _TODAY = _date_cls.today()

    for edu in parsed.get("education") or []:
        edu["graduation_date"] = _simplify_graduation_date(
            edu.get("graduation_date", ""),
            edu.get("graduation_status", ""),
        )
        derived = _derive_grad_status(edu["graduation_date"])
        if derived:
            edu["graduation_status"] = derived

    # trainings
    parsed["trainings_courses"] = _normalise_trainings(
        parsed.get("trainings_courses") or []
    )

    return parsed

def _extract_balanced_json_object(text: str) -> str:
    start = text.find("{")
    if start == -1:
        raise ValueError("No JSON object found in model output")

    depth = 0
    in_string = False
    escape = False
    end = None

    for index, char in enumerate(text[start:], start):
        if in_string:
            if escape:
                escape = False
            elif char == "\\":
                escape = True
            elif char == '"':
                in_string = False
            continue

        if char == '"':
            in_string = True
        elif char == "{":
            depth += 1
        elif char == "}":
            depth -= 1
            if depth == 0:
                end = index + 1
                break

    return text[start:end] if end else text[start:]


def _escape_control_chars_inside_strings(text: str) -> str:
    output = []
    in_string = False
    escape = False

    for char in text:
        if in_string:
            if escape:
                output.append(char)
                escape = False
                continue
            if char == "\\":
                output.append(char)
                escape = True
                continue
            if char == '"':
                output.append(char)
                in_string = False
                continue
            if char in {"\n", "\r", "\t"}:
                output.append(" ")
                continue
            output.append(char)
            continue

        output.append(char)
        if char == '"':
            in_string = True

    return "".join(output)


_MISSING_COMMA_RE = re.compile(
    r'(?P<token>"(?:[^"\\]|\\.)*"|\]|\}|\b\d+(?:\.\d+)?\b|\btrue\b|\bfalse\b|\bnull\b)\s*'
    r'(?P<next>"[A-Za-z_][A-Za-z0-9_]*"\s*:)',
    flags=re.I,
)


def _light_json_repairs(text: str) -> str:
    repaired = _escape_control_chars_inside_strings(text)
    repaired = re.sub(r",\s*([}\]])", r"\1", repaired)
    repaired = _MISSING_COMMA_RE.sub(r"\g<token>, \g<next>", repaired)
    return repaired


def parse_json_safe(text: str) -> dict:
    cleaned = re.sub(r"```json|```", "", str(text or "")).strip()
    cleaned = _extract_balanced_json_object(cleaned)
    cleaned = _light_json_repairs(cleaned)

    for loader in (
        lambda value: json.loads(value),
        (lambda value: json5.loads(value)) if json5 is not None else None,
    ):
        if loader is None:
            continue
        try:
            return loader(cleaned)
        except Exception:
            pass

    if repair_json is not None:
        repaired = repair_json(cleaned)
        return json.loads(repaired)

    raise ValueError("Unable to parse model output as JSON")
