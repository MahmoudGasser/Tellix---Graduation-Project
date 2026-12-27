import argparse
import csv
import json
import random
from pathlib import Path
from typing import Any


SCHEMA_DEFAULTS = {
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

TEXT_KEYS = ("job_description", "jd_text", "text", "description")
LABEL_KEYS = ("label", "output", "target", "parsed_output")

SYSTEM_PROMPT = """You are an ATS Job Description parser.
Output ONLY valid JSON. No markdown. No explanation.

Rules:
- Extract ONLY what is explicitly stated in the job description.
- Do NOT infer or invent requirements.
- If something is missing, use "" for strings and [] for arrays.
- Keep items short (1-6 words).
- No duplicates.
- Normalize tech names when obvious (e.g., AWS, Docker, React, Python, SQL).

JSON Schema:
{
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
  "must_have_phrases": []
}"""


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Build train/val/test JSONL files for JD parser fine-tuning."
    )
    parser.add_argument("--input", required=True, help="Path to labeled JSON, JSONL, or CSV.")
    parser.add_argument("--output-dir", required=True, help="Directory for generated JSONL files.")
    parser.add_argument("--val-ratio", type=float, default=0.1, help="Validation split ratio.")
    parser.add_argument("--test-ratio", type=float, default=0.1, help="Test split ratio.")
    parser.add_argument("--seed", type=int, default=42, help="Shuffle seed.")
    return parser.parse_args()


def read_json(path: Path) -> list[dict[str, Any]]:
    data = json.loads(path.read_text(encoding="utf-8"))
    if isinstance(data, list):
        return data
    raise ValueError("JSON input must be an array of objects.")


def read_jsonl(path: Path) -> list[dict[str, Any]]:
    rows = []
    for line_number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), start=1):
        line = line.strip()
        if not line:
            continue
        try:
            rows.append(json.loads(line))
        except json.JSONDecodeError as exc:
            raise ValueError(f"Invalid JSONL at line {line_number}: {exc}") from exc
    return rows


def read_csv(path: Path) -> list[dict[str, Any]]:
    with path.open("r", encoding="utf-8-sig", newline="") as handle:
        return list(csv.DictReader(handle))


def load_records(path: Path) -> list[dict[str, Any]]:
    suffix = path.suffix.lower()
    if suffix == ".json":
        return read_json(path)
    if suffix == ".jsonl":
        return read_jsonl(path)
    if suffix == ".csv":
        return read_csv(path)
    raise ValueError("Input must be .json, .jsonl, or .csv")


def clean_string(value: Any) -> str:
    if value is None:
        return ""
    if isinstance(value, str):
        return " ".join(value.replace("\r", "\n").split())
    return str(value).strip()


def dedupe(items: list[str]) -> list[str]:
    seen = set()
    output = []
    for item in items:
        if item and item not in seen:
            seen.add(item)
            output.append(item)
    return output


def parse_list_cell(value: Any) -> list[str]:
    if value is None:
        return []
    if isinstance(value, list):
        return dedupe([clean_string(item) for item in value if clean_string(item)])
    if isinstance(value, str):
        stripped = value.strip()
        if not stripped:
            return []
        if stripped.startswith("["):
            try:
                parsed = json.loads(stripped)
            except json.JSONDecodeError:
                parsed = None
            if isinstance(parsed, list):
                return dedupe([clean_string(item) for item in parsed if clean_string(item)])
        separator = "|" if "|" in stripped else ";"
        if separator in stripped:
            return dedupe([clean_string(item) for item in stripped.split(separator) if clean_string(item)])
        return [clean_string(stripped)]
    return [clean_string(value)]


def pick_first(row: dict[str, Any], keys: tuple[str, ...]) -> Any:
    for key in keys:
        if key in row and row[key] not in (None, ""):
            return row[key]
    return None


def build_label_from_flat_columns(row: dict[str, Any]) -> dict[str, Any]:
    label = {}
    for field, default_value in SCHEMA_DEFAULTS.items():
        raw_value = row.get(field, default_value)
        if field in LIST_FIELDS:
            label[field] = parse_list_cell(raw_value)
        else:
            label[field] = clean_string(raw_value)
    return label


def coerce_label(value: Any) -> dict[str, Any]:
    if isinstance(value, str):
        stripped = value.strip()
        if stripped.startswith("{"):
            value = json.loads(stripped)
        else:
            raise ValueError("Label string must be a JSON object.")
    if not isinstance(value, dict):
        raise ValueError("Label must be a dictionary-like object.")

    normalized = {}
    for field, default_value in SCHEMA_DEFAULTS.items():
        raw_value = value.get(field, default_value)
        if field in LIST_FIELDS:
            normalized[field] = parse_list_cell(raw_value)
        else:
            normalized[field] = clean_string(raw_value)
    return normalized


def normalize_record(row: dict[str, Any]) -> dict[str, Any]:
    text_value = pick_first(row, TEXT_KEYS)
    if text_value is None:
        raise ValueError(f"Missing JD text. Expected one of: {', '.join(TEXT_KEYS)}")

    label_value = pick_first(row, LABEL_KEYS)
    label = coerce_label(label_value) if label_value is not None else build_label_from_flat_columns(row)
    text = clean_string(text_value)
    if not text:
        raise ValueError("JD text is empty after cleaning.")
    return {"job_description": text, "label": label}


def to_messages_record(record: dict[str, Any]) -> dict[str, Any]:
    return {
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": record["job_description"]},
            {
                "role": "assistant",
                "content": json.dumps(record["label"], ensure_ascii=True),
            },
        ]
    }


def split_records(records: list[dict[str, Any]], val_ratio: float, test_ratio: float, seed: int) -> tuple[list, list, list]:
    if val_ratio < 0 or test_ratio < 0 or val_ratio + test_ratio >= 1:
        raise ValueError("val_ratio and test_ratio must be >= 0 and sum to less than 1.")

    shuffled = list(records)
    random.Random(seed).shuffle(shuffled)

    total = len(shuffled)
    test_count = int(total * test_ratio)
    val_count = int(total * val_ratio)

    if total >= 3:
        if test_ratio > 0 and test_count == 0:
            test_count = 1
        if val_ratio > 0 and val_count == 0 and total - test_count >= 2:
            val_count = 1

    while total - test_count - val_count < 1:
        if val_count >= test_count and val_count > 0:
            val_count -= 1
        elif test_count > 0:
            test_count -= 1
        else:
            break

    test_records = shuffled[:test_count]
    val_records = shuffled[test_count:test_count + val_count]
    train_records = shuffled[test_count + val_count:]
    return train_records, val_records, test_records


def write_jsonl(path: Path, rows: list[dict[str, Any]]) -> None:
    with path.open("w", encoding="utf-8", newline="\n") as handle:
        for row in rows:
            handle.write(json.dumps(row, ensure_ascii=True) + "\n")


def main() -> None:
    args = parse_args()
    input_path = Path(args.input)
    output_dir = Path(args.output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)

    raw_records = load_records(input_path)
    normalized_records = [normalize_record(row) for row in raw_records]

    train_records, val_records, test_records = split_records(
        normalized_records,
        val_ratio=args.val_ratio,
        test_ratio=args.test_ratio,
        seed=args.seed,
    )

    write_jsonl(output_dir / "normalized_records.jsonl", normalized_records)
    write_jsonl(output_dir / "train.jsonl", [to_messages_record(row) for row in train_records])
    write_jsonl(output_dir / "val.jsonl", [to_messages_record(row) for row in val_records])
    write_jsonl(output_dir / "test.jsonl", [to_messages_record(row) for row in test_records])

    print(f"Loaded {len(normalized_records)} labeled records from {input_path}")
    print(f"Train: {len(train_records)}")
    print(f"Validation: {len(val_records)}")
    print(f"Test: {len(test_records)}")
    print(f"Wrote outputs to {output_dir}")


if __name__ == "__main__":
    main()
