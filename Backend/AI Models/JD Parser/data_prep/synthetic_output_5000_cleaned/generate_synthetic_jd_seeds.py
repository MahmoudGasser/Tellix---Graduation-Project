import argparse
import json
import random
from copy import deepcopy
from pathlib import Path


ROLE_SPECS = [
    {
        "job_title": "Backend Engineer",
        "seniority_options": ["Junior", "Senior", ""],
        "required_skills": ["Problem-solving", "API design"],
        "preferred_skills": ["Mentoring"],
        "required_tools_tech": ["Python", "FastAPI", "PostgreSQL", "Docker"],
        "preferred_tools_tech": ["AWS", "Kubernetes", "Redis"],
        "responsibilities": [
            "Design APIs",
            "Maintain backend services",
            "Optimize database queries",
            "Collaborate with product teams",
        ],
        "domain_keywords": ["Fintech", "B2B SaaS"],
        "education_requirements": ["Bachelor's degree in Computer Science or related field"],
        "years_experience_required": ["2+ years", "4+ years", "5+ years"],
        "employment_type": ["Full-time", "Contract"],
        "location_type": ["Hybrid", "Remote", "On-site"],
        "must_have_phrases": ["scalable APIs", "backend development"],
    },
    {
        "job_title": "Frontend Developer",
        "seniority_options": ["Junior", "Mid", "Senior"],
        "required_skills": ["Attention to detail", "Responsive design"],
        "preferred_skills": ["Accessibility"],
        "required_tools_tech": ["HTML", "CSS", "JavaScript", "React"],
        "preferred_tools_tech": ["TypeScript", "Next.js", "Tailwind CSS"],
        "responsibilities": [
            "Build user interfaces",
            "Implement reusable components",
            "Fix layout issues",
            "Collaborate with designers",
        ],
        "domain_keywords": ["E-commerce", "SaaS"],
        "education_requirements": [],
        "years_experience_required": ["1+ years", "3+ years", ""],
        "employment_type": ["Full-time"],
        "location_type": ["Hybrid", "On-site", "Remote"],
        "must_have_phrases": ["responsive user interfaces", "component development"],
    },
    {
        "job_title": "Data Analyst",
        "seniority_options": ["", "Mid", "Senior"],
        "required_skills": ["Data analysis", "Dashboarding", "Presentation"],
        "preferred_skills": ["Business communication"],
        "required_tools_tech": ["SQL", "Tableau", "Excel"],
        "preferred_tools_tech": ["Python", "Power BI"],
        "responsibilities": [
            "Analyze trends",
            "Prepare reports",
            "Build dashboards",
            "Present insights to stakeholders",
        ],
        "domain_keywords": ["Retail", "Sales", "Operations"],
        "education_requirements": [],
        "years_experience_required": ["2-3 years", "3+ years", ""],
        "employment_type": ["Full-time", "Contract"],
        "location_type": ["Remote", "Hybrid", "On-site"],
        "must_have_phrases": ["dashboard experience", "data reporting"],
    },
    {
        "job_title": "DevOps Engineer",
        "seniority_options": ["", "Senior", "Lead"],
        "required_skills": ["Infrastructure automation", "Monitoring"],
        "preferred_skills": ["Incident management"],
        "required_tools_tech": ["AWS", "Terraform", "Docker", "CI/CD"],
        "preferred_tools_tech": ["Kubernetes", "Helm", "GitHub Actions"],
        "responsibilities": [
            "Automate deployments",
            "Monitor infrastructure",
            "Improve release processes",
            "Support platform reliability",
        ],
        "domain_keywords": ["B2B SaaS", "Cloud infrastructure"],
        "education_requirements": [],
        "years_experience_required": ["3+ years", "4+ years", "5+ years"],
        "employment_type": ["Full-time"],
        "location_type": ["Hybrid", "Remote"],
        "must_have_phrases": ["release processes", "platform reliability"],
    },
    {
        "job_title": "Product Manager",
        "seniority_options": ["", "Senior", "Lead"],
        "required_skills": ["Stakeholder management", "Market research", "Roadmap planning"],
        "preferred_skills": ["Prioritization"],
        "required_tools_tech": ["Jira"],
        "preferred_tools_tech": ["Confluence", "Mixpanel"],
        "responsibilities": [
            "Define product requirements",
            "Prioritize features",
            "Coordinate with engineering",
            "Track success metrics",
        ],
        "domain_keywords": ["Mobile payments", "SaaS", "E-commerce"],
        "education_requirements": ["MBA preferred"],
        "years_experience_required": ["3+ years", "5+ years", ""],
        "employment_type": ["Full-time"],
        "location_type": ["Remote", "Hybrid"],
        "must_have_phrases": ["product requirements", "roadmap ownership"],
    },
    {
        "job_title": "QA Engineer",
        "seniority_options": ["", "Senior"],
        "required_skills": ["Test case design", "API testing"],
        "preferred_skills": ["Defect triage"],
        "required_tools_tech": ["Selenium", "Postman"],
        "preferred_tools_tech": ["Cypress", "JMeter"],
        "responsibilities": [
            "Write test plans",
            "Execute regression tests",
            "Report defects",
            "Validate releases",
        ],
        "domain_keywords": ["Healthcare", "Web applications"],
        "education_requirements": [],
        "years_experience_required": ["3+ years", "5 years", ""],
        "employment_type": ["Full-time", "Contract"],
        "location_type": ["Hybrid", "On-site", "Remote"],
        "must_have_phrases": ["regression testing", "QA experience"],
    },
    {
        "job_title": "HR Specialist",
        "seniority_options": ["", "Mid"],
        "required_skills": ["Communication", "Employee relations", "Organization"],
        "preferred_skills": ["Policy communication"],
        "required_tools_tech": ["Microsoft Excel"],
        "preferred_tools_tech": ["HRIS", "Workday"],
        "responsibilities": [
            "Onboard employees",
            "Maintain personnel records",
            "Support talent operations",
            "Assist with policy communication",
        ],
        "domain_keywords": ["Talent operations", "Human resources"],
        "education_requirements": [],
        "years_experience_required": ["2+ years", ""],
        "employment_type": ["Full-time"],
        "location_type": ["On-site", "Hybrid"],
        "must_have_phrases": ["employee relations", "personnel records"],
    },
    {
        "job_title": "Security Analyst",
        "seniority_options": ["", "Senior"],
        "required_skills": ["Incident response", "Threat analysis"],
        "preferred_skills": ["Documentation"],
        "required_tools_tech": ["SIEM", "Splunk"],
        "preferred_tools_tech": ["Python", "EDR"],
        "responsibilities": [
            "Investigate alerts",
            "Document incidents",
            "Escalate critical threats",
            "Support security operations",
        ],
        "domain_keywords": ["Cybersecurity", "Security operations"],
        "education_requirements": [],
        "years_experience_required": ["3+ years", "4+ years", ""],
        "employment_type": ["Contract", "Full-time"],
        "location_type": ["Remote", "Hybrid"],
        "must_have_phrases": ["SIEM monitoring", "security operations"],
    },
    {
        "job_title": "Business Analyst",
        "seniority_options": ["", "Senior"],
        "required_skills": ["Requirements gathering", "Process mapping", "Presentation"],
        "preferred_skills": ["Workshop facilitation"],
        "required_tools_tech": [],
        "preferred_tools_tech": ["SAP", "Power BI"],
        "responsibilities": [
            "Document business requirements",
            "Facilitate workshops",
            "Support user acceptance testing",
            "Analyze process gaps",
        ],
        "domain_keywords": ["ERP", "Enterprise systems"],
        "education_requirements": [],
        "years_experience_required": ["2+ years", "4+ years", ""],
        "employment_type": ["Full-time"],
        "location_type": ["Hybrid", "On-site"],
        "must_have_phrases": ["business requirements", "user acceptance testing"],
    },
    {
        "job_title": "Machine Learning Engineer",
        "seniority_options": ["", "Senior"],
        "required_skills": ["Feature engineering", "Model evaluation"],
        "preferred_skills": ["Experimentation"],
        "required_tools_tech": ["Python", "PyTorch"],
        "preferred_tools_tech": ["Spark", "MLflow", "Airflow"],
        "responsibilities": [
            "Train models",
            "Deploy inference pipelines",
            "Monitor model performance",
            "Collaborate with data teams",
        ],
        "domain_keywords": ["Recommendation systems", "Media", "AI"],
        "education_requirements": ["Bachelor's degree in Computer Science, Data Science, or related field"],
        "years_experience_required": ["3+ years", "4-6 years", "5+ years"],
        "employment_type": ["Full-time"],
        "location_type": ["Remote", "Hybrid"],
        "must_have_phrases": ["inference pipelines", "recommendation models"],
    },
    {
        "job_title": "Financial Analyst",
        "seniority_options": ["", "Senior"],
        "required_skills": ["Financial modeling", "Budgeting"],
        "preferred_skills": ["Variance analysis"],
        "required_tools_tech": ["Advanced Excel"],
        "preferred_tools_tech": ["Power BI", "ERP systems"],
        "responsibilities": [
            "Forecast revenue",
            "Analyze variances",
            "Prepare monthly reports",
            "Support budgeting cycles",
        ],
        "domain_keywords": ["Retail", "Finance"],
        "education_requirements": ["Bachelor's degree in Finance, Accounting, or Economics"],
        "years_experience_required": ["2-3 years", "3+ years"],
        "employment_type": ["Full-time"],
        "location_type": ["On-site", "Hybrid"],
        "must_have_phrases": ["management reports", "budget planning"],
    },
    {
        "job_title": "Mobile Developer",
        "seniority_options": ["Senior", "Lead", ""],
        "required_skills": ["Mobile architecture", "Code review"],
        "preferred_skills": ["Mentoring"],
        "required_tools_tech": ["Kotlin", "Swift", "REST APIs"],
        "preferred_tools_tech": ["Firebase", "Flutter"],
        "responsibilities": [
            "Build mobile applications",
            "Review code",
            "Mentor engineers",
            "Improve application performance",
        ],
        "domain_keywords": ["Digital banking", "Mobile apps"],
        "education_requirements": [],
        "years_experience_required": ["4+ years", "6+ years", ""],
        "employment_type": ["Full-time"],
        "location_type": ["Hybrid", "Remote"],
        "must_have_phrases": ["Android and iOS", "mobile development"],
    },
    {
        "job_title": "Supply Chain Coordinator",
        "seniority_options": ["", "Mid"],
        "required_skills": ["Inventory tracking", "Vendor coordination", "ERP reporting"],
        "preferred_skills": ["Shipment planning"],
        "required_tools_tech": ["SAP"],
        "preferred_tools_tech": ["Oracle ERP"],
        "responsibilities": [
            "Monitor stock levels",
            "Coordinate shipments",
            "Update procurement records",
            "Support warehouse operations",
        ],
        "domain_keywords": ["Manufacturing", "Supply chain"],
        "education_requirements": [],
        "years_experience_required": ["2+ years", ""],
        "employment_type": ["Temporary", "Full-time"],
        "location_type": ["On-site"],
        "must_have_phrases": ["procurement records", "shipment coordination"],
    },
    {
        "job_title": "Customer Support Specialist",
        "seniority_options": ["", "Mid"],
        "required_skills": ["Written communication", "Issue triage", "Empathy"],
        "preferred_skills": ["Product knowledge"],
        "required_tools_tech": ["Zendesk"],
        "preferred_tools_tech": ["Intercom"],
        "responsibilities": [
            "Respond to tickets",
            "Escalate product bugs",
            "Maintain knowledge base articles",
            "Support customer issues",
        ],
        "domain_keywords": ["SaaS", "Helpdesk"],
        "education_requirements": [],
        "years_experience_required": ["1+ years", ""],
        "employment_type": ["Full-time"],
        "location_type": ["Remote", "Hybrid"],
        "must_have_phrases": ["customer support", "weekend shifts"],
    },
    {
        "job_title": "UI/UX Designer",
        "seniority_options": ["", "Senior"],
        "required_skills": ["Wireframing", "Prototyping", "User research"],
        "preferred_skills": ["Design systems"],
        "required_tools_tech": ["Figma"],
        "preferred_tools_tech": ["Adobe XD", "Maze"],
        "responsibilities": [
            "Create user flows",
            "Build design systems",
            "Conduct usability reviews",
            "Collaborate with developers",
        ],
        "domain_keywords": ["Travel booking", "Consumer apps"],
        "education_requirements": [],
        "years_experience_required": ["2+ years", "4+ years", ""],
        "employment_type": ["Full-time", "Contract"],
        "location_type": ["Hybrid", "Remote"],
        "must_have_phrases": ["user flows", "interaction design"],
    },
    {
        "job_title": "Account Manager",
        "seniority_options": ["Manager", "Senior", ""],
        "required_skills": ["Negotiation", "Client communication"],
        "preferred_skills": ["Upselling"],
        "required_tools_tech": [],
        "preferred_tools_tech": ["CRM systems"],
        "responsibilities": [
            "Manage client relationships",
            "Prepare performance reports",
            "Identify upsell opportunities",
            "Coordinate campaign updates",
        ],
        "domain_keywords": ["Advertising", "Client services"],
        "education_requirements": [],
        "years_experience_required": ["3+ years", ""],
        "employment_type": ["Full-time"],
        "location_type": ["On-site", "Hybrid"],
        "must_have_phrases": ["client relationships", "campaign reporting"],
    },
    {
        "job_title": "Project Coordinator",
        "seniority_options": ["Intern", "", "Junior"],
        "required_skills": ["Communication", "Organization"],
        "preferred_skills": ["Reporting"],
        "required_tools_tech": ["Excel"],
        "preferred_tools_tech": ["Power BI", "Asana"],
        "responsibilities": [
            "Support scheduling",
            "Support reporting",
            "Follow up with stakeholders",
            "Maintain project trackers",
        ],
        "domain_keywords": ["Healthcare operations", "Operations"],
        "education_requirements": [],
        "years_experience_required": ["", "1+ years"],
        "employment_type": ["Internship", "Full-time"],
        "location_type": ["On-site", "Hybrid"],
        "must_have_phrases": ["stakeholder follow-up", "project coordination"],
    },
    {
        "job_title": "Cloud Engineer",
        "seniority_options": ["", "Senior"],
        "required_skills": ["Troubleshooting", "Infrastructure design"],
        "preferred_skills": ["Cost optimization"],
        "required_tools_tech": ["Azure", "Terraform", "Docker"],
        "preferred_tools_tech": ["Kubernetes", "Prometheus"],
        "responsibilities": [
            "Provision cloud resources",
            "Support production environments",
            "Monitor platform health",
            "Improve deployment standards",
        ],
        "domain_keywords": ["Cloud infrastructure", "Enterprise platforms"],
        "education_requirements": [],
        "years_experience_required": ["3+ years", "5+ years", ""],
        "employment_type": ["Full-time", "Contract"],
        "location_type": ["Remote", "Hybrid"],
        "must_have_phrases": ["production environments", "cloud resources"],
    },
    {
        "job_title": "Data Engineer",
        "seniority_options": ["", "Senior"],
        "required_skills": ["ETL development", "Data modeling"],
        "preferred_skills": ["Pipeline orchestration"],
        "required_tools_tech": ["Python", "SQL", "Airflow"],
        "preferred_tools_tech": ["Spark", "dbt", "Snowflake"],
        "responsibilities": [
            "Build data pipelines",
            "Maintain ETL workflows",
            "Model warehouse tables",
            "Support analytics teams",
        ],
        "domain_keywords": ["Analytics", "Data platform"],
        "education_requirements": [],
        "years_experience_required": ["3+ years", "4+ years", ""],
        "employment_type": ["Full-time"],
        "location_type": ["Hybrid", "Remote"],
        "must_have_phrases": ["data pipelines", "warehouse modeling"],
    },
    {
        "job_title": "Sales Executive",
        "seniority_options": ["", "Senior"],
        "required_skills": ["Prospecting", "Negotiation", "Communication"],
        "preferred_skills": ["Lead qualification"],
        "required_tools_tech": ["CRM"],
        "preferred_tools_tech": ["HubSpot", "Salesforce"],
        "responsibilities": [
            "Generate leads",
            "Manage sales pipeline",
            "Present solutions to clients",
            "Close new business",
        ],
        "domain_keywords": ["B2B sales", "SaaS"],
        "education_requirements": [],
        "years_experience_required": ["2+ years", "3+ years", ""],
        "employment_type": ["Full-time"],
        "location_type": ["On-site", "Hybrid"],
        "must_have_phrases": ["sales pipeline", "new business"],
    },
]

INTRO_TEMPLATES = [
    "We are hiring a {role_phrase} for our {domain} team.",
    "Our team is looking for a {role_phrase} to support {domain} initiatives.",
    "Join us as a {role_phrase} working on {domain} products.",
    "We are seeking a {role_phrase} for a growing {domain} environment.",
    "An opening is available for a {role_phrase} supporting {domain} delivery.",
    "We are expanding the team and need a {role_phrase} focused on {domain}.",
]

REQUIRED_TEMPLATES = [
    "Required: {years_clause}{skills_clause}{tools_clause}.",
    "Candidates must have {years_clause}{skills_clause}{tools_clause}.",
    "The ideal candidate brings {years_clause}{skills_clause}{tools_clause}.",
    "Core requirements include {years_clause}{skills_clause}{tools_clause}.",
    "You should have {years_clause}{skills_clause}{tools_clause}.",
]

PREFERRED_TEMPLATES = [
    "Preferred: {preferred_skills_clause}{preferred_tools_clause}.",
    "{preferred_skills_clause}{preferred_tools_clause} are a plus.",
    "Nice to have: {preferred_skills_clause}{preferred_tools_clause}.",
    "Bonus points for {preferred_skills_clause}{preferred_tools_clause}.",
]

RESPONSIBILITY_TEMPLATES = [
    "Responsibilities include {responsibilities}.",
    "You will {responsibilities}.",
    "Core responsibilities include {responsibilities}.",
    "In this role, you will {responsibilities}.",
    "Day-to-day work includes {responsibilities}.",
]

EDUCATION_TEMPLATES = [
    "{education}.",
    "Education requirement: {education}.",
    "Academic background: {education}.",
]

CLOSE_TEMPLATES = [
    "This is a {employment} {location} role.",
    "{employment} {location} opportunity.",
    "{location} {employment} position.",
    "Work arrangement: {location}. Employment type: {employment}.",
    "Role type: {employment}. Location setup: {location}.",
]

SECTION_LABELS = [
    ("Overview", "Requirements", "Responsibilities"),
    ("Role", "Qualifications", "What You'll Do"),
    ("Position Summary", "Must-Haves", "Key Duties"),
]

DOMAIN_CONTEXT_TEMPLATES = [
    "The role supports projects across {domain}.",
    "You will work closely with teams delivering {domain} solutions.",
    "This position sits within our {domain} function.",
]


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Generate synthetic labeled JD examples.")
    parser.add_argument("--count", type=int, default=1000, help="Number of examples to generate.")
    parser.add_argument(
        "--output",
        default="Backend/AI Models/JD Parser/data_prep/synthetic_seed_labeled_examples_1000.jsonl",
        help="Output JSONL path.",
    )
    parser.add_argument("--seed", type=int, default=42, help="Random seed.")
    return parser.parse_args()


def choose_subset(rng: random.Random, items: list[str], min_items: int = 1) -> list[str]:
    if not items:
        return []
    upper = len(items)
    size = rng.randint(min_items, upper)
    return rng.sample(items, size)


def dedupe(items: list[str]) -> list[str]:
    seen = set()
    ordered = []
    for item in items:
        if item and item not in seen:
            seen.add(item)
            ordered.append(item)
    return ordered


def role_phrase(label: dict, rng: random.Random) -> str:
    if label["seniority"]:
        return f"{label['seniority']} {label['job_title']}"
    return label["job_title"]


def render_list(items: list[str], conjunction: str = "and") -> str:
    if not items:
        return ""
    if len(items) == 1:
        return items[0]
    if len(items) == 2:
        return f"{items[0]} {conjunction} {items[1]}"
    return f"{', '.join(items[:-1])}, {conjunction} {items[-1]}"


def responsibility_phrase(items: list[str], rng: random.Random) -> str:
    return render_list([item.lower() for item in items])


def lower_first(text: str) -> str:
    if not text:
        return text
    return text[0].lower() + text[1:]


def build_label(spec: dict, rng: random.Random) -> dict:
    label = {
        "job_title": spec["job_title"],
        "seniority": rng.choice(spec["seniority_options"]),
        "required_skills": dedupe(choose_subset(rng, spec["required_skills"], 1)),
        "preferred_skills": dedupe(choose_subset(rng, spec["preferred_skills"], 1) if spec["preferred_skills"] and rng.random() < 0.65 else []),
        "required_tools_tech": dedupe(choose_subset(rng, spec["required_tools_tech"], 1)),
        "preferred_tools_tech": dedupe(choose_subset(rng, spec["preferred_tools_tech"], 1) if spec["preferred_tools_tech"] and rng.random() < 0.7 else []),
        "responsibilities": dedupe(choose_subset(rng, spec["responsibilities"], 3 if len(spec["responsibilities"]) >= 3 else 1)),
        "domain_keywords": [rng.choice(spec["domain_keywords"])],
        "education_requirements": deepcopy(spec["education_requirements"]) if spec["education_requirements"] and rng.random() < 0.7 else [],
        "years_experience_required": rng.choice(spec["years_experience_required"]),
        "employment_type": rng.choice(spec["employment_type"]),
        "location_type": rng.choice(spec["location_type"]),
        "must_have_phrases": dedupe(choose_subset(rng, spec["must_have_phrases"], 1)),
    }
    return label


def build_required_phrase(label: dict, rng: random.Random) -> str:
    parts = []
    if label["years_experience_required"]:
        parts.append(f"{label['years_experience_required']} of relevant experience")
    if label["required_skills"]:
        skill_prefix = rng.choice(["strength in", "experience with", "knowledge of", "hands-on ability in"])
        parts.append(f"{skill_prefix} {render_list(label['required_skills'])}")
    if label["required_tools_tech"]:
        tool_prefix = rng.choice(["proficiency in", "hands-on experience with", "working knowledge of", "command of"])
        parts.append(f"{tool_prefix} {render_list(label['required_tools_tech'])}")
    return render_list(parts) if parts else "relevant experience"


def build_preferred_phrase(label: dict, rng: random.Random) -> str:
    parts = []
    if label["preferred_skills"]:
        parts.append(render_list(label["preferred_skills"]))
    if label["preferred_tools_tech"]:
        prefix = rng.choice(["experience with", "exposure to", "familiarity with"])
        parts.append(f"{prefix} {render_list(label['preferred_tools_tech'])}")
    return render_list(parts) if parts else ""


def build_must_have_sentence(label: dict, rng: random.Random) -> str:
    if not label["must_have_phrases"] or rng.random() >= 0.75:
        return ""
    templates = [
        "Must-have experience includes {phrases}.",
        "Strong preference will be given to candidates with {phrases}.",
        "The role also calls for {phrases}.",
    ]
    return rng.choice(templates).format(phrases=render_list(label["must_have_phrases"]))


def build_responsibility_sentence(label: dict, rng: random.Random) -> str:
    return rng.choice(RESPONSIBILITY_TEMPLATES).format(
        responsibilities=responsibility_phrase(label["responsibilities"], rng)
    )


def build_domain_context(label: dict, rng: random.Random) -> str:
    if rng.random() < 0.45:
        return rng.choice(DOMAIN_CONTEXT_TEMPLATES).format(domain=label["domain_keywords"][0].lower())
    return ""


def build_close_sentence(label: dict, rng: random.Random) -> str:
    return rng.choice(CLOSE_TEMPLATES).format(
        employment=label["employment_type"],
        location=label["location_type"],
    )


def generate_plain_description(label: dict, rng: random.Random) -> str:
    intro = rng.choice(INTRO_TEMPLATES).format(
        role_phrase=role_phrase(label, rng),
        domain=label["domain_keywords"][0].lower(),
    )

    required_sentence = rng.choice(REQUIRED_TEMPLATES).format(
        years_clause="",
        skills_clause=build_required_phrase(label, rng),
        tools_clause="",
    )

    preferred_sentence = ""
    preferred_body = build_preferred_phrase(label, rng)
    if preferred_body:
        preferred_sentence = rng.choice(PREFERRED_TEMPLATES).format(
            preferred_skills_clause=preferred_body,
            preferred_tools_clause="",
        )

    education_sentence = ""
    if label["education_requirements"]:
        education_sentence = rng.choice(EDUCATION_TEMPLATES).format(
            education=label["education_requirements"][0]
        )

    parts = [intro, build_domain_context(label, rng), required_sentence, preferred_sentence, build_responsibility_sentence(label, rng), education_sentence, build_must_have_sentence(label, rng), build_close_sentence(label, rng)]
    return " ".join(part for part in parts if part)


def generate_job_description(label: dict, rng: random.Random) -> str:
    if rng.random() < 0.7:
        return generate_plain_description(label, rng)

    overview_label, requirements_label, duties_label = rng.choice(SECTION_LABELS)
    intro = rng.choice(INTRO_TEMPLATES).format(
        role_phrase=role_phrase(label, rng),
        domain=label["domain_keywords"][0].lower(),
    )
    requirements_lines = [
        f"- {rng.choice(['Required', 'Must have', 'Needed'])}: {build_required_phrase(label, rng)}.",
    ]
    preferred_body = build_preferred_phrase(label, rng)
    if preferred_body:
        requirements_lines.append(f"- Preferred: {preferred_body}.")
    if label["education_requirements"]:
        requirements_lines.append(f"- Education: {label['education_requirements'][0]}.")

    duties_lines = [f"- {item}" for item in label["responsibilities"]]
    extra_line = build_must_have_sentence(label, rng)
    if extra_line:
        duties_lines.append(f"- {extra_line.rstrip('.')}")

    blocks = [
        f"{overview_label}: {intro}",
        build_domain_context(label, rng),
        f"{requirements_label}:\n" + "\n".join(requirements_lines),
        f"{duties_label}:\n" + "\n".join(duties_lines),
        build_close_sentence(label, rng),
    ]
    return "\n".join(block for block in blocks if block)


def generate_record(index: int, rng: random.Random) -> dict:
    spec = rng.choice(ROLE_SPECS)
    label = build_label(spec, rng)
    jd_text = generate_job_description(label, rng)
    return {
        "id": f"synthetic-jd-{index:04d}",
        "job_description": jd_text,
        "label": label,
    }


def main() -> None:
    args = parse_args()
    rng = random.Random(args.seed)
    output_path = Path(args.output)
    output_path.parent.mkdir(parents=True, exist_ok=True)

    records = [generate_record(i + 1, rng) for i in range(args.count)]

    with output_path.open("w", encoding="utf-8", newline="\n") as handle:
        for record in records:
            handle.write(json.dumps(record, ensure_ascii=True) + "\n")

    print(f"Generated {len(records)} records at {output_path}")


if __name__ == "__main__":
    main()
