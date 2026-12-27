import json
import os
import glob

INPUT_FOLDER = "CVs_JSON"        
OUTPUT_FILE  = "output_from_json.jsonl" 


def convert_cvs_to_jsonl(input_folder: str, output_file: str) -> None:
    json_files = glob.glob(os.path.join(input_folder, "*.json"))

    if not json_files:
        print(f"No JSON files found in: {input_folder}")
        return

    print(f"Found {len(json_files)} JSON file(s). Converting...")

    success_count = 0
    error_count   = 0

    with open(output_file, "w", encoding="utf-8") as out_f:
        for json_path in sorted(json_files):
            filename = os.path.basename(json_path)
            try:
                with open(json_path, "r", encoding="utf-8") as in_f:
                    cv_content = json.load(in_f)  

                record = {"json_output": cv_content}
                out_f.write(json.dumps(record, ensure_ascii=False) + "\n")

                success_count += 1
                print(f"  ✓ {filename}")

            except json.JSONDecodeError as e:
                print(f"  ✗ {filename} — Invalid JSON: {e}")
                error_count += 1
            except Exception as e:
                print(f"  ✗ {filename} — Error: {e}")
                error_count += 1

    print(f"\nDone! {success_count} converted, {error_count} failed.")
    print(f"Output saved to: {output_file}")


if __name__ == "__main__":
    convert_cvs_to_jsonl(INPUT_FOLDER, OUTPUT_FILE)