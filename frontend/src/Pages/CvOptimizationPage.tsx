// // CVOptimizationPage
// import { useEffect, useMemo, useRef, useState } from "react";
// import { AlertCircle, FileText, Loader2, Upload, WandSparkles, X } from "lucide-react";
// import Footer from "@/components/Footer";
// import { Button } from "@/components/ui/button";
// import CvPopTemplateViewer from "@/features/cv-optimization/components/CvPopTemplateViewer";
// import {
//   extractPdfTemplateAndContent,
//   extractJobDescriptionText // 1. Added this import
// } from "@/features/cv-optimization/services/cvOptimizationPipeline";
// import type { CvTemplateLayout, ParsedCvDocument } from "@/features/cv-optimization/types";
// import { useNavigate } from "react-router-dom";

// export default function CvOptimizationPage() {
//   const navigate = useNavigate();
//   const [cvFile, setCvFile] = useState<File | null>(null);
//   const [jdFile, setJdFile] = useState<File | null>(null);
//   const [jdTextInput, setJdTextInput] = useState("");

//   const [isPopupOpen, setIsPopupOpen] = useState(false);
//   const [isPreprocessingCv, setIsPreprocessingCv] = useState(false);
//   const [isProcessingData, setIsProcessingData] = useState(false); // 2. Added processing state
//   const [viewerTemplate, setViewerTemplate] = useState<CvTemplateLayout | null>(null);
//   const [parsedCvCache, setParsedCvCache] = useState<ParsedCvDocument | null>(null);
//   const [previewMode, setPreviewMode] = useState<"generated" | "overlay" | "image">("generated");
//   const [textDebugMode, setTextDebugMode] = useState<"normal" | "force-black" | "force-black-heavy">("normal");
//   const [error, setError] = useState<string | null>(null);
//   const preprocessingPromiseRef = useRef<Promise<ParsedCvDocument> | null>(null);
//   const preprocessRunIdRef = useRef(0);

//   const [viewport, setViewport] = useState({
//     width: window.innerWidth,
//     height: window.innerHeight,
//   });

//   // 3. Updated Optimization Logic to extract JD and pass the CV file
//   const handleOptimize = async () => {
//     if (!parsedCvCache) {
//       setError("CV layout is still being prepared.");
//       return;
//     }
    
//     setIsProcessingData(true);
//     setError(null);

//     try {
//       localStorage.setItem("cvTemplate", JSON.stringify(parsedCvCache.template));
      
//       // Extract JD text safely
//       let jdContent = jdTextInput.trim();
//       if (!jdContent && jdFile) {
//         jdContent = await extractJobDescriptionText(jdFile);
//       }
      
//       localStorage.setItem("jobDescription", jdContent);
      
//       // Navigate AND pass the raw cvFile via router state!
//       // The editor page can access this using: const { state } = useLocation(); const file = state?.cvFile;
//       navigate("/cv-optimization/editor", { state: { cvFile, jdFile } });
//     } catch (err) {
//       console.error(err);
//       setError("Failed to extract data. Please try again.");
//     } finally {
//       setIsProcessingData(false);
//     }
//   };

//   useEffect(() => {
//     const onResize = () => {
//       setViewport({ width: window.innerWidth, height: window.innerHeight });
//     };
//     window.addEventListener("resize", onResize);
//     return () => window.removeEventListener("resize", onResize);
//   }, []);

//   useEffect(() => {
//     if (!isPopupOpen) return;
//     const previous = document.body.style.overflow;
//     document.body.style.overflow = "hidden";
//     return () => {
//       document.body.style.overflow = previous;
//     };
//   }, [isPopupOpen]);

//   const popupSize = useMemo(() => {
//     const maxWidth = Math.floor(viewport.width * 0.96);
//     const maxHeight = Math.floor(viewport.height * 0.92);

//     const bodyPadding = 4;
//     const chromeHeight = bodyPadding * 2;

//     const defaultRatio = 210 / 297;
//     const ratio = viewerTemplate?.pages[0]
//       ? viewerTemplate.pages[0].width / viewerTemplate.pages[0].height
//       : defaultRatio;

//     const maxContentHeight = Math.max(320, maxHeight - chromeHeight);
//     const maxContentWidth = Math.max(280, maxWidth - bodyPadding * 2);

//     const contentWidth = Math.min(maxContentWidth, maxContentHeight * ratio);
//     const contentHeight = contentWidth / ratio;

//     return {
//       width: Math.round(contentWidth + bodyPadding * 2),
//       height: Math.round(contentHeight + chromeHeight),
//     };
//   }, [viewerTemplate, viewport.height, viewport.width]);

//   const handleCvFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
//     setError(null);
//     const file = event.target.files?.[0] ?? null;

//     if (!file) {
//       setCvFile(null);
//       setParsedCvCache(null);
//       setViewerTemplate(null);
//       preprocessingPromiseRef.current = null;
//       setIsPreprocessingCv(false);
//       return;
//     }

//     const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
//     if (!isPdf) {
//       setError("CV upload supports PDF only.");
//       setCvFile(null);
//       setParsedCvCache(null);
//       setViewerTemplate(null);
//       preprocessingPromiseRef.current = null;
//       setIsPreprocessingCv(false);
//       return;
//     }

//     setCvFile(file);
//     setParsedCvCache(null);
//     setViewerTemplate(null);
//     setPreviewMode("generated");
//     setTextDebugMode("normal");

//     const runId = preprocessRunIdRef.current + 1;
//     preprocessRunIdRef.current = runId;
//     setIsPreprocessingCv(true);

//     const preprocessingPromise = extractPdfTemplateAndContent(file);
//     preprocessingPromiseRef.current = preprocessingPromise;

//     preprocessingPromise
//       .then((parsedCv) => {
//         if (preprocessRunIdRef.current !== runId) return;
//         setParsedCvCache(parsedCv);
//         setViewerTemplate(parsedCv.template);
//       })
//       .catch((err) => {
//         if (preprocessRunIdRef.current !== runId) return;
//         setError(err instanceof Error ? err.message : "Failed to process CV layout.");
//       })
//       .finally(() => {
//         if (preprocessRunIdRef.current !== runId) return;
//         setIsPreprocessingCv(false);
//       });
//   };

//   const handleJdFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
//     setError(null);
//     const file = event.target.files?.[0] ?? null;

//     if (!file) {
//       setJdFile(null);
//       return;
//     }

//     const lower = file.name.toLowerCase();
//     const supported =
//       lower.endsWith(".txt") ||
//       lower.endsWith(".md") ||
//       lower.endsWith(".docx") ||
//       lower.endsWith(".pdf");

//     if (!supported) {
//       setError("JD upload supports .txt, .md, .docx, or .pdf files.");
//       setJdFile(null);
//       return;
//     }

//     setJdFile(file);
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white flex">
//       <div className="flex-1 pt-20">
//         <div className="px-6 py-8 lg:px-12 lg:py-10 max-w-6xl mx-auto space-y-8">
//           <div className="text-center max-w-3xl mx-auto">
//             <h1 className="text-4xl font-bold text-gray-900 mb-3">CV Optimization</h1>
//             <p className="text-gray-600">Upload your CV and job description, then optimize content while preserving the original CV layout.</p>
//           </div>

//           {error && (
//             <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 flex items-start gap-2">
//               <AlertCircle className="w-4 h-4 mt-0.5" />
//               <span>{error}</span>
//             </div>
//           )}

//           <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//             <div className="bg-white border border-gray-200 rounded-2xl p-6 min-h-[360px] lg:aspect-square flex flex-col">
//               <h2 className="text-lg font-semibold text-gray-900 mb-4">Upload CV</h2>

//               <label className="flex-1 border-2 border-dashed border-gray-300 hover:border-blue-400 rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer">
//                 <Upload className="w-10 h-10 text-blue-900 mb-3" />
//                 <p className="text-sm font-medium text-gray-700">Drop CV PDF here or click to browse</p>
//                 <p className="text-xs text-gray-500 mt-1">PDF only</p>
//                 <input type="file" accept=".pdf" className="hidden" onChange={handleCvFileChange} />
//               </label>

//               {cvFile && (
//                 <div className="mt-4 text-sm text-gray-700 flex items-center gap-2">
//                   <FileText className="w-4 h-4" />
//                   <span className="truncate">{cvFile.name}</span>
//                 </div>
//               )}

//               {/* 4. Updated Button to show processing state safely */}
//               <Button
//                 className="mt-4 bg-blue-900 hover:bg-blue-800 w-full"
//                 onClick={handleOptimize}
//                 disabled={isPreprocessingCv || isProcessingData || !parsedCvCache}
//               >
//                 {(isPreprocessingCv || isProcessingData) ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <WandSparkles className="w-4 h-4 mr-2" />}
//                 {isPreprocessingCv ? "Preparing Layout..." : isProcessingData ? "Processing..." : "Optimize"}
//               </Button>
//             </div>

//             <div className="bg-white border border-gray-200 rounded-2xl p-6 min-h-[360px] lg:aspect-square flex flex-col">
//               <h2 className="text-lg font-semibold text-gray-900 mb-4">Job Description</h2>

//               <label className="inline-flex w-fit items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 hover:border-blue-300 cursor-pointer">
//                 <Upload className="w-4 h-4" />
//                 Upload JD File
//                 <input type="file" accept=".txt,.md,.docx,.pdf" className="hidden" onChange={handleJdFileChange} />
//               </label>

//               {jdFile && <p className="text-xs text-gray-500 mt-2">Selected file: {jdFile.name}</p>}

//               <textarea
//                 placeholder="Paste the job description here..."
//                 value={jdTextInput}
//                 onChange={(event) => setJdTextInput(event.target.value)}
//                 className="mt-4 flex-1 min-h-[220px] border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
//               />
//             </div>
//           </section>
//         </div>

//         <Footer />
//       </div>

//       {isPopupOpen && (
//         <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
//           <div
//             className="bg-white rounded-2xl border border-gray-200 shadow-2xl overflow-hidden flex flex-col"
//             style={{
//               width: popupSize.width,
//               height: popupSize.height,
//               maxWidth: "96vw",
//               maxHeight: "92vh",
//             }}
//           >
//             <div className="relative flex-1 overflow-y-auto overflow-x-hidden hide-scrollbar p-0 bg-white">
//               <div className="sticky top-0 z-20 flex items-center gap-2 border-b border-gray-200 bg-white/95 px-3 py-2 backdrop-blur">
//                 <Button
//                   type="button"
//                   variant="outline"
//                   className="h-8"
//                   onClick={() => setPreviewMode("generated")}
//                   disabled={previewMode === "generated"}
//                 >
//                   Generated
//                 </Button>
//                 <Button
//                   type="button"
//                   variant="outline"
//                   className="h-8"
//                   onClick={() => setPreviewMode("overlay")}
//                   disabled={previewMode === "overlay"}
//                 >
//                   Debug overlay
//                 </Button>
//                 <Button
//                   type="button"
//                   variant="outline"
//                   className="h-8"
//                   onClick={() => setPreviewMode("image")}
//                   disabled={previewMode === "image"}
//                 >
//                   PDF image
//                 </Button>
//                 <div className="ml-auto flex items-center gap-2">
//                   <Button
//                     type="button"
//                     variant="outline"
//                     className="h-8"
//                     onClick={() => setTextDebugMode("normal")}
//                     disabled={textDebugMode === "normal"}
//                   >
//                     Text normal
//                   </Button>
//                   <Button
//                     type="button"
//                     variant="outline"
//                     className="h-8"
//                     onClick={() => setTextDebugMode("force-black")}
//                     disabled={textDebugMode === "force-black"}
//                   >
//                     Force black
//                   </Button>
//                   <Button
//                     type="button"
//                     variant="outline"
//                     className="h-8"
//                     onClick={() => setTextDebugMode("force-black-heavy")}
//                     disabled={textDebugMode === "force-black-heavy"}
//                   >
//                     Black + heavier
//                   </Button>
//                 </div>
//               </div>
//               <button
//                 className="absolute top-1 right-1 z-20 rounded-md p-2 text-gray-500 hover:text-gray-900 hover:bg-white/95"
//                 onClick={() => setIsPopupOpen(false)}
//                 aria-label="Close"
//               >
//                 <X className="w-5 h-5" />
//               </button>
//               {viewerTemplate ? (
//                 <CvPopTemplateViewer
//                   title=""
//                   template={viewerTemplate}
//                   mode={previewMode}
//                   textDebugMode={textDebugMode}
//                 />
//               ) : (
//                 <div className="h-full flex items-center justify-center text-sm text-gray-500">Preparing CV preview...</div>
//               )}
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

//==========================================================================================
// CvOptimizationPage
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle, AlignLeft, ArrowRight, FileText,
  Loader2, Upload, WandSparkles, X, Sparkles, ScanSearch,
} from "lucide-react";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import CvPopTemplateViewer from "@/features/cv-optimization/components/CvPopTemplateViewer";
import {
  extractPdfTemplateAndContent,
  extractJobDescriptionText,
} from "@/features/cv-optimization/services/cvOptimizationPipeline";
import type { CvTemplateLayout, ParsedCvDocument } from "@/features/cv-optimization/types";
import { useNavigate } from "react-router-dom";

export default function CvOptimizationPage() {
  const navigate = useNavigate();
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [jdFile, setJdFile] = useState<File | null>(null);
  const [jdTextInput, setJdTextInput] = useState("");
  const [isDraggingCv, setIsDraggingCv] = useState(false);

  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [isPreprocessingCv, setIsPreprocessingCv] = useState(false);
  const [isProcessingData, setIsProcessingData] = useState(false);
  const [viewerTemplate, setViewerTemplate] = useState<CvTemplateLayout | null>(null);
  const [parsedCvCache, setParsedCvCache] = useState<ParsedCvDocument | null>(null);
  const [previewMode, setPreviewMode] = useState<"generated" | "overlay" | "image">("generated");
  const [textDebugMode, setTextDebugMode] = useState<"normal" | "force-black" | "force-black-heavy">("normal");
  const [toast, setToast] = useState<string | null>(null);

  const preprocessingPromiseRef = useRef<Promise<ParsedCvDocument> | null>(null);
  const preprocessRunIdRef = useRef(0);
  const cvInputRef = useRef<HTMLInputElement>(null);

  const [viewport, setViewport] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const handleOptimize = async () => {
    if (!parsedCvCache) {
      showToast("CV layout is still being prepared.");
      return;
    }

    setIsProcessingData(true);
    try {
      localStorage.setItem("cvTemplate", JSON.stringify(parsedCvCache.template));

      let jdContent = jdTextInput.trim();
      if (!jdContent && jdFile) {
        jdContent = await extractJobDescriptionText(jdFile);
      }

      localStorage.setItem("jobDescription", jdContent);
      navigate("/cv-optimization/editor", { state: { cvFile, jdFile } });
    } catch (err) {
      console.error(err);
      showToast("Failed to extract data. Please try again.");
    } finally {
      setIsProcessingData(false);
    }
  };

  useEffect(() => {
    const onResize = () => setViewport({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (!isPopupOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [isPopupOpen]);

  const popupSize = useMemo(() => {
    const maxWidth = Math.floor(viewport.width * 0.96);
    const maxHeight = Math.floor(viewport.height * 0.92);
    const bodyPadding = 4;
    const chromeHeight = bodyPadding * 2;
    const defaultRatio = 210 / 297;
    const ratio = viewerTemplate?.pages[0]
      ? viewerTemplate.pages[0].width / viewerTemplate.pages[0].height
      : defaultRatio;
    const maxContentHeight = Math.max(320, maxHeight - chromeHeight);
    const maxContentWidth = Math.max(280, maxWidth - bodyPadding * 2);
    const contentWidth = Math.min(maxContentWidth, maxContentHeight * ratio);
    const contentHeight = contentWidth / ratio;
    return {
      width: Math.round(contentWidth + bodyPadding * 2),
      height: Math.round(contentHeight + chromeHeight),
    };
  }, [viewerTemplate, viewport.height, viewport.width]);

  // ── CV file handling ──────────────────────────────────────────────────────

  const processCvFile = (file: File | null) => {
    if (!file) {
      setCvFile(null);
      setParsedCvCache(null);
      setViewerTemplate(null);
      preprocessingPromiseRef.current = null;
      setIsPreprocessingCv(false);
      return;
    }

    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      showToast("CV upload supports PDF only.");
      return;
    }

    setCvFile(file);
    setParsedCvCache(null);
    setViewerTemplate(null);
    setPreviewMode("generated");
    setTextDebugMode("normal");

    const runId = preprocessRunIdRef.current + 1;
    preprocessRunIdRef.current = runId;
    setIsPreprocessingCv(true);

    const preprocessingPromise = extractPdfTemplateAndContent(file);
    preprocessingPromiseRef.current = preprocessingPromise;

    preprocessingPromise
      .then((parsedCv) => {
        if (preprocessRunIdRef.current !== runId) return;
        setParsedCvCache(parsedCv);
        setViewerTemplate(parsedCv.template);
      })
      .catch((err) => {
        if (preprocessRunIdRef.current !== runId) return;
        showToast(err instanceof Error ? err.message : "Failed to process CV layout.");
      })
      .finally(() => {
        if (preprocessRunIdRef.current !== runId) return;
        setIsPreprocessingCv(false);
      });
  };

  const handleCvDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDraggingCv(true); };
  const handleCvDragLeave = () => setIsDraggingCv(false);
  const handleCvDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingCv(false);
    processCvFile(e.dataTransfer.files[0] ?? null);
  };
  const handleCvFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    processCvFile(e.target.files?.[0] ?? null);
  };

  const handleJdFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) { setJdFile(null); return; }

    const lower = file.name.toLowerCase();
    const supported =
      lower.endsWith(".txt") || lower.endsWith(".md") ||
      lower.endsWith(".docx") || lower.endsWith(".pdf");

    if (!supported) {
      showToast("JD upload supports .txt, .md, .docx, or .pdf files.");
      setJdFile(null);
      return;
    }

    setJdFile(file);
  };

  const isLoading = isPreprocessingCv || isProcessingData;
  const canOptimize = !!parsedCvCache && !isLoading;

  return (
    <div className="flex-1 flex flex-col bg-gray-50 w-full">
      <style>{`
        @keyframes fade-in-up {
          from { opacity: 0; transform: translate(-50%, 12px); }
          to   { opacity: 1; transform: translate(-50%, 0); }
        }
        .animate-fade-in { animation: fade-in-up 0.25s ease-out both; }
      `}</style>

      {/* ── Hero / upload section ── */}
      <section className="pt-10 pb-20 px-4 bg-gradient-to-br from-blue-50 via-slate-50 to-blue-100 w-full">
        <div className="container mx-auto text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/80 rounded-full mb-6 shadow-sm">
            <Sparkles className="w-4 h-4 text-blue-900" />
            <span className="text-sm font-medium text-gray-700">AI-Powered CV Optimization</span>
          </div>
          <h1 className="text-5xl font-serif font-bold mb-4 text-gray-900">CV Optimization</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Upload your CV and job description — our AI rewrites your content to pass ATS filters
            while preserving your original layout.
          </p>
        </div>

        <div className="container mx-auto max-w-4xl">
          <div className="grid md:grid-cols-2 gap-6 mb-8">

            {/* ── CV Upload Card ── */}
            <div
              onDragOver={handleCvDragOver}
              onDragLeave={handleCvDragLeave}
              onDrop={handleCvDrop}
              onClick={() => !cvFile && cvInputRef.current?.click()}
              className={`group relative rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer
                flex flex-col items-center justify-center text-center min-h-[280px] p-8 overflow-hidden shadow-sm
                ${isDraggingCv
                  ? "border-blue-500 bg-blue-50 scale-[1.01] shadow-md"
                  : cvFile
                  ? "border-blue-300 bg-blue-50/60 cursor-default shadow-md"
                  : "border-gray-200 bg-white hover:shadow-xl hover:-translate-y-1 hover:border-blue-300"}`}
            >
              {/* dot pattern */}
              <div
                className="absolute inset-0 opacity-[0.025] pointer-events-none"
                style={{ backgroundImage: "radial-gradient(circle, #1e3a8a 1px, transparent 1px)", backgroundSize: "20px 20px" }}
              />

              {/* card label */}
              <div className="absolute top-4 left-4 flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-blue-900" />
                <span className="text-xs font-semibold text-gray-400 tracking-widest uppercase">CV / Résumé</span>
              </div>

              {cvFile ? (
                <>
                  {/* preprocessing spinner overlay */}
                  {isPreprocessingCv && (
                    <div className="absolute inset-0 flex items-center justify-center bg-blue-50/80 rounded-2xl z-10">
                      <Loader2 className="w-6 h-6 animate-spin text-blue-900" />
                      <span className="ml-2 text-sm text-blue-900 font-medium">Preparing layout…</span>
                    </div>
                  )}
                  <div className="w-14 h-14 rounded-2xl bg-blue-100 flex items-center justify-center mb-4 shadow-sm">
                    <FileText className="w-7 h-7 text-blue-900" />
                  </div>
                  <p className="font-semibold text-gray-800 text-sm max-w-[220px] truncate">{cvFile.name}</p>
                  <p className="text-xs text-gray-400 mt-1">{(cvFile.size / 1024).toFixed(0)} KB</p>
                  <button
                    onClick={(e) => { e.stopPropagation(); processCvFile(null); }}
                    className="mt-4 flex items-center gap-1.5 text-xs text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" /> Remove file
                  </button>
                </>
              ) : (
                <>
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 transition-colors
                    ${isDraggingCv ? "bg-blue-900" : "bg-gray-100 group-hover:bg-blue-100"}`}>
                    <Upload className={`w-7 h-7 transition-colors
                      ${isDraggingCv ? "text-white" : "text-gray-400 group-hover:text-blue-900"}`} />
                  </div>
                  <p className="font-semibold text-gray-800 mb-1">Upload your CV</p>
                  <p className="text-sm text-gray-500 mb-4">Drag & drop or click to browse</p>
                  <span className="text-xs bg-gray-100 text-gray-500 px-3 py-1.5 rounded-full font-medium">
                    PDF only · max 10 MB
                  </span>
                </>
              )}
              <input ref={cvInputRef} type="file" accept=".pdf" className="hidden" onChange={handleCvFileChange} />
            </div>

            {/* ── Job Description Card ── */}
            <div
              onClick={() => (document.getElementById("jd-textarea") as HTMLTextAreaElement)?.focus()}
              className={`group relative rounded-2xl border-2 border-dashed transition-all duration-300 cursor-text
                flex flex-col min-h-[280px] p-8 overflow-hidden shadow-sm
                ${jdTextInput.length > 0 || jdFile
                  ? "border-blue-300 bg-blue-50/60 shadow-md"
                  : "border-gray-200 bg-white hover:shadow-xl hover:-translate-y-1 hover:border-blue-300"}`}
            >
              {/* dot pattern */}
              <div
                className="absolute inset-0 opacity-[0.025] pointer-events-none"
                style={{ backgroundImage: "radial-gradient(circle, #1e3a8a 1px, transparent 1px)", backgroundSize: "20px 20px" }}
              />

              {/* card label */}
              <div className="absolute top-4 left-4 flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-blue-900" />
                <span className="text-xs font-semibold text-gray-400 tracking-widest uppercase">Job Description</span>
              </div>

              {/* JD file upload button — top right */}
              <div className="absolute top-3 right-3 z-10">
                <label className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5
                  text-xs text-gray-600 hover:border-blue-300 hover:text-blue-900 cursor-pointer transition-colors shadow-sm">
                  <Upload className="w-3.5 h-3.5" />
                  {jdFile ? jdFile.name.slice(0, 14) + "…" : "Upload file"}
                  <input type="file" accept=".txt,.md,.docx,.pdf" className="hidden" onChange={handleJdFileChange} />
                </label>
              </div>

              {jdTextInput.length === 0 && !jdFile ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center">
                  <div className="w-14 h-14 rounded-2xl bg-gray-100 group-hover:bg-blue-100 flex items-center justify-center mb-4 shadow-sm transition-colors">
                    <AlignLeft className="w-7 h-7 text-gray-400 group-hover:text-blue-900 transition-colors" />
                  </div>
                  <p className="font-semibold text-gray-800 mb-1">Paste job description</p>
                  <p className="text-sm text-gray-500">Click and start typing or paste</p>
                  <textarea
                    id="jd-textarea"
                    value={jdTextInput}
                    onChange={(e) => setJdTextInput(e.target.value)}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-text resize-none focus:outline-none"
                  />
                </div>
              ) : (
                <div className="relative z-10 flex flex-col flex-1 mt-6">
                  <textarea
                    id="jd-textarea"
                    value={jdTextInput}
                    onChange={(e) => setJdTextInput(e.target.value)}
                    placeholder={jdFile ? "Or paste additional notes here…" : "Paste the job description here…"}
                    className="flex-1 w-full resize-none bg-transparent text-sm text-gray-700 focus:outline-none leading-relaxed"
                    style={{ minHeight: "200px" }}
                  />
                  <div className="flex items-center justify-between mt-1">
                    {jdFile && (
                      <div className="flex items-center gap-1.5 text-xs text-blue-700">
                        <FileText className="w-3.5 h-3.5" />
                        <span className="truncate max-w-[140px]">{jdFile.name}</span>
                        <button
                          onClick={(e) => { e.stopPropagation(); setJdFile(null); }}
                          className="text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                    <span className="text-xs text-gray-300 ml-auto">{jdTextInput.length} chars</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ── Optimize Button ── */}
          <div className="flex flex-col items-center gap-3">
            <Button
              size="lg"
              onClick={handleOptimize}
              disabled={!canOptimize}
              className="group gap-3 px-10 font-semibold text-base rounded-xl transition-all duration-200
                bg-blue-900 hover:bg-blue-800 text-white shadow-md hover:shadow-xl hover:-translate-y-0.5
                active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  {isPreprocessingCv ? "Preparing layout…" : "Processing…"}
                </>
              ) : (
                <>
                  <WandSparkles className="w-5 h-5" />
                  Optimize CV
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </>
              )}
            </Button>
            {isLoading && (
              <p className="text-sm text-gray-400 animate-pulse">
                {isPreprocessingCv
                  ? "Parsing CV layout — this may take a moment…"
                  : "Extracting job requirements…"}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="py-10 px-4 bg-gradient-to-br from-blue-900 to-blue-800 text-white">
        <div className="container mx-auto text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-3">How CV Optimization Works</h2>
          <p className="text-base text-blue-100 max-w-2xl mx-auto mb-7">
            Our AI rewrites your bullet points and summaries to match the job's keywords and
            requirements — without touching your formatting or design.
          </p>
          <div className="grid md:grid-cols-3 gap-8 max-w-3xl mx-auto">
            {[
              { step: "1", title: "Upload Your CV",       desc: "Drag & drop or select your PDF file." },
              { step: "2", title: "Add Job Description",  desc: "Paste or upload the target job posting." },
              { step: "3", title: "Get Optimized CV",     desc: "Download an ATS-ready CV with your original layout intact." },
            ].map(({ step, title, desc }) => (
              <div key={step} className="flex flex-col items-center text-center">
                <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center text-xl font-bold mb-3">
                  {step}
                </div>
                <h3 className="font-semibold mb-1">{title}</h3>
                <p className="text-blue-100 text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />

      {/* ── Toast ── */}
      {toast && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3
          bg-gray-900 text-white text-sm font-medium px-5 py-3.5 rounded-2xl shadow-2xl animate-fade-in">
          <span className="w-2 h-2 rounded-full bg-red-400 shrink-0" />
          {toast}
        </div>
      )}

      {/* ── CV Preview Popup (debug) ── */}
      {isPopupOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div
            className="bg-white rounded-2xl border border-gray-200 shadow-2xl overflow-hidden flex flex-col"
            style={{ width: popupSize.width, height: popupSize.height, maxWidth: "96vw", maxHeight: "92vh" }}
          >
            <div className="relative flex-1 overflow-y-auto overflow-x-hidden hide-scrollbar p-0 bg-white">
              <div className="sticky top-0 z-20 flex items-center gap-2 border-b border-gray-200 bg-white/95 px-3 py-2 backdrop-blur">
                {(["generated", "overlay", "image"] as const).map((m) => (
                  <Button key={m} type="button" variant="outline" className="h-8"
                    onClick={() => setPreviewMode(m)} disabled={previewMode === m}>
                    {m === "generated" ? "Generated" : m === "overlay" ? "Debug overlay" : "PDF image"}
                  </Button>
                ))}
                <div className="ml-auto flex items-center gap-2">
                  {(["normal", "force-black", "force-black-heavy"] as const).map((m) => (
                    <Button key={m} type="button" variant="outline" className="h-8"
                      onClick={() => setTextDebugMode(m)} disabled={textDebugMode === m}>
                      {m === "normal" ? "Text normal" : m === "force-black" ? "Force black" : "Black + heavier"}
                    </Button>
                  ))}
                </div>
              </div>
              <button
                className="absolute top-1 right-1 z-20 rounded-md p-2 text-gray-500 hover:text-gray-900 hover:bg-white/95"
                onClick={() => setIsPopupOpen(false)} aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
              {viewerTemplate ? (
                <CvPopTemplateViewer title="" template={viewerTemplate} mode={previewMode} textDebugMode={textDebugMode} />
              ) : (
                <div className="h-full flex items-center justify-center text-sm text-gray-500">
                  Preparing CV preview…
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}