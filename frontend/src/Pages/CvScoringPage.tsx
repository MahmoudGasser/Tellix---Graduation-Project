// CVScoringPage
import { useState, useRef } from 'react';
import {
  Upload, FileText, X, Sparkles, ArrowRight,
  ScanSearch, AlignLeft, Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import Footer from '@/components/Footer';

// .NET Gateway base URL
const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'https://localhost:7240';

export default function CvScoringPage() {
  const [cvFile, setCvFile]                 = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [isDraggingCv, setIsDraggingCv]    = useState(false);
  const [isAnalyzing, setIsAnalyzing]      = useState(false);
  const [toast, setToast]                  = useState<string | null>(null);
  const cvInputRef = useRef<HTMLInputElement>(null);
  const navigate   = useNavigate();

  const handleCvDragOver  = (e: React.DragEvent) => { e.preventDefault(); setIsDraggingCv(true); };
  const handleCvDragLeave = () => setIsDraggingCv(false);
  const handleCvDrop = (e: React.DragEvent) => {
    e.preventDefault(); setIsDraggingCv(false);
    const file = e.dataTransfer.files[0];
    if (file) setCvFile(file);
  };
  const handleCvInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setCvFile(file);
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const handleAnalyze = async () => {
    if (!cvFile && !jobDescription.trim()) {
      showToast('Please upload your CV and add a job description to continue.');
      return;
    }
    if (!cvFile) { showToast('Please upload your CV before analyzing.'); return; }
    if (!jobDescription.trim()) { showToast('Please paste a job description before analyzing.'); return; }

    setIsAnalyzing(true);
    try {
      const formData = new FormData();
      formData.append('cv', cvFile);
      formData.append('jd_text', jobDescription.trim());

      const response = await fetch(`${API_BASE}/api/ats/analyze`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        showToast(errorData?.error ?? `Server error (${response.status}). Please try again.`);
        return;
      }

      const result = await response.json();
      navigate('/cv-scoring/results', { state: { result } });

    } catch (err) {
      console.error('ATS analysis error:', err);
      showToast('Network error — make sure the API gateway is running.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-gray-50 w-full">
      <style>{`
        @keyframes fade-in-up {
          from { opacity: 0; transform: translate(-50%, 12px); }
          to   { opacity: 1; transform: translate(-50%, 0); }
        }
        .animate-fade-in { animation: fade-in-up 0.25s ease-out both; }
      `}</style>

      <section className="pt-10 pb-20 px-4 bg-gradient-to-br from-blue-50 via-slate-50 to-blue-100 w-full">
        <div className="container mx-auto text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/80 rounded-full mb-6 shadow-sm">
            <Sparkles className="w-4 h-4 text-blue-900" />
            <span className="text-sm font-medium text-gray-700">AI-Powered ATS Analysis</span>
          </div>
          <h1 className="text-5xl font-serif font-bold mb-4 text-gray-900">ATS CV Scoring</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Upload your CV and paste the job description — our AI scores your match and tells you exactly what to improve.
          </p>
        </div>

        <div className="container mx-auto max-w-4xl">
          <div className="grid md:grid-cols-2 gap-6 mb-8">

            {/* CV Upload Card */}
            <div
              onDragOver={handleCvDragOver} onDragLeave={handleCvDragLeave} onDrop={handleCvDrop}
              onClick={() => !cvFile && cvInputRef.current?.click()}
              className={`group relative rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer
                flex flex-col items-center justify-center text-center min-h-[260px] p-8 overflow-hidden shadow-sm
                ${isDraggingCv ? 'border-blue-500 bg-blue-50 scale-[1.01] shadow-md'
                  : cvFile ? 'border-blue-300 bg-blue-50/60 cursor-default shadow-md'
                  : 'border-gray-200 bg-white hover:shadow-xl hover:-translate-y-1 hover:border-blue-300'}`}
            >
              <div className="absolute inset-0 opacity-[0.025] pointer-events-none"
                style={{ backgroundImage: 'radial-gradient(circle, #1e3a8a 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
              <div className="absolute top-4 left-4 flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-blue-900" />
                <span className="text-xs font-semibold text-gray-400 tracking-widest uppercase">CV / Résumé</span>
              </div>
              {cvFile ? (
                <>
                  <div className="w-14 h-14 rounded-2xl bg-blue-100 flex items-center justify-center mb-4 shadow-sm">
                    <FileText className="w-7 h-7 text-blue-900" />
                  </div>
                  <p className="font-semibold text-gray-800 text-sm max-w-[220px] truncate">{cvFile.name}</p>
                  <p className="text-xs text-gray-400 mt-1">{(cvFile.size / 1024).toFixed(0)} KB</p>
                  <button onClick={(e) => { e.stopPropagation(); setCvFile(null); }}
                    className="mt-4 flex items-center gap-1.5 text-xs text-gray-400 hover:text-red-500 transition-colors">
                    <X className="w-3.5 h-3.5" /> Remove file
                  </button>
                </>
              ) : (
                <>
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 transition-colors ${isDraggingCv ? 'bg-blue-900' : 'bg-gray-100 group-hover:bg-blue-100'}`}>
                    <Upload className={`w-7 h-7 transition-colors ${isDraggingCv ? 'text-white' : 'text-gray-400 group-hover:text-blue-900'}`} />
                  </div>
                  <p className="font-semibold text-gray-800 mb-1">Upload your CV</p>
                  <p className="text-sm text-gray-500 mb-4">Drag & drop or click to browse</p>
                  <span className="text-xs bg-gray-100 text-gray-500 px-3 py-1.5 rounded-full font-medium">PDF, DOC, DOCX · max 10 MB</span>
                </>
              )}
              <input ref={cvInputRef} type="file" accept=".pdf,.doc,.docx" onChange={handleCvInput} className="hidden" />
            </div>

            {/* JD Card */}
            <div
              onClick={() => (document.getElementById('job-desc-textarea') as HTMLTextAreaElement)?.focus()}
              className={`group relative rounded-2xl border-2 border-dashed transition-all duration-300 cursor-text
                flex flex-col items-center justify-center text-center min-h-[260px] p-8 overflow-hidden shadow-sm
                ${jobDescription.length > 0 ? 'border-blue-300 bg-blue-50/60 shadow-md'
                  : 'border-gray-200 bg-white hover:shadow-xl hover:-translate-y-1 hover:border-blue-300'}`}
            >
              <div className="absolute inset-0 opacity-[0.025] pointer-events-none"
                style={{ backgroundImage: 'radial-gradient(circle, #1e3a8a 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
              <div className="absolute top-4 left-4 flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-blue-900" />
                <span className="text-xs font-semibold text-gray-400 tracking-widest uppercase">Job Description</span>
              </div>
              {jobDescription.length === 0 ? (
                <>
                  <div className="w-14 h-14 rounded-2xl bg-gray-100 group-hover:bg-blue-100 flex items-center justify-center mb-4 shadow-sm transition-colors">
                    <AlignLeft className="w-7 h-7 text-gray-400 group-hover:text-blue-900 transition-colors" />
                  </div>
                  <p className="font-semibold text-gray-800 mb-1">Paste job description</p>
                  <p className="text-sm text-gray-500">Click and start typing or paste</p>
                  <textarea id="job-desc-textarea" value={jobDescription} onChange={(e) => setJobDescription(e.target.value)}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-text resize-none focus:outline-none" />
                </>
              ) : (
                <div className="relative z-10 w-full h-full flex flex-col" style={{ minHeight: '200px' }}>
                  <textarea id="job-desc-textarea" value={jobDescription} onChange={(e) => setJobDescription(e.target.value)}
                    className="flex-1 w-full resize-none bg-transparent text-sm text-gray-700 focus:outline-none leading-relaxed pt-6"
                    style={{ minHeight: '200px' }} />
                  <div className="flex justify-end mt-1">
                    <span className="text-xs text-gray-300">{jobDescription.length} chars</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Analyze Button */}
          <div className="flex flex-col items-center gap-3">
            <Button size="lg" onClick={handleAnalyze} disabled={isAnalyzing}
              className="group gap-3 px-10 font-semibold text-base rounded-xl transition-all duration-200 bg-blue-900 hover:bg-blue-800 text-white shadow-md hover:shadow-xl hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed">
              {isAnalyzing
                ? <><Loader2 className="w-5 h-5 animate-spin" /> Analyzing…</>
                : <><ScanSearch className="w-5 h-5" /> Analyze CV <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" /></>}
            </Button>
            {isAnalyzing && (
              <p className="text-sm text-gray-400 animate-pulse">
                Parsing CV and Job Description… this may take a moment
              </p>
            )}
          </div>

          {toast && (
            <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 bg-gray-900 text-white text-sm font-medium px-5 py-3.5 rounded-2xl shadow-2xl animate-fade-in">
              <span className="w-2 h-2 rounded-full bg-red-400 shrink-0" />{toast}
            </div>
          )}
        </div>
      </section>

      <section className="py-10 px-4 bg-gradient-to-br from-blue-900 to-blue-800 text-white">
        <div className="container mx-auto text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-3">How ATS Scoring Works</h2>
          <p className="text-base text-blue-100 max-w-2xl mx-auto mb-7">
            Our AI reads your CV exactly the way an Applicant Tracking System does — then compares it line-by-line against the job description.
          </p>
          <div className="grid md:grid-cols-3 gap-8 max-w-3xl mx-auto">
            {[
              { step: '1', title: 'Upload Your CV',      desc: 'Drag & drop or select your PDF or Word file.' },
              { step: '2', title: 'Add Job Description', desc: 'Paste the job posting you are targeting.' },
              { step: '3', title: 'Get Your Score',      desc: 'Receive your ATS score and actionable tips instantly.' },
            ].map(({ step, title, desc }) => (
              <div key={step} className="flex flex-col items-center text-center">
                <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center text-xl font-bold mb-3">{step}</div>
                <h3 className="font-semibold mb-1">{title}</h3>
                <p className="text-blue-100 text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
