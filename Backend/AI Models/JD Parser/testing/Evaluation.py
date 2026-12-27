import json
import os
from collections import defaultdict
from sentence_transformers import SentenceTransformer, util

# -----------------------------
# CONFIG
# -----------------------------
MODEL_NAME = "all-MiniLM-L6-v2"
SEMANTIC_THRESHOLD = 0.75

WEIGHTS = {
    "job_title": 2.0,
    "required_skills": 2.0,
    "seniority": 1.5,
    "required_tools_tech": 2.0,
    "preferred_skills": 1.5,
    "responsibilities": 2.0,
    "domain_keywords": 1.0,
    "preferred_tools_tech": 0.5,
    "years_experience_required": 1.5,
    "education_requirements": 1.0,
    "must_have_phrases": 1.0,
    "employment_type": 1.0,
    "location_type": 1.0
}

GT_FOLDER = r"C:\Users\LoudHoka2004\Desktop\my college\GP\Backend\AI Models\JD Parser\testing\Test Data\Ground Truth"
#PRED_FOLDER = r"C:\Users\LoudHoka2004\Desktop\my college\GP\Backend\AI Models\JD Parser\testing\Test Data\Pred"
PRED_FOLDER = r"C:\Users\LoudHoka2004\Desktop\my college\GP\Backend\AI Models\JD Parser\testing\Test Data\Pred\3B BASE"
# -----------------------------
# MODEL
# -----------------------------
model = SentenceTransformer(MODEL_NAME)

# -----------------------------
# NORMALIZATION
# -----------------------------
def normalize(x):
    if isinstance(x, str):
        return x.strip().lower()
    return x

def normalize_list(lst):
    if isinstance(lst, str):
        lst = [lst]
    elif not isinstance(lst, list):
        return []
        
    if not lst:
        return []
    return list(set([normalize(x) for x in lst if x]))

# -----------------------------
# MATCHING
# -----------------------------
def hard_match(a, b):
    return a == b

def partial_match(a, b):
    return a in b or b in a

def semantic_score(a_emb, b_emb):
    return util.cos_sim(a_emb, b_emb).item()

# -----------------------------
# LIST METRICS
# -----------------------------
def compute_metrics(gt_list, pred_list, mode="hybrid", threshold=SEMANTIC_THRESHOLD):

    gt = normalize_list(gt_list)
    pred = normalize_list(pred_list)

    if len(gt) == 0 and len(pred) == 0:
        return 1.0, 1.0, 1.0
    if len(gt) == 0 or len(pred) == 0:
        return 0.0, 0.0, 0.0

    tp = 0
    matched_pred = set()

    if mode == "hybrid":
        gt_emb = model.encode(gt, convert_to_tensor=True)
        pred_emb = model.encode(pred, convert_to_tensor=True)

    for i, g in enumerate(gt):
        for j, p in enumerate(pred):

            if j in matched_pred:
                continue

            if mode == "hard":
                match = hard_match(g, p) or partial_match(g, p)
            else:
                sim = semantic_score(gt_emb[i], pred_emb[j])
                match = (
                    hard_match(g, p) or
                    partial_match(g, p) or
                    sim >= threshold
                )

            if match:
                tp += 1
                matched_pred.add(j)
                break

    fp = len(pred) - len(matched_pred)
    fn = len(gt) - tp

    precision = tp / (tp + fp) if (tp + fp) else 0.0
    recall = tp / (tp + fn) if (tp + fn) else 0.0
    f1 = (2 * precision * recall / (precision + recall)) if (precision + recall) else 0.0

    return precision, recall, f1

# -----------------------------
# STRING SCORE
# -----------------------------
def compute_string_score(gt_val, pred_val, mode="hybrid"):

    if isinstance(gt_val, list): gt_val = " ".join(map(str, gt_val))
    if isinstance(pred_val, list): pred_val = " ".join(map(str, pred_val))

    gt_val = normalize(str(gt_val) if gt_val is not None else "")
    pred_val = normalize(str(pred_val) if pred_val is not None else "")

    if not gt_val and not pred_val:
        return 1.0
    if not gt_val or not pred_val:
        return 0.0

    if mode == "hard":
        return 1.0 if hard_match(gt_val, pred_val) else 0.0

    emb = model.encode([gt_val, pred_val], convert_to_tensor=True)
    return max(0.0, util.cos_sim(emb[0], emb[1]).item())

# -----------------------------
# SINGLE FILE
# -----------------------------
def evaluate_one(gt, pred, mode="hybrid"):
    results = {}

    for field in gt.keys():

        if isinstance(gt[field], list):
            _, _, f1 = compute_metrics(gt[field], pred.get(field, []), mode)
        else:
            f1 = compute_string_score(gt[field], pred.get(field, ""), mode)

        results[field] = f1

    return results

# -----------------------------
# DATASET EVALUATION
# -----------------------------
def evaluate_dataset(mode="hybrid"):

    per_field_scores = defaultdict(list)
    file_scores = {}

    files = [f for f in os.listdir(GT_FOLDER) if f.endswith("_gt.json")]

    for file in files:

        base = file.replace("_gt.json", "")

        gt_path = os.path.join(GT_FOLDER, file)
        pred_path = os.path.join(PRED_FOLDER, f"{base}_pred.json")

        if not os.path.exists(pred_path):
            continue

        with open(gt_path, "r", encoding="utf-8") as f:
            gt = json.load(f)

        with open(pred_path, "r", encoding="utf-8") as f:
            pred = json.load(f)

        scores = evaluate_one(gt, pred, mode)
        file_scores[base] = scores

        for field, score in scores.items():
            per_field_scores[field].append(score)

    avg_scores = {
        field: sum(vals) / len(vals) if vals else 0.0
        for field, vals in per_field_scores.items()
    }

    total_weight = sum(WEIGHTS.get(f, 1.0) for f in avg_scores)

    overall = sum(
        avg_scores[f] * WEIGHTS.get(f, 1.0)
        for f in avg_scores
    ) / total_weight if total_weight else 0.0

    return avg_scores, overall, file_scores

# -----------------------------
# RUN
# -----------------------------
if __name__ == "__main__":

    print("=" * 50)
    print("HARD MATCH EVALUATION")
    print("=" * 50)

    avg_hard, overall_hard, _ = evaluate_dataset(mode="hard")

    for k, v in avg_hard.items():
        print(f"{k}: {round(v, 3)}")

    print(f"\nOVERALL (HARD): {round(overall_hard, 3)}\n")

    print("=" * 50)
    print("HYBRID EVALUATION")
    print("=" * 50)

    avg_hyb, overall_hyb, _ = evaluate_dataset(mode="hybrid")

    for k, v in avg_hyb.items():
        print(f"{k}: {round(v, 3)}")

    print(f"\nOVERALL (HYBRID): {round(overall_hyb, 3)}\n")

# Printing the output
print("==============================================")
print("HYBRID EVALUATION")
print("==============================================")
