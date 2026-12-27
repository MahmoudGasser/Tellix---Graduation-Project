"""
run_extractor_v2.py
===================
Runner script to execute the refactored CV Extractor V2 segmentation
engine on a slice of CVs from cv_parser_output.jsonl.
"""

import sys
import json
from dataclasses import asdict
from pathlib import Path

# Add current dir to path to import cv_extractor_v2
sys.path.insert(0, str(Path(__file__).parent.resolve()))

try:
    from cv_extractor_v2 import extract_candidates
except ImportError as e:
    print(f"Error importing cv_extractor_v2: {e}")
    sys.exit(1)


# ---------------------------------------------------------------------------
# Configuration Variables
# ---------------------------------------------------------------------------
INPUT_FILE = r"c:\Users\Compumarts\Desktop\CE\cv_parser_output.jsonl"
OUTPUT_FILE = r"c:\Users\Compumarts\Desktop\CE\output.json"
START_INDEX = 2
NUM_CVS = 1
# ---------------------------------------------------------------------------


def main():
    input_path = Path(INPUT_FILE)
    output_path = Path(OUTPUT_FILE)

    if not input_path.exists():
        print(f"Error: Input file '{INPUT_FILE}' does not exist.")
        sys.exit(1)

    print(f"Reading CVs from {input_path}...")
    with open(input_path, "r", encoding="utf-8") as f:
        lines = f.readlines()

    total_cvs = len(lines)
    print(f"Total CVs in database: {total_cvs}")

    start_idx = START_INDEX
    count = NUM_CVS
    end_idx = min(start_idx + count, total_cvs)

    if start_idx >= total_cvs or start_idx < 0:
        print(f"Error: Start index {start_idx} is out of range [0, {total_cvs-1}].")
        sys.exit(1)

    selected_lines = lines[start_idx:end_idx]
    print(f"Processing CVs from index {start_idx} to {end_idx - 1} ({len(selected_lines)} CVs)...")

    results = []
    for idx, line in enumerate(selected_lines):
        actual_idx = start_idx + idx
        try:
            cv_data = json.loads(line)
        except json.JSONDecodeError as e:
            print(f"Warning: Failed to parse line {actual_idx} as JSON: {e}")
            continue

        raw_text = cv_data.get("raw_text", "")
        cv_id = cv_data.get("cv_id", str(actual_idx))

        if not raw_text:
            print(f"Warning: CV {cv_id} at index {actual_idx} has no raw_text.")
            continue

        print(f"Processing CV {cv_id} (index {actual_idx})...")
        entry_blocks = extract_candidates(raw_text)

        results.append({
            "cv_id": cv_id,
            "index": actual_idx,
            "entry_blocks": [asdict(eb) for eb in entry_blocks]
        })

    print(f"Writing {len(results)} results to {output_path}...")

    # Ensure output directories exist
    output_path.parent.mkdir(parents=True, exist_ok=True)

    if output_path.suffix == ".jsonl":
        with open(output_path, "w", encoding="utf-8") as out_f:
            for res in results:
                out_f.write(json.dumps(res, ensure_ascii=False) + "\n")
    else:
        with open(output_path, "w", encoding="utf-8") as out_f:
            json.dump(results, out_f, indent=2, ensure_ascii=False)

    print("✅ Completed successfully!")


if __name__ == "__main__":
    main()
