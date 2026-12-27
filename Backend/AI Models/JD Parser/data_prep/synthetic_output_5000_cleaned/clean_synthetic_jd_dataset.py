import argparse
import json
import random
import re
from pathlib import Path

from build_jd_sft_dataset import split_records, to_messages_record, write_jsonl


SCHEMA_KEYS = [
    "job_title",
    "seniority",
    "required_skills",
    "preferred_skills",
    "required_tools_tech",
    "preferred_tools_tech",
    "responsibilities",
    "domain_keywords",
    "education_requirements",
    "years_experience_required",
    "employment_type",
    "location_type",
    "must_have_phrases",
]

LIST_FIELDS = {
    "required_skills",
    "preferred_skills",
    "required_tools_tech",
    "preferred_tools_tech",
    "responsibilities",
    "domain_keywords",
    "education_requirements",
    "must_have_phrases",
}

STRING_REPLACEMENTS = {
    "b2b": "B2B",
    "saas": "SaaS",
    "apis": "APIs",
    "etl": "ETL",
    "api ": "API ",
}

VALUE_NORMALIZATION = {
    "b2b saas": "B2B SaaS",
    "saas": "SaaS",
    "b2b sales": "B2B Sales",
    "human resources": "Human Resources",
    "security operations": "Security Operations",
    "cloud infrastructure": "Cloud Infrastructure",
    "consumer apps": "Consumer Apps",
    "mobile apps": "Mobile Apps",
    "data platform": "Data Platform",
    "talent operations": "Talent Operations",
    "travel booking": "Travel Booking",
    "e-commerce": "E-commerce",
    "mobile payments": "Mobile Payments",
    "digital banking": "Digital Banking",
    "helpdesk": "Helpdesk",
    "retail": "Retail",
    "finance": "Finance",
    "operations": "Operations",
    "analytics": "Analytics",
    "manufacturing": "Manufacturing",
    "media": "Media",
    "erp": "ERP",
    "ai": "AI",
    "ci/cd": "CI/CD",
    "hris": "HRIS",
    "aws": "AWS",
    "sql": "SQL",
    "html": "HTML",
    "css": "CSS",
    "javascript": "JavaScript",
    "react": "React",
    "typescript": "TypeScript",
    "next.js": "Next.js",
    "tailwind css": "Tailwind CSS",
    "docker": "Docker",
    "kubernetes": "Kubernetes",
    "postgresql": "PostgreSQL",
    "fastapi": "FastAPI",
    "pytorch": "PyTorch",
    "mlflow": "MLflow",
    "splunk": "Splunk",
    "siem": "SIEM",
    "edr": "EDR",
    "crm": "CRM",
    "sap": "SAP",
    "excel": "Excel",
    "power bi": "Power BI",
    "rest apis": "REST APIs",
    "advanced excel": "Advanced Excel",
    "microsoft excel": "Microsoft Excel",
    "on-site": "On-site",
    "remote": "Remote",
    "hybrid": "Hybrid",
    "full-time": "Full-time",
    "contract": "Contract",
    "temporary": "Temporary",
    "internship": "Internship",
}


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Clean and normalize the synthetic JD dataset.")
    parser.add_argument(
        "--input",
        default="Backend/AI Models/JD Parser/data_prep/synthetic_seed_labeled_examples_5000.jsonl",
        help="Input synthetic labeled JSONL file.",
    )
    parser.add_argument(
        "--output",
        default="Backend/AI Models/JD Parser/data_prep/synthetic_seed_labeled_examples_5000_cleaned.jsonl",
        help="Output cleaned labeled JSONL file.",
    )
    parser.add_argument(
        "--output-dir",
        default="Backend/AI Models/JD Parser/data_prep/synthetic_output_5000_cleaned",
        help="Directory for cleaned SFT train/val/test files.",
    )
    parser.add_argument("--val-ratio", type=float, default=0.1, help="Validation split ratio.")
    parser.add_argument("--test-ratio", type=float, default=0.1, help="Test split ratio.")
    parser.add_argument("--seed", type=int, default=42, help="Shuffle seed.")
    return parser.parse_args()


def load_jsonl(path: Path) -> list[dict]:
    with path.open("r", encoding="utf-8") as handle:
        return [json.loads(line) for line in handle if line.strip()]


def replace_known_strings(text: str) -> str:
    output = text
    for old, new in STRING_REPLACEMENTS.items():
        output = re.sub(rf"\b{re.escape(old)}\b", new, output, flags=re.IGNORECASE)
    output = re.sub(r"\s+", " ", output).strip()
    return output


def normalize_value(value: str) -> str:
    cleaned = replace_known_strings(value)
    lowered = cleaned.lower()
    if lowered in VALUE_NORMALIZATION:
        return VALUE_NORMALIZATION[lowered]
    if cleaned.isupper():
        return cleaned
    return cleaned[0].upper() + cleaned[1:] if cleaned else cleaned


def dedupe(items: list[str]) -> list[str]:
    seen = set()
    output = []
    for item in items:
        if item and item not in seen:
            seen.add(item)
            output.append(item)
    return output


def normalize_label(label: dict) -> dict:
    normalized = {}
    for key in SCHEMA_KEYS:
        value = label.get(key, [] if key in LIST_FIELDS else "")
        if key in LIST_FIELDS:
            normalized[key] = dedupe([normalize_value(str(item)) for item in value if str(item).strip()])
        else:
            normalized[key] = normalize_value(str(value)) if str(value).strip() else ""
    return normalized


def choose_template(record_id: str, seed: int) -> int:
    rng = random.Random(f"{record_id}:{seed}")
    return rng.randint(0, 2)


def render_list(items: list[str]) -> str:
    if not items:
        return ""
    if len(items) == 1:
        return items[0]
    if len(items) == 2:
        return f"{items[0]} and {items[1]}"
    return f"{', '.join(items[:-1])}, and {items[-1]}"


def build_required_sentence(label: dict) -> str:
    parts = []
    if label["years_experience_required"]:
        parts.append(f"{label['years_experience_required']} of relevant experience")
    if label["required_skills"]:
        parts.append(f"strong skills in {render_list(label['required_skills'])}")
    if label["required_tools_tech"]:
        parts.append(f"hands-on experience with {render_list(label['required_tools_tech'])}")
    body = render_list(parts) if parts else "relevant experience"
    return f"Required qualifications include {body}."


def build_preferred_sentence(label: dict) -> str:
    parts = []
    if label["preferred_skills"]:
        parts.append(render_list(label["preferred_skills"]))
    if label["preferred_tools_tech"]:
        parts.append(f"experience with {render_list(label['preferred_tools_tech'])}")
    if not parts:
        return ""
    return f"Preferred qualifications include {render_list(parts)}."


def build_responsibility_sentence(label: dict) -> str:
    return f"Key responsibilities include {render_list(label['responsibilities'])}."


def build_domain_sentence(label: dict) -> str:
    if not label["domain_keywords"]:
        return ""
    return f"This role supports {label['domain_keywords'][0]} initiatives."


def build_education_sentence(label: dict) -> str:
    if not label["education_requirements"]:
        return ""
    return f"Education requirement: {label['education_requirements'][0]}."


def build_must_have_sentence(label: dict) -> str:
    if not label["must_have_phrases"]:
        return ""
    return f"Priority experience includes {render_list(label['must_have_phrases'])}."


def build_close_sentence(label: dict) -> str:
    close_parts = []
    if label["employment_type"]:
        close_parts.append(f"Employment type: {label['employment_type']}")
    if label["location_type"]:
        close_parts.append(f"Work setup: {label['location_type']}")
    return ". ".join(close_parts) + "." if close_parts else ""


def build_description(record_id: str, label: dict, seed: int) -> str:
    role_phrase = f"{label['seniority']} {label['job_title']}".strip()
    intro = f"We are hiring a {role_phrase}."
    domain_sentence = build_domain_sentence(label)
    required_sentence = build_required_sentence(label)
    preferred_sentence = build_preferred_sentence(label)
    responsibilities_sentence = build_responsibility_sentence(label)
    education_sentence = build_education_sentence(label)
    must_have_sentence = build_must_have_sentence(label)
    close_sentence = build_close_sentence(label)

    template = choose_template(record_id, seed)
    if template == 0:
        parts = [
            intro,
            domain_sentence,
            required_sentence,
            preferred_sentence,
            responsibilities_sentence,
            education_sentence,
            must_have_sentence,
            close_sentence,
        ]
        return " ".join(part for part in parts if part)

    if template == 1:
        blocks = [
            f"Overview: {intro}",
            domain_sentence,
            f"Requirements: {required_sentence}",
            preferred_sentence,
            f"Responsibilities: {render_list(label['responsibilities'])}.",
            education_sentence,
            must_have_sentence,
            close_sentence,
        ]
        return "\n".join(block for block in blocks if block)

    duty_lines = "\n".join(f"- {item}" for item in label["responsibilities"])
    blocks = [
        f"Role Summary: {intro}",
        domain_sentence,
        build_required_sentence(label),
        preferred_sentence,
        "Key Duties:\n" + duty_lines,
        education_sentence,
        must_have_sentence,
        close_sentence,
    ]
    return "\n".join(block for block in blocks if block)


def clean_record(record: dict, seed: int) -> dict:
    label = normalize_label(record["label"])
    return {
        "id": record.get("id", ""),
        "job_description": build_description(record.get("id", ""), label, seed),
        "label": label,
    }


def main() -> None:
    args = parse_args()
    input_path = Path(args.input)
    output_path = Path(args.output)
    output_dir = Path(args.output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)

    records = load_jsonl(input_path)
    cleaned = [clean_record(record, args.seed) for record in records]

    write_jsonl(output_path, cleaned)

    normalized_rows = [{"job_description": row["job_description"], "label": row["label"]} for row in cleaned]
    train_rows, val_rows, test_rows = split_records(
        normalized_rows,
        val_ratio=args.val_ratio,
        test_ratio=args.test_ratio,
        seed=args.seed,
    )

    write_jsonl(output_dir / "normalized_records.jsonl", normalized_rows)
    write_jsonl(output_dir / "train.jsonl", [to_messages_record(row) for row in train_rows])
    write_jsonl(output_dir / "val.jsonl", [to_messages_record(row) for row in val_rows])
    write_jsonl(output_dir / "test.jsonl", [to_messages_record(row) for row in test_rows])

    print(f"Cleaned records: {len(cleaned)}")
    print(f"Cleaned labeled file: {output_path}")
    print(f"Train: {len(train_rows)}")
    print(f"Validation: {len(val_rows)}")
    print(f"Test: {len(test_rows)}")
    print(f"Output dir: {output_dir}")


if __name__ == "__main__":
    main()
