from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))
from ats_v1 import score_from_files

def test_sample_pair():
    cv = ROOT / "sample_cv.txt"
    jd = ROOT / "sample_jd.txt"
    skills = ROOT / "skills.json"
    roles = ROOT / "roles.json"

    out = score_from_files(str(cv), str(jd), str(skills), roles_path=str(roles), use_embeddings=False)

    assert "fit_level" in out
    assert "score" in out
    assert "cv_years" in out
    assert "jd_min_years" in out
    assert "jd_max_years" in out
    assert "years_score" in out
    assert out["fit_level"] in {"weak", "medium", "strong"}
    assert isinstance(out["score"], int)
    assert "missing_must_haves" in out
    assert "matched_must_haves" in out
    assert "evidence" in out


def test_missing_must_haves():
    cv_text = "Python and Docker."
    jd_text = "Requirements: must have AWS and SQL"

    cv_path = ROOT / "_tmp_cv.txt"
    jd_path = ROOT / "_tmp_jd.txt"
    cv_path.write_text(cv_text, encoding="utf-8")
    jd_path.write_text(jd_text, encoding="utf-8")

    out = score_from_files(str(cv_path), str(jd_path), str(ROOT / "skills.json"), roles_path=str(ROOT / "roles.json"), use_embeddings=False)

    assert "aws" in out["missing_must_haves"]
    assert "sql" in out["missing_must_haves"]

    cv_path.unlink()
    jd_path.unlink()


if __name__ == "__main__":
    test_sample_pair()
    test_missing_must_haves()
    print("OK")
