import importlib.util
import pathlib
import sys
import unittest


MODULE_PATH = pathlib.Path(__file__).parent / "cv_injector.py"
SPEC = importlib.util.spec_from_file_location("cv_injector", MODULE_PATH)
cv_injector = importlib.util.module_from_spec(SPEC)
assert SPEC and SPEC.loader
sys.modules["cv_injector"] = cv_injector
SPEC.loader.exec_module(cv_injector)


class TestCvInjector(unittest.TestCase):
    def test_section_detection_with_heading_variants(self) -> None:
        raw = (
            "JOHN DOE\n"
            "Professional Summary\n"
            "Backend engineer.\n\n"
            "Core Skills\n"
            "Python, SQL\n\n"
            "Work Experience\n"
            "• Built APIs.\n\n"
            "Education\n"
            "B.Sc. CS\n"
        )
        doc = cv_injector.build_document_model(raw)
        types = [s.type for s in doc.sections]
        self.assertIn(cv_injector.SECTION_TYPE_SUMMARY, types)
        self.assertIn(cv_injector.SECTION_TYPE_SKILLS, types)
        self.assertIn(cv_injector.SECTION_TYPE_EXPERIENCE, types)
        self.assertIn(cv_injector.SECTION_TYPE_EDUCATION, types)

    def test_bullet_extraction_inconsistent_styles(self) -> None:
        raw = (
            "Experience\n"
            "• Built service A\n"
            "- Improved service B\n"
            "* Deployed service C\n"
        )
        doc = cv_injector.build_document_model(raw)
        bullets = [b for b in doc.blocks if b.type == "bullet"]
        self.assertEqual(3, len(bullets))
        self.assertEqual("•", bullets[0].bullet_marker)
        self.assertEqual("-", bullets[1].bullet_marker)
        self.assertEqual("*", bullets[2].bullet_marker)

    def test_summary_replacement(self) -> None:
        raw = "Summary\nOld summary.\n\nExperience\n• Built API\n"
        optimized = {
            "summary": "Improved summary focused on measurable backend impact.",
            "experiences": {"strong": [], "medium": []},
        }
        result = cv_injector.inject_optimized_json_into_raw_cv(raw, optimized)
        self.assertIn("Improved summary focused on measurable backend impact.", result["refined_text"])
        self.assertNotIn("Old summary.", result["refined_text"])

    def test_skills_insertion_when_missing(self) -> None:
        raw = "Summary\nEngineer profile.\n\nExperience\n• Built API\n"
        optimized = {
            "skills": {
                "strong": [{"skill": "Python"}, {"skill": "FastAPI"}],
                "medium": [{"skill": "Docker"}],
            },
            "experiences": {"strong": [], "medium": []},
        }
        result = cv_injector.inject_optimized_json_into_raw_cv(raw, optimized)
        self.assertIn("Skills", result["refined_text"])
        self.assertIn("• Python", result["refined_text"])
        self.assertIn("• FastAPI", result["refined_text"])

    def test_skills_merge_without_duplication(self) -> None:
        raw = (
            "Skills\n"
            "• Python\n"
            "• SQL\n\n"
            "Experience\n"
            "• Built APIs\n"
        )
        optimized = {
            "skills": {
                "strong": [{"skill": "Python"}, {"skill": "FastAPI"}],
                "medium": [{"skill": "SQL"}, {"skill": "Docker"}],
            },
            "experiences": {"strong": [], "medium": []},
        }
        result = cv_injector.inject_optimized_json_into_raw_cv(raw, optimized)
        text = result["refined_text"]
        self.assertEqual(1, text.count("• Python"))
        self.assertEqual(1, text.count("• SQL"))
        self.assertIn("• FastAPI", text)
        self.assertIn("• Docker", text)

    def test_experience_bullet_replacement_high_confidence(self) -> None:
        raw = (
            "Experience\n"
            "- Built REST APIs using Flask.\n"
            "- Worked with PostgreSQL.\n"
        )
        optimized = {
            "experiences": {
                "strong": [
                    {
                        "original": "Built REST APIs using Flask.",
                        "improved": "Built scalable REST APIs using Flask with auth and pagination.",
                    }
                ],
                "medium": [],
            }
        }
        result = cv_injector.inject_optimized_json_into_raw_cv(raw, optimized)
        text = result["refined_text"]
        self.assertIn("- Built scalable REST APIs using Flask with auth and pagination.", text)
        self.assertIn("- Worked with PostgreSQL.", text)

    def test_low_confidence_skip_behavior(self) -> None:
        raw = "Experience\n• Optimized ETL jobs.\n"
        optimized = {
            "experiences": {
                "strong": [
                    {
                        "original": "Managed social media campaigns and ad budgets.",
                        "improved": "Managed multi-channel social media campaigns with KPI reporting.",
                    }
                ],
                "medium": [],
            }
        }
        result = cv_injector.inject_optimized_json_into_raw_cv(raw, optimized)
        self.assertIn("• Optimized ETL jobs.", result["refined_text"])
        self.assertTrue(any(item["item_id"].startswith("exp_") for item in result["skipped_items"]))

    def test_missing_summary_section_insertion(self) -> None:
        raw = "Skills\nPython, SQL\n\nExperience\n• Built APIs\n"
        optimized = {"summary": "Backend engineer with API and data optimization focus."}
        result = cv_injector.inject_optimized_json_into_raw_cv(raw, optimized)
        self.assertIn("Summary", result["refined_text"])
        self.assertIn("Backend engineer with API and data optimization focus.", result["refined_text"])

    def test_formatting_preservation_for_bullet_marker(self) -> None:
        raw = "Experience\n* Built ETL pipelines.\n"
        optimized = {
            "experiences": {
                "strong": [
                    {
                        "original": "Built ETL pipelines.",
                        "improved": "Built ETL pipelines with validation and retry handling.",
                    }
                ],
                "medium": [],
            }
        }
        result = cv_injector.inject_optimized_json_into_raw_cv(raw, optimized)
        self.assertIn("* Built ETL pipelines with validation and retry handling.", result["refined_text"])

    def test_duplicate_prevention_behavior(self) -> None:
        raw = "Experience\n• Built APIs.\n• Built APIs.\n"
        optimized = {"experiences": {"strong": [], "medium": []}}
        result = cv_injector.inject_optimized_json_into_raw_cv(raw, optimized)
        self.assertEqual(1, result["refined_text"].count("• Built APIs."))

    def test_semantic_anchor_paraphrase_disabled(self) -> None:
        raw = "Experience\n• Improved SQL query performance for reporting workflows.\n"
        optimized = {
            "_injector_options": {"enable_semantic": False},
            "experiences": {
                "strong": [
                    {
                        "original": "Improved reporting query speed in SQL pipelines.",
                        "improved": "Improved SQL reporting query speed through indexing and execution-plan tuning.",
                    }
                ],
                "medium": [],
            },
        }
        anchors = cv_injector.find_anchors(cv_injector.build_document_model(raw), optimized)
        exp_anchor = next(a for a in anchors if a.item_id.startswith("exp_"))
        self.assertIsNotNone(exp_anchor.target_id)
        self.assertGreater(exp_anchor.confidence, 0.1)

    def test_semantic_anchor_paraphrase_enabled(self) -> None:
        raw = "Experience\n• Migrated backend services and optimized observability dashboards.\n"
        optimized_enabled = {
            "_injector_options": {
                "enable_semantic": True,
                "semantic_provider": lambda _a, _b: 0.95,
            },
            "experiences": {
                "strong": [
                    {
                        "original": "Refactored backend microservices and improved monitoring visibility.",
                        "improved": "Refactored backend services and improved monitoring with actionable dashboards.",
                    }
                ],
                "medium": [],
            },
        }
        optimized_disabled = {
            "_injector_options": {"enable_semantic": False},
            "experiences": optimized_enabled["experiences"],
        }
        doc = cv_injector.build_document_model(raw)
        anchor_enabled = next(a for a in cv_injector.find_anchors(doc, optimized_enabled) if a.item_id.startswith("exp_"))
        anchor_disabled = next(a for a in cv_injector.find_anchors(doc, optimized_disabled) if a.item_id.startswith("exp_"))
        self.assertIsNotNone(anchor_enabled.target_id)
        self.assertGreater(anchor_enabled.confidence, anchor_disabled.confidence)

    def test_semantic_false_positive_prevention(self) -> None:
        raw = "Experience\n• Designed social media campaign assets.\n"
        optimized = {
            "_injector_options": {
                "enable_semantic": True,
                "semantic_provider": lambda _a, _b: 1.0,
            },
            "experiences": {
                "strong": [
                    {
                        "original": "Optimized distributed backend cache invalidation strategy.",
                        "improved": "Optimized distributed backend cache invalidation for consistency.",
                    }
                ],
                "medium": [],
            },
        }
        anchors = cv_injector.find_anchors(cv_injector.build_document_model(raw), optimized)
        exp_anchor = next(a for a in anchors if a.item_id.startswith("exp_"))
        self.assertIsNone(exp_anchor.target_id)

    def test_entry_aware_experience_mapping_multiple_jobs(self) -> None:
        raw = (
            "Experience\n"
            "Backend Engineer | Alpha Corp | 2022-2024\n"
            "- Built APIs for billing services.\n"
            "Data Engineer | Beta Labs | 2024-Present\n"
            "- Built ETL pipelines for analytics.\n"
        )
        optimized = {
            "experiences": {
                "strong": [
                    {
                        "company": "Beta Labs",
                        "title": "Data Engineer",
                        "original": "Built ETL pipelines for analytics.",
                        "improved": "Built resilient ETL pipelines for analytics with validation and retry handling.",
                    }
                ],
                "medium": [],
            }
        }
        result = cv_injector.inject_optimized_json_into_raw_cv(raw, optimized)
        self.assertIn("Built resilient ETL pipelines for analytics", result["refined_text"])
        self.assertIn("Built APIs for billing services.", result["refined_text"])

    def test_entry_parsing_fallback_behavior(self) -> None:
        raw = (
            "Experience\n"
            "Worked on backend systems.\n"
            "• Built REST APIs.\n"
            "• Optimized SQL queries.\n"
        )
        doc = cv_injector.build_document_model(raw)
        self.assertGreaterEqual(len(doc.experience_entries), 1)
        optimized = {
            "experiences": {
                "strong": [
                    {
                        "original": "Built REST APIs.",
                        "improved": "Built REST APIs with structured validation and error handling.",
                    }
                ],
                "medium": [],
            }
        }
        result = cv_injector.inject_optimized_json_into_raw_cv(raw, optimized)
        self.assertIn("Built REST APIs with structured validation", result["refined_text"])

    def test_project_section_enhancement_and_insert(self) -> None:
        raw = (
            "Projects\n"
            "- Built a gym system with role-based access.\n\n"
            "Experience\n"
            "- Built APIs.\n"
        )
        optimized = {
            "project_enhancements": [
                {
                    "original": "Built a gym system with role-based access.",
                    "improved": "Built a gym management system with role-based access control and modular architecture.",
                }
            ],
            "projects": [{"project_name": "NLP Classifier", "description": "Implemented sentiment classification pipeline."}],
        }
        result = cv_injector.inject_optimized_json_into_raw_cv(raw, optimized)
        text = result["refined_text"]
        self.assertIn("gym management system", text.lower())
        self.assertIn("NLP Classifier: Implemented sentiment classification pipeline.", text)

    def test_certifications_and_awards_missing_section_insertion(self) -> None:
        raw = "Summary\nBackend engineer.\n\nExperience\n• Built APIs.\n"
        optimized = {
            "certifications": [{"name": "AWS Certified Developer", "issuer": "Amazon", "date": "2025"}],
            "awards": ["Hackathon Winner 2024"],
        }
        result = cv_injector.inject_optimized_json_into_raw_cv(raw, optimized)
        text = result["refined_text"]
        self.assertIn("Certifications", text)
        self.assertIn("AWS Certified Developer - Amazon - 2025", text)
        self.assertIn("Awards", text)
        self.assertIn("Hackathon Winner 2024", text)

    def test_optional_sections_duplicate_prevention(self) -> None:
        raw = "Certifications\n• AWS Certified Developer - Amazon - 2025\n"
        optimized = {
            "certifications": [
                {"name": "AWS Certified Developer", "issuer": "Amazon", "date": "2025"},
                {"name": "AWS Certified Developer", "issuer": "Amazon", "date": "2025"},
            ]
        }
        result = cv_injector.inject_optimized_json_into_raw_cv(raw, optimized)
        self.assertEqual(1, result["refined_text"].count("AWS Certified Developer - Amazon - 2025"))

    def test_entry_scoring_prefers_company_title_date_signals(self) -> None:
        raw = (
            "EXPERIENCE\n"
            "Backend Engineer | Alpha Corp | 2022-2024\n"
            "- Built APIs for billing services.\n"
            "Data Engineer | Beta Labs | 2024-Present\n"
            "- Built ETL pipelines for analytics.\n"
        )
        optimized = {
            "_injector_options": {"enable_semantic": False},
            "experiences": {
                "strong": [
                    {
                        "company": "Beta Labs",
                        "title": "Data Engineer",
                        "duration": "2024-Present",
                        "skills": ["ETL", "Analytics"],
                        "original": "Developed ETL workflows for analytics.",
                        "improved": "Developed ETL workflows for analytics with data-quality validation.",
                    }
                ],
                "medium": [],
            },
        }
        anchors = cv_injector.find_anchors(cv_injector.build_document_model(raw), optimized)
        exp_anchor = next(a for a in anchors if a.item_id.startswith("exp_"))
        self.assertEqual("entry", exp_anchor.metadata.get("scope"))
        self.assertGreaterEqual(exp_anchor.metadata.get("entry_match_confidence", 0), 0.42)
        self.assertEqual("Beta Labs", (exp_anchor.metadata.get("chosen_entry") or {}).get("company"))

    def test_debug_metadata_contains_entry_signals_and_reason(self) -> None:
        raw = (
            "Experience\n"
            "Data Engineer | Beta Labs | 2024-Present\n"
            "- Built ETL pipelines for analytics.\n"
        )
        optimized = {
            "experiences": {
                "strong": [
                    {
                        "company": "Beta Labs",
                        "title": "Data Engineer",
                        "duration": "2024-Present",
                        "skills": ["ETL"],
                        "original": "Built ETL pipelines for analytics.",
                        "improved": "Built ETL pipelines for analytics with resilient retry handling.",
                    }
                ],
                "medium": [],
            }
        }
        result = cv_injector.inject_optimized_json_into_raw_cv(raw, optimized)
        exp_edit = next((e for e in result["applied_edits"] if e["source_json_path"].startswith("experiences.")), None)
        self.assertIsNotNone(exp_edit)
        audit = exp_edit["metadata"].get("audit", {})
        self.assertIn("decision_reason", audit)
        self.assertIn(audit["decision_reason"], {"high_confidence_entry_match", "fallback_to_section_level"})
        self.assertIn("signals_used", audit)
        self.assertIn("entry_match_scores", audit)

    def test_style_template_applies_heading_case_and_bullet_marker(self) -> None:
        raw = (
            "SUMMARY\n"
            "Backend engineer.\n\n"
            "EXPERIENCE\n"
            "- Built APIs.\n"
        )
        optimized = {
            "certifications": [{"name": "AWS Certified Developer", "issuer": "Amazon", "date": "2025"}]
        }
        result = cv_injector.inject_optimized_json_into_raw_cv(raw, optimized)
        text = result["refined_text"]
        self.assertIn("CERTIFICATIONS", text)
        self.assertIn("- AWS Certified Developer - Amazon - 2025", text)


if __name__ == "__main__":
    unittest.main()
