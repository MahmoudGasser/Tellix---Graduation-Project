import json
import re

import torch
from app.model import model, tokenizer

JD_SYSTEM = """You are an ATS Job Description parser.
Output ONLY valid JSON. No markdown. No explanation.

Rules:
- Extract ONLY what is explicitly stated in the job description.
- Do NOT infer or invent requirements.
- If something is missing, use \"\" for strings and [] for arrays.
- Keep items short (1-6 words).
- No duplicates.
- Normalize tech names when obvious (e.g., AWS, Docker, React, Python, SQL).

JSON Schema:
{
  \"job_title\": \"\",
  \"seniority\": \"\",
  \"required_skills\": [],
  \"preferred_skills\": [],
  \"required_tools_tech\": [],
  \"preferred_tools_tech\": [],
  \"responsibilities\": [],
  \"domain_keywords\": [],
  \"education_requirements\": [],
  \"years_experience_required\": \"\",
  \"employment_type\": \"\",
  \"location_type\": \"\",
  \"must_have_phrases\": []
}"""

REPAIR_SYSTEM = "You fix JSON. Output ONLY valid JSON. No markdown. No explanation. Return a single JSON object only."

def extract_json_balanced(text: str) -> dict:
    text = text.strip()
    try:
        return json.loads(text)
    except Exception:
        pass

    start = text.find("{")
    if start == -1:
        raise ValueError("No JSON object start '{' found.")

    depth = 0
    in_string = False
    escaped = False

    for i in range(start, len(text)):
        char = text[i]
        if in_string:
            if escaped:
                escaped = False
            elif char == "\\":
                escaped = True
            elif char == '"':
                in_string = False
            continue

        if char == '"':
            in_string = True
            continue

        if char == "{":
            depth += 1
        elif char == "}":
            depth -= 1
            if depth == 0:
                blob = text[start:i + 1]
                blob = re.sub(r",\s*([}\]])", r"\1", blob)
                return json.loads(blob)

    raise ValueError("No balanced JSON object found.")


def chat(system_prompt: str, user_prompt: str, max_new_tokens: int = 700) -> str:
    messages = [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": user_prompt},
    ]
    prompt = tokenizer.apply_chat_template(messages, tokenize=False, add_generation_prompt=True)
    inputs = tokenizer(prompt, return_tensors="pt").to(model.device)

    with torch.no_grad():
        outputs = model.generate(
            **inputs,
            max_new_tokens=max_new_tokens,
            do_sample=False,
            pad_token_id=tokenizer.eos_token_id,
        )

    generated = outputs[0][inputs["input_ids"].shape[-1]:]
    return tokenizer.decode(generated, skip_special_tokens=True).strip()


def parse_job_description(jd_text: str, retries: int = 2, max_new_tokens: int = 700) -> dict:
    user_prompt = f"JOB DESCRIPTION:\n<<<\n{jd_text}\n>>>"
    raw = chat(JD_SYSTEM, user_prompt, max_new_tokens=max_new_tokens)
    try:
        return extract_json_balanced(raw)
    except Exception:
        fix_prompt = f"Fix this to be valid JSON only:\n<<<\n{raw}\n>>>"
        for _ in range(retries):
            repaired = chat(REPAIR_SYSTEM, fix_prompt, max_new_tokens=max_new_tokens)
            try:
                return extract_json_balanced(repaired)
            except Exception:
                fix_prompt = f"Still invalid. Fix again. Output ONLY JSON:\n<<<\n{repaired}\n>>>"
        raise ValueError(f"JD parser failed. Raw output:\n{raw[:1500]}")