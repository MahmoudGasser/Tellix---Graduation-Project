import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  ExclamationTriangleIcon, AcademicCapIcon, SparklesIcon,
  CheckBadgeIcon, ArrowPathIcon, DocumentTextIcon,
  BeakerIcon, BriefcaseIcon, ChartBarIcon, GlobeAltIcon,
  ArrowDownTrayIcon
} from "@heroicons/react/24/outline";
import { Sparkles, Menu, X } from "lucide-react";

// --- 1. TYPES & INTERFACES ---
interface SectionBlock {
  sectionKey: string;
  text: string;
  readingOrder?: number;
}

interface CvTemplate {
  pages: {
    blocks: SectionBlock[];
  }[];
}

interface TemplateDesign {
  name: string;
  wrapper: string;
  layout: "single" | "split" | "professional";
  primary: string;
  border: string;
  fontFamily?: string;
}

interface AiResponse {
  optimized_cv?: {
    name?: string;
    email?: string;
    phone?: string;
    location?: string; // Add this
    objective?: string;
    summary?: string;
    // Change these to allow both strings and arrays
    experience?: any;
    technical_skills?: any;
    projects?: any;
    education?: any;
    trainings_courses?: any;
    soft_skills?: any;
    languages?: any;
  };
  match_score?: number;
  resume_audit?: {
    score?: number;
    issues_found: string[];
    pro_tips: string[];
  };
  analysis_report?: {
    experience_refinements: {
      strong?: any[];
      medium?: any[];
      missing?: any[];
    };
    missing_critical_skills: string[];
  };
  interview_prep?: {
    learning_roadmap: {
      skill_to_learn: string;
      action_plan: string;
      interview_tip?: string;
    }[];
    suggested_title: string;
  };
  missing_sections?: {
    candidates: Array<{
      candidate_type: string;
      title: string;
      organization: string | null;
      date_start: string | null;
      date_end: string | null;
      description: string;
      status: string;
      malformed_reason: string | null;
    }>;
  };
}

// --- 2. CONFIGURATION ---
const SCHEMA_MAP: Record<string, string> = {
  "summary": "objective",
  "objective": "objective",
  "profile": "objective",
  "experience": "experience",
  "work experience": "experience",
  "technical_skills": "technical_skills",
  "skills": "technical_skills",
  "projects": "projects",
  "education": "education",
};

const TEMPLATE_DESIGNS: Record<string, TemplateDesign> = {
  "Cream": { name: "Classic Cream", wrapper: "bg-[#FFF9F1] p-12 font-serif min-h-[1120px] shadow-inner", layout: "single", primary: "text-amber-900", border: "border-amber-200" },
  "Modern": { name: "Modern Sidebar", wrapper: "bg-white flex min-h-[1120px] font-sans shadow-inner", layout: "split", primary: "text-purple-700", border: "border-purple-100" },
  "Professional": { name: "Professional Times", wrapper: "bg-white p-[20mm] min-h-[297mm] w-full font-serif leading-relaxed text-[#1a1a1a]", layout: "professional", primary: "text-black border-b-2 border-black pb-1 mb-4", border: "border-gray-800", fontFamily: "'Times New Roman', serif" }
};

const MOCK_CV_DATA: CvTemplate = {
  pages: [{
    blocks: [
      { sectionKey: "Summary", text: "Motivated Full Stack Developer with experience in .NET and React." },
      { sectionKey: "Experience", text: "Software Intern at Tellix (2025)\n- Developed RESTful APIs." },
      { sectionKey: "Skills", text: "C#, JavaScript, React, SQL Server" },
      { sectionKey: "Projects", text: "CV Maker Project: AI-driven resume optimization." },
      { sectionKey: "Education", text: "B.Sc Computer Science, Ain Shams University" }
    ]
  }]
};

// --- 3. HELPERS ---

const injectAiContent = (originalCv: CvTemplate, aiOptimized: any): CvTemplate => {
  const updated = JSON.parse(JSON.stringify(originalCv));
  updated.pages[0].blocks = updated.pages[0].blocks.map((block: SectionBlock) => {
    const internalKey = SCHEMA_MAP[block.sectionKey.toLowerCase()];

    if (internalKey === "objective" && aiOptimized.summary) return { ...block, text: aiOptimized.summary };

    if (internalKey === "experience" && Array.isArray(aiOptimized.experience)) {
      return { ...block, text: aiOptimized.experience.map((e: any) => `${e.title} at ${e.company_name}\n${e.description}`).join('\n\n') };
    }

    if (internalKey === "technical_skills" && Array.isArray(aiOptimized.technical_skills)) {
      return { ...block, text: aiOptimized.technical_skills.join(", ") };
    }

    if (internalKey === "projects" && Array.isArray(aiOptimized.projects)) {
      return { ...block, text: aiOptimized.projects.map((p: any) => `${p.project_name}\n${p.description}`).join('\n\n') };
    }

    if (internalKey === "education" && Array.isArray(aiOptimized.education)) {
      return { ...block, text: aiOptimized.education.map((e: any) => `${e.degree} at ${e.university_name}`).join('\n\n') };
    }

    return block;
  });
  return updated;
};

// --- 4. SUB-COMPONENTS ---

function NavBtn({ id, icon, label, active, set, badge, type = "default" }: any) {
  const isActive = active === id;
  const badgeColor = type === "error" ? "bg-red-100 text-red-600" : "bg-blue-100 text-blue-900";

  return (
    <button
      onClick={() => set(id)}
      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs transition-all ${isActive ? "bg-blue-50 text-blue-900 font-bold shadow-sm" : "text-gray-500 hover:bg-gray-50"
        }`}
    >
      <div className="flex items-center gap-3">
        <span className={isActive ? "text-blue-900" : "text-gray-400"}>{icon}</span>
        {label}
      </div>
      {badge && badge > 0 ? <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${badgeColor}`}>{badge}</span> : null}
    </button>
  );
}

function CvTemplateRenderer({ template, design, aiData }: any) {
  const cv = aiData?.optimized_cv || {};

  const Section = ({ title, children, condition, isDark = false }: any) => {
    if (!condition || (Array.isArray(condition) && condition.length === 0)) return null;

    const headerColor = isDark ? "text-white border-slate-600" : `${design.primary} ${design.border}`;

    return (
      <div className="mb-6 text-left">
        <h4 className={`text-[10px] font-black uppercase tracking-widest border-b mb-2 pb-1 ${headerColor}`}>
          {title}
        </h4>
        {children}
      </div>
    );
  };

  const userName = cv.name || "YASMINE MOHAMED";

  // MODERN SPLIT LAYOUT
  if (design.layout === "split") {
    return (
      <div className={design.wrapper} style={{ fontFamily: design.fontFamily }}>
        <div className="w-1/3 bg-slate-900 text-slate-300 p-8 flex flex-col gap-2">
          <h1 className="text-2xl font-bold mb-2 uppercase tracking-tighter text-white border-b border-slate-700 pb-4">
            {userName}
          </h1>

          <div className="text-[10px] flex flex-col gap-1 mb-6">
            {cv.email && <span>{cv.email}</span>}
            {cv.phone_number && <span>{cv.phone_number}</span>}
            {cv.location && <span>{cv.location}</span>}
          </div>

          <Section title="Technical Skills" condition={cv.technical_skills} isDark={true}>
            {typeof cv.technical_skills === 'string' ? (
              <p className="text-[10px] leading-relaxed whitespace-pre-wrap">{cv.technical_skills}</p>
            ) : (
              <div className="flex flex-col gap-1">
                {cv.technical_skills?.map((skill: string, i: number) => (
                  <span key={i} className="text-[10px]">• {skill}</span>
                ))}
              </div>
            )}
          </Section>

          <Section title="Soft Skills" condition={cv.soft_skills} isDark={true}>
            <ul className="list-disc list-inside text-[10px]">
              {cv.soft_skills?.map((skill: string, i: number) => <li key={i}>{skill}</li>)}
            </ul>
          </Section>

          <Section title="Languages" condition={cv.languages} isDark={true}>
            <ul className="list-disc list-inside text-[10px]">
              {cv.languages?.map((lang: string, i: number) => <li key={i}>{lang}</li>)}
            </ul>
          </Section>

          <Section title="Education" condition={cv.education} isDark={true}>
            {typeof cv.education === 'string' ? (
              <p className="text-[10px] leading-relaxed whitespace-pre-wrap">{cv.education}</p>
            ) : (
              cv.education?.map((edu: any, i: number) => (
                <div key={i} className="mb-3">
                  <p className="font-bold text-[10px] text-white">{edu.university_name}</p>
                  <p className="text-[10px]">{edu.degree}</p>
                  <p className="text-[9px] text-slate-400">Grad: {edu.graduation_date}</p>
                </div>
              ))
            )}
          </Section>
        </div>

        <div className="w-2/3 p-10 bg-white">
          <Section title="Professional Summary" condition={cv.summary || cv.objective}>
            <p className="text-[10px] leading-relaxed text-gray-700 whitespace-pre-wrap">{cv.summary || cv.objective}</p>
          </Section>

          <Section title="Experience" condition={cv.experience}>
            {typeof cv.experience === 'string' ? (
              <p className="text-[10px] leading-relaxed text-gray-700 whitespace-pre-wrap">{cv.experience}</p>
            ) : (
              cv.experience?.map((exp: any, i: number) => (
                <div key={i} className="mb-4">
                  <div className="flex justify-between font-bold text-[11px]">
                    <span className="text-slate-900">{exp.company_name}</span>
                    <span className="text-gray-500">{exp.duration}</span>
                  </div>
                  <p className="italic text-[10px] text-gray-800">{exp.title}</p>
                  <p className="text-[10px] mt-1 text-gray-600 leading-snug">{exp.description}</p>
                </div>
              ))
            )}
          </Section>

          <Section title="Projects" condition={cv.projects}>
            {typeof cv.projects === 'string' ? (
              <p className="text-[10px] leading-relaxed text-gray-700 whitespace-pre-wrap">{cv.projects}</p>
            ) : (
              cv.projects?.map((proj: any, i: number) => (
                <div key={i} className="mb-3">
                  <div className="flex justify-between items-baseline">
                    <span className="font-bold text-[10px] text-slate-900">{proj.project_name}</span>
                    <span className="text-[9px] text-purple-600 font-medium">{proj.tools?.join(" | ")}</span>
                  </div>
                  <p className="text-[10px] text-gray-600 leading-tight">{proj.description}</p>
                </div>
              ))
            )}
          </Section>
        </div>
      </div>
    );
  }

  // SINGLE COLUMN LAYOUTS
  return (
    <div className={design.wrapper} style={{ fontFamily: design.fontFamily }}>
      <div className="text-center mb-8">
        <h1 className={`text-[22px] font-bold uppercase tracking-tighter ${design.primary}`}>
          {userName}
        </h1>
        <div className="text-[10px] mt-2 flex flex-wrap justify-center gap-3 text-gray-600 font-medium">
          {cv.email && <span>{cv.email}</span>}
          {cv.phone_number && <span>• {cv.phone_number}</span>}
          {cv.location && <span>• {cv.location}</span>}
          {cv.linkedin && <span>• LinkedIn</span>}
          {cv.github && <span>• GitHub</span>}
        </div>
      </div>

      <Section title="Professional Summary" condition={cv.summary || cv.objective}>
        <p className="text-[10px] leading-relaxed text-gray-700 whitespace-pre-wrap">{cv.summary || cv.objective}</p>
      </Section>

      <Section title="Experience" condition={cv.experience}>
        {typeof cv.experience === 'string' ? (
          <p className="text-[10px] leading-relaxed text-gray-700 whitespace-pre-wrap">{cv.experience}</p>
        ) : (
          cv.experience?.map((exp: any, i: number) => (
            <div key={i} className="mb-4">
              <div className="flex justify-between font-bold text-[11px]">
                <span className="text-gray-900">{exp.company_name}</span>
                <span className="text-gray-500">{exp.duration}</span>
              </div>
              <p className="italic text-[10px] text-gray-800">{exp.title}</p>
              <p className="text-[10px] mt-1 text-gray-600 leading-snug">{exp.description}</p>
            </div>
          ))
        )}
      </Section>

      <Section title="Projects" condition={cv.projects}>
        {typeof cv.projects === 'string' ? (
          <p className="text-[10px] leading-relaxed text-gray-700 whitespace-pre-wrap">{cv.projects}</p>
        ) : (
          cv.projects?.map((proj: any, i: number) => (
            <div key={i} className="mb-3">
              <div className="flex justify-between items-baseline">
                <span className="font-bold text-[10px] text-gray-900">{proj.project_name}</span>
                <span className="text-[9px] text-purple-600 font-medium">{proj.tools?.join(" | ")}</span>
              </div>
              <p className="text-[10px] text-gray-600 leading-tight">{proj.description}</p>
            </div>
          ))
        )}
      </Section>

      <Section title="Technical Skills" condition={cv.technical_skills}>
        {typeof cv.technical_skills === 'string' ? (
          <p className="text-[10px] leading-relaxed text-gray-700 whitespace-pre-wrap">{cv.technical_skills}</p>
        ) : (
          <div className="flex flex-wrap gap-x-3 gap-y-1">
            {cv.technical_skills?.map((skill: string, i: number) => (
              <span key={i} className="text-[10px] text-gray-700 underline decoration-gray-200 underline-offset-4">{skill}</span>
            ))}
          </div>
        )}
      </Section>

      <div className="grid grid-cols-2 gap-6 mt-4">
        <div>
          <Section title="Education" condition={cv.education}>
            {typeof cv.education === 'string' ? (
              <p className="text-[10px] leading-relaxed text-gray-700 whitespace-pre-wrap">{cv.education}</p>
            ) : (
              cv.education?.map((edu: any, i: number) => (
                <div key={i} className="mb-2">
                  <p className="font-bold text-[10px] text-gray-900">{edu.university_name}</p>
                  <p className="text-[10px]">{edu.degree} in {edu.specialization}</p>
                  <p className="text-[9px] text-gray-500">Grad: {edu.graduation_date} | GPA: {edu.GPA}</p>
                </div>
              ))
            )}
          </Section>
        </div>

        <div>
          <Section title="Languages" condition={cv.languages}>
            <ul className="list-disc list-inside text-[10px] text-gray-700">
              {cv.languages?.map((lang: string, i: number) => <li key={i}>{lang}</li>)}
            </ul>
          </Section>

          <Section title="Soft Skills" condition={cv.soft_skills}>
            <ul className="list-disc list-inside text-[10px] text-gray-700">
              {cv.soft_skills?.map((skill: string, i: number) => <li key={i}>{skill}</li>)}
            </ul>
          </Section>
        </div>
      </div>

      <Section title="Trainings" condition={cv.trainings_courses}>
        {typeof cv.trainings_courses === 'string' ? (
          <p className="text-[10px] leading-relaxed text-gray-700 whitespace-pre-wrap">{cv.trainings_courses}</p>
        ) : (
          cv.trainings_courses?.map((t: any, i: number) => (
            <div key={i} className="mb-2">
              <p className="font-bold text-[10px] text-gray-900">{t.title} - {t.institution}</p>
              <p className="text-[10px] text-gray-600">{t.description}</p>
            </div>
          ))
        )}
      </Section>
    </div>
  );
}

// --- 5. MAIN PAGE ---

export default function OptimizedCvPage() {
  const location = useLocation();
  const [data, setData] = useState<AiResponse | null>(null);
  const [editableCv, setEditableCv] = useState<CvTemplate>(MOCK_CV_DATA);
  const [loading, setLoading] = useState<boolean>(false);
  const [activeSection, setActiveSection] = useState<string>("objective");
  const [selectedTemplate, setSelectedTemplate] = useState<string>("Cream");
  const [status, setStatus] = useState<string>("");

  useEffect(() => {
    const savedCv = localStorage.getItem("cvTemplate");
    const savedJd = localStorage.getItem("jobDescription");
    const rawPdfFile = location.state?.cvFile;

    if (savedCv && savedJd) {
      handleOptimization(JSON.parse(savedCv), savedJd, rawPdfFile);
    }
  }, []);
  const handleOptimization = async (cvLayout: CvTemplate, jdRawText: string, pdfFile?: File) => {
    setLoading(true);

    const JD_PARSER_URL = "https://mascot-bunkhouse-emphatic.ngrok-free.dev";
    const CV_PARSER_URL = "https://glossemic-natasha-nonfrosting.ngrok-free.dev";
    const OPTIMIZER_URL = "https://cleruchial-braggartly-tabitha.ngrok-free.dev";

    try {
      // ---------------------------------------------------------
      // STEP 1: JD API (Form-urlencoded & /parse-jd)
      // ---------------------------------------------------------
      setStatus("Analyzing Job Description...");
      const jdRes = await fetch(`${JD_PARSER_URL}/parse-jd`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "ngrok-skip-browser-warning": "true"
        },
        body: new URLSearchParams({ jd_text: jdRawText })
      });

      if (!jdRes.ok) throw new Error(`JD API Error: ${await jdRes.text()}`);
      const jdData = await jdRes.json();

      // ---------------------------------------------------------
      // STEP 2: CV API (/parse)
      // ---------------------------------------------------------
      setStatus("Parsing CV Document...");
      let cvData;
      let cvRes;

      if (pdfFile) {
        const formData = new FormData();
        formData.append("file", pdfFile);

        cvRes = await fetch(`${CV_PARSER_URL}/parse`, {
          method: "POST",
          headers: { "ngrok-skip-browser-warning": "true" },
          body: formData
        });
      } else {
        cvRes = await fetch(`${CV_PARSER_URL}/parse`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "ngrok-skip-browser-warning": "true" },
          body: JSON.stringify({ cvTemplate: cvLayout })
        });
      }

      if (!cvRes.ok) throw new Error(`CV API Error: ${await cvRes.text()}`);
      cvData = await cvRes.json();

      // ---------------------------------------------------------
      // STEP 3: OPTIMIZER API
      // ---------------------------------------------------------
      setStatus("Generating AI Optimization...");
      const optRes = await fetch(`${OPTIMIZER_URL}/optimize`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "ngrok-skip-browser-warning": "true" },
        body: JSON.stringify({
          cv: cvData.parsed_cv || cvData,
          jd: jdData.parsed_jd || jdData
        })
      });

      if (!optRes.ok) throw new Error(`Optimizer API Error: ${await optRes.text()}`);

      const rawResult = await optRes.json();
      console.log("🛑 RAW API RESPONSE:", rawResult);

      // --- CRITICAL FIX: Handle Stringified JSON Responses ---
      let finalResult = rawResult;
      if (typeof rawResult === 'string') {
        try {
          // Removes potential Markdown backticks if the AI added them
          const cleanedString = rawResult.replace(/```json|```/g, "").trim();
          finalResult = JSON.parse(cleanedString);
          console.log("✅ SUCCESSFULLY PARSED AI STRING INTO OBJECT:", finalResult);
        } catch (e) {
          console.error("❌ Failed to parse AI response string:", e);
        }
      }

      // ---------------------------------------------------------
      // STEP 4: COMPLETION ENGINE API
      // ---------------------------------------------------------
      setStatus("Running Completion Engine...");

      const USE_MOCK_COMPLETION = false; // Set to false to call the real Completion Engine model

      if (USE_MOCK_COMPLETION) {
        await new Promise(resolve => setTimeout(resolve, 1000)); // simulate network delay
        finalResult.missing_sections = {
          candidates: [
            {
              "candidate_type": "award",
              "title": "ECPC 2025 Finalist Ranked 98th nationally",
              "organization": null,
              "date_start": null,
              "date_end": null,
              "description": "Ranked 98th nationally among competitive programming teams in Egypt.",
              "status": "valid",
              "malformed_reason": null
            },
            {
              "candidate_type": "skill",
              "title": "Solved 1000+ algorithmic problems",
              "organization": null,
              "date_start": null,
              "date_end": null,
              "description": "Solved 1000+ algorithmic problems across LeetCode and Codeforces, specializing in Data Structures, Graph Algorithms, and Dynamic Programming.",
              "status": "valid",
              "malformed_reason": null
            },
            {
              "candidate_type": "activity",
              "title": "Competitive Programming Participant",
              "organization": "Alextreme",
              "date_start": null,
              "date_end": null,
              "description": "Participant in Competitive Programming, attended ACM training camps focusing on advanced algorithm design and optimization.",
              "status": "valid",
              "malformed_reason": null
            },
            {
              "candidate_type": "education",
              "title": "Academic Excellence",
              "organization": null,
              "date_start": null,
              "date_end": null,
              "description": "Achieved 9 A* grades in IGCSE examinations.",
              "status": "valid",
              "malformed_reason": null
            }
          ]
        };
      } else {
        const completionFormData = new FormData();
        if (pdfFile) {
          completionFormData.append("cv_pdf", pdfFile);
        }
        // Pass the parsed CV output from the CV Parser
        completionFormData.append("cv_parser_json", JSON.stringify(cvData.parsed_cv || cvData));

        const COMPLETION_URL = "https://quickness-detail-uproar.ngrok-free.dev"; // TODO: UPDATE WITH REAL URL
        try {
          const completionRes = await fetch(`${COMPLETION_URL}/process`, {
            method: "POST",
            headers: { "ngrok-skip-browser-warning": "true" },
            body: completionFormData
          });
          const completionData = await completionRes.json();
          finalResult.missing_sections = {
            candidates: completionData.structured_candidates?.candidates || []
          };
        } catch (e) {
          console.error("Completion engine error:", e);
          finalResult.missing_sections = { candidates: [] };
        }
      }

      // ---------------------------------------------------------
      // SUCCESS: UPDATE UI STATE
      // ---------------------------------------------------------
      setStatus("Finalizing Results...");

      // Update global AI data state
      setData(finalResult);

      // Update the editable CV preview
      if (finalResult.optimized_cv) {
        const injectedCv = injectAiContent(cvLayout, finalResult.optimized_cv);
        setEditableCv(injectedCv);
      }

    } catch (err: any) {
      console.error("PIPELINE ERROR DETAILS:", err);
      setStatus("Error in Pipeline");

      if (err.name === "TypeError") {
        alert("Network Error: This is usually caused by CORS being blocked. Ensure CORSMiddleware is enabled in your Python apps.");
      } else {
        alert(`API Failed:\n\n${err.message}`);
      }
    } finally {
      setLoading(false);
      setStatus("");
    }
  };

  const updateText = (newText: any) => {
    // 1. Update the editable preview (for the CV visual template)
    const updatedCv = JSON.parse(JSON.stringify(editableCv));
    const targetBlock = updatedCv.pages[0].blocks.find((b: SectionBlock) => SCHEMA_MAP[b.sectionKey?.toLowerCase()] === activeSection);

    if (targetBlock) {
      targetBlock.text = Array.isArray(newText) ? newText.join(", ") : newText;
      setEditableCv(updatedCv);
    }

    if (data && data.optimized_cv) {
      const newData: AiResponse = { ...data };
      if (newData.optimized_cv) {
        const key = activeSection === "objective" ? "summary" : activeSection;

        if (["experience", "projects", "education", "trainings_courses"].includes(activeSection) && typeof newText === 'string') {
          try {
            (newData.optimized_cv as any)[key] = JSON.parse(newText);
          } catch (e) {
            (newData.optimized_cv as any)[key] = newText;
          }
        } else {
          (newData.optimized_cv as any)[key] = newText;
        }
      }
      setData(newData);
    }
  };

  const handleExport = async (format: "pdf" | "word") => {
    const element = document.getElementById("cv-export-container");
    if (!element) return alert("CV is not ready to export yet.");

    try {
      setStatus(`Generating ${format.toUpperCase()}...`);

      const response = await fetch(`http://localhost:4000/export/${format}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ html: element.innerHTML, css: "" })
      });

      if (!response.ok) throw new Error("Export failed");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Optimized_CV.${format === "word" ? "docx" : "pdf"}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

    } catch (err) {
      console.error(err);
      alert("Export failed. Make sure your Express server is running on port 4000.");
    } finally {
      setStatus("");
    }
  };

  return (
    <div className="flex h-screen w-screen bg-[#F3F4F6] overflow-hidden fixed inset-0 font-sans">

      {/* SIDEBAR */}
      <aside className="w-64 bg-white border-r flex flex-col shadow-sm z-30">
        <div className="p-4 border-b flex items-center justify-between">
          <div className="flex items-center gap-2">
            {/* Logo */}
            <div className="flex items-center gap-2 cursor-pointer select-none">
              <div className="w-10 h-10 bg-blue-900 rounded-lg flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">Tellix</span>
            </div>
          </div>
          {data?.match_score ? (
            <div className="bg-green-100 text-green-700 px-2 py-1 rounded-md text-[10px] font-black border border-green-200">
              {Math.round(data.match_score * 100)}%
            </div>
          ) : null}
        </div>
        <nav className="flex-1 p-2 space-y-4 overflow-y-auto">
          <div>
            <p className="text-[10px] font-black text-gray-400 uppercase px-3 mb-2 tracking-widest">Personal Info</p>
            <NavBtn id="name" icon={<GlobeAltIcon className="w-5 h-5" />} label="Name" active={activeSection} set={setActiveSection} />
            <NavBtn id="email" icon={<GlobeAltIcon className="w-5 h-5" />} label="Email" active={activeSection} set={setActiveSection} />
            <NavBtn id="phone_number" icon={<GlobeAltIcon className="w-5 h-5" />} label="Phone" active={activeSection} set={setActiveSection} />
            <NavBtn id="location" icon={<GlobeAltIcon className="w-5 h-5" />} label="Location" active={activeSection} set={setActiveSection} />
          </div>
          <div>
            <p className="text-[10px] font-black text-gray-400 uppercase px-3 mb-2 tracking-widest">CV Content</p>
            <NavBtn id="objective" icon={<DocumentTextIcon className="w-5 h-5" />} label="Summary" active={activeSection} set={setActiveSection} />
            <NavBtn id="experience" icon={<BriefcaseIcon className="w-5 h-5" />} label="Experience" active={activeSection} set={setActiveSection} />
            <NavBtn id="technical_skills" icon={<BeakerIcon className="w-5 h-5" />} label="Tech Skills" active={activeSection} set={setActiveSection} />
            <NavBtn id="soft_skills" icon={<SparklesIcon className="w-5 h-5" />} label="Soft Skills" active={activeSection} set={setActiveSection} />
            <NavBtn id="projects" icon={<ChartBarIcon className="w-5 h-5" />} label="Projects" active={activeSection} set={setActiveSection} />
            <NavBtn id="education" icon={<AcademicCapIcon className="w-5 h-5" />} label="Education" active={activeSection} set={setActiveSection} />
            <NavBtn id="trainings_courses" icon={<CheckBadgeIcon className="w-5 h-5" />} label="Training" active={activeSection} set={setActiveSection} />
            <NavBtn id="languages" icon={<GlobeAltIcon className="w-5 h-5" />} label="Languages" active={activeSection} set={setActiveSection} />
          </div>
          <div>
            <p className="text-[10px] font-black text-gray-400 uppercase px-3 mb-2 tracking-widest">AI Insights</p>
            <NavBtn id="audit" icon={<CheckBadgeIcon className="w-5 h-5" />} label="Resume Audit" active={activeSection} set={setActiveSection} badge={data?.resume_audit?.issues_found?.length} type="error" />
            <NavBtn id="refinements" icon={<ChartBarIcon className="w-5 h-5" />} label="Refinements" active={activeSection} set={setActiveSection} />
            <NavBtn id="missing_skills" icon={<ExclamationTriangleIcon className="w-5 h-5" />} label="Missing Skills" active={activeSection} set={setActiveSection} badge={data?.analysis_report?.missing_critical_skills?.length} type="error" />
            <NavBtn id="missing_sections" icon={<SparklesIcon className="w-5 h-5" />} label="Missing Sections" active={activeSection} set={setActiveSection} badge={data?.missing_sections?.candidates?.length} type="error" />
            <NavBtn id="roadmap" icon={<AcademicCapIcon className="w-5 h-5" />} label="Roadmap" active={activeSection} set={setActiveSection} />
          </div>
        </nav>
      </aside>

      {/* EDITOR / INSIGHTS PANEL */}
      <section className="w-[450px] bg-white border-r flex flex-col shadow-xl z-20">
        <div className="px-5 py-3.5 border-b bg-white flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-blue-900 flex items-center justify-center shrink-0">
            <SparklesIcon className="w-3.5 h-3.5 text-white" />
          </div>
          <h2 className="font-bold text-gray-900 text-sm uppercase tracking-wide">
            {activeSection.replace(/_/g, " ")}
          </h2>
        </div>
        <div className="flex-1 p-6 overflow-y-auto">

          {/* 1. SINGLE LINE INPUTS (Name, Email, etc) */}
          {["name", "email", "phone_number", "location"].includes(activeSection) && (
            <input
              className="w-full p-4 border rounded-xl text-sm focus:ring-2 focus:ring-purple-500 outline-none border-gray-200"
              value={(data?.optimized_cv as any)?.[activeSection] || ""}
              onChange={(e) => updateText(e.target.value)}
            />
          )}

          {/* 2. COMPLEX OBJECTS (Experience, Projects, Education, Training) */}
          {["summary", "objective", "experience", "projects", "education", "trainings_courses"].includes(activeSection) && (
            <textarea
              className="w-full h-[500px] p-4 border rounded-2xl text-xs font-mono leading-relaxed focus:ring-2 focus:ring-purple-500 outline-none border-gray-200 shadow-inner"
              value={
                typeof (data?.optimized_cv as any)?.[activeSection === "objective" ? "summary" : activeSection] === 'object'
                  ? JSON.stringify((data?.optimized_cv as any)?.[activeSection === "objective" ? "summary" : activeSection], null, 2)
                  : (data?.optimized_cv as any)?.[activeSection === "objective" ? "summary" : activeSection] || ""
              }
              onChange={(e) => updateText(e.target.value)}
            />
          )}

          {/* 3. COMMA SEPARATED LISTS (Skills, Languages) */}
          {["technical_skills", "soft_skills", "languages"].includes(activeSection) && (
            <textarea
              className="w-full h-64 p-4 border rounded-2xl text-sm focus:ring-2 focus:ring-blue-500 outline-none border-gray-200 shadow-inner"
              placeholder="Separate items with commas..."
              value={
                Array.isArray((data?.optimized_cv as any)?.[activeSection])
                  ? (data?.optimized_cv as any)[activeSection].join(", ")
                  : ""
              }
              onChange={(e) => updateText(e.target.value.split(",").map(s => s.trim()))}
            />
          )}

          {/* AI INSIGHTS TABS */}
          {activeSection === "audit" && data?.resume_audit && (
            <div className="space-y-4">
              {data.resume_audit.issues_found?.map((err, i) => (
                <div key={i} className="flex gap-3 p-3 bg-red-50 border-l-4 border-red-500 rounded text-xs text-red-700 font-medium">
                  <ExclamationTriangleIcon className="w-5 h-5 shrink-0" /> {err}
                </div>
              ))}
              {data.resume_audit.pro_tips?.map((tip, i) => (
                <div key={i} className="flex gap-3 p-3 bg-blue-50 border-l-4 border-blue-500 rounded text-xs text-blue-800 font-medium">
                  <SparklesIcon className="w-5 h-5 shrink-0" /> {tip}
                </div>
              ))}
            </div>
          )}

          {activeSection === "refinements" && data?.analysis_report && (
            <div className="space-y-4">
              {data.analysis_report.experience_refinements?.strong?.map((ref: any, i: number) => (
                <div key={`strong-${i}`} className="p-4 border rounded-xl bg-gray-50">
                  <p className="text-xs font-bold text-blue-700">Strong Point</p>
                  <p className="text-[11px] text-gray-600 italic mt-1">"{ref.responsibility}"</p>
                </div>
              ))}
              {data.analysis_report.experience_refinements?.missing?.map((ref: any, i: number) => (
                <div key={`missing-${i}`} className="p-4 border border-dashed border-orange-300 rounded-xl bg-orange-50">
                  <p className="text-xs font-bold text-orange-700">Missing Responsibility</p>
                  <p className="text-[11px] text-gray-700 mt-1">{ref.responsibility}</p>
                </div>
              ))}
            </div>
          )}

          {activeSection === "missing_skills" && (
            <div className="space-y-4">
              {data?.analysis_report?.missing_critical_skills?.map((skill: string, i: number) => (
                <div key={i} className="bg-red-50 text-red-700 border border-red-200 px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 shadow-sm">
                  <ExclamationTriangleIcon className="w-4 h-4" /> {skill}
                </div>
              ))}
            </div>
          )}

          {activeSection === "roadmap" && data?.interview_prep && (
            <div className="space-y-6">
              {data.interview_prep.learning_roadmap?.map((step: any, i: number) => (
                <div key={i} className="relative pl-6 border-l-2 border-blue-200 py-2">
                  <div className="absolute -left-[9px] top-4 w-4 h-4 bg-blue-600 rounded-full border-4 border-white shadow-sm" />
                  <p className="text-xs font-bold text-gray-900">{step.skill_to_learn}</p>
                  <p className="text-[11px] text-gray-600 mt-1">{step.action_plan}</p>
                </div>
              ))}
            </div>
          )}

          {activeSection === "missing_sections" && data?.missing_sections?.candidates && (
            <div className="space-y-4">
              {data.missing_sections.candidates.map((candidate: any, i: number) => (
                <div key={i} className="p-4 border border-blue-200 rounded-xl bg-blue-50/50">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 text-[10px] font-bold rounded-md uppercase tracking-wider">
                      {candidate.candidate_type}
                    </span>
                    {candidate.status === "valid" && (
                      <span className="px-2 py-1 bg-green-100 text-green-800 text-[10px] font-bold rounded-md uppercase tracking-wider">
                        Valid
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-bold text-gray-900">{candidate.title}</p>
                  {candidate.organization && <p className="text-[11px] font-medium text-gray-600 mt-1">{candidate.organization}</p>}
                  <p className="text-[11px] text-gray-700 mt-2 leading-relaxed">{candidate.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* PREVIEW AREA */}
      <main className="flex-1 bg-gray-300 flex flex-col overflow-hidden">
        <div className="h-14 bg-white border-b px-5 flex items-center justify-between shadow-sm z-10">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-sm font-bold text-gray-800">
              <div className="w-7 h-7 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center">
                <GlobeAltIcon className="w-4 h-4 text-blue-900" />
              </div>
              Preview
            </div>
            <div className="w-px h-4 bg-gray-200" />
            <select
              className="text-xs font-semibold text-gray-700 bg-gray-50 border border-gray-200
                        rounded-lg px-3 py-1.5 outline-none hover:border-blue-300
                        focus:ring-2 focus:ring-blue-100 transition-all cursor-pointer"
              value={selectedTemplate}
              onChange={(e) => setSelectedTemplate(e.target.value)}
            >
              {Object.keys(TEMPLATE_DESIGNS).map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleExport("word")}
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200
                        text-xs font-bold text-gray-700 bg-white hover:bg-gray-50
                        hover:border-blue-300 hover:text-blue-900 transition-all active:scale-95"
            >
              <DocumentTextIcon className="w-4 h-4" />
              Docx
            </button>
            <button
              onClick={() => handleExport("pdf")}
              className="flex items-center gap-2 px-4 py-2 rounded-xl
                        text-xs font-bold text-white bg-blue-900
                        hover:bg-blue-800 shadow-sm shadow-blue-200
                        transition-all active:scale-95"
            >
              <ArrowDownTrayIcon className="w-4 h-4" />
              PDF
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-12">
          <div className="max-w-[850px] mx-auto shadow-2xl bg-white">
            {loading ? (
              <div className="min-h-[1120px] flex flex-col items-center justify-center text-blue-900 font-bold gap-4">
                <ArrowPathIcon className="w-12 h-12 animate-spin" />
                <div className="text-center">
                  <p className="text-xl uppercase tracking-widest">Running AI Pipeline</p>
                  <p className="text-sm text-gray-500 font-medium mt-2 animate-pulse">{status}</p>
                </div>
              </div>
            ) : (
              <div id="cv-export-container">
                <CvTemplateRenderer aiData={data} template={editableCv} design={TEMPLATE_DESIGNS[selectedTemplate]} />
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

//---------------------------------------------------------------------