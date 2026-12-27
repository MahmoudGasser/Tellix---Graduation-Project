import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  Sparkles,
  Target,
  BookOpen,
  Briefcase,
  GraduationCap,
  ListChecks,
  SpellCheck,
  TrendingUp,
  Award,
  BarChart3,
} from 'lucide-react';
import Footer from '@/components/Footer';

// Types
interface AtsResult {
  overall_score_fit: { score: number; fit_label: string };
  top_strengths: string[];
  critical_missing_requirements: string[];
  skills_tools_match: {
    match_percent: number;
    matched_skills: string[];
    missing_skills: string[];
  };
  experience_seniority: {
    candidate_years_experience: number;
    required_years_experience: string;
    years_match_percent: number;
    candidate_seniority: string;
    required_seniority: string;
    seniority_match: string;
  };
  education_match: {
    match_percent: number;
    relevant_degrees_certifications: string[];
    missing_requirements: string[];
  };
  responsibilities_domain_relevance: {
    match_percent: number;
    matched_responsibilities: string[];
    missing_key_responsibilities: string[];
    matched_domain_keywords: string[];
    missing_domain_keywords: string[];
  };
  final_recommendation: string;
  grammar_check: {
    score: number;
    issues: string[];
    corrected_texts: Record<string, string>;
  };
}

// Helpers 
function scoreColor(score: number) {
  if (score >= 80) return { ring: '#16a34a', track: '#dcfce7', label: 'text-green-700', badge: 'bg-green-50 text-green-700 border-green-200' };
  if (score >= 60) return { ring: '#2563eb', track: '#dbeafe', label: 'text-blue-700', badge: 'bg-blue-50 text-blue-700 border-blue-200' };
  if (score >= 40) return { ring: '#d97706', track: '#fef3c7', label: 'text-amber-700', badge: 'bg-amber-50 text-amber-700 border-amber-200' };
  return { ring: '#dc2626', track: '#fee2e2', label: 'text-red-700', badge: 'bg-red-50 text-red-700 border-red-200' };
}

function RadialGauge({ score, size = 160 }: { score: number; size?: number }) {
  const colors = scoreColor(score);
  const r = 54;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;
  const arcLength = circumference * 0.75;
  const filled = arcLength * (score / 100);
  const gap = arcLength - filled;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(135deg)' }}>
      {/* track */}
      <circle
        cx={cx} cy={cy} r={r}
        fill="none"
        stroke={colors.track}
        strokeWidth="12"
        strokeDasharray={`${arcLength} ${circumference - arcLength}`}
        strokeLinecap="round"
      />
      {/* fill */}
      <circle
        cx={cx} cy={cy} r={r}
        fill="none"
        stroke={colors.ring}
        strokeWidth="12"
        strokeDasharray={`${filled} ${gap + (circumference - arcLength)}`}
        strokeLinecap="round"
        style={{ transition: 'stroke-dasharray 1.2s cubic-bezier(.4,0,.2,1)' }}
      />
    </svg>
  );
}

function MiniBar({ percent, color = '#1e3a8a' }: { percent: number; color?: string }) {
  return (
    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
      <div
        className="h-full rounded-full transition-all duration-700"
        style={{ width: `${percent}%`, backgroundColor: color }}
      />
    </div>
  );
}

function Pill({ label, variant }: { label: string; variant: 'success' | 'danger' | 'neutral' }) {
  const cls = {
    success: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    danger: 'bg-red-50 text-red-600 border border-red-200',
    neutral: 'bg-gray-100 text-gray-600 border border-gray-200',
  }[variant];
  return (
    <span className={`inline-flex items-center text-xs font-medium px-2.5 py-1 rounded-full ${cls}`}>
      {label}
    </span>
  );
}

function SectionCard({
  icon: Icon,
  title,
  accent,
  children,
  collapsible = false,
  defaultOpen = true,
}: {
  icon: typeof Target;
  title: string;
  accent: string;
  children: React.ReactNode;
  collapsible?: boolean;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <button
        onClick={() => collapsible && setOpen(!open)}
        className={`w-full flex items-center justify-between px-6 py-4 ${collapsible ? 'cursor-pointer hover:bg-gray-50 transition-colors' : 'cursor-default'}`}
      >
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${accent}`}>
            <Icon className="w-4.5 h-4.5 w-5 h-5" />
          </div>
          <h2 className="font-semibold text-gray-900 text-base">{title}</h2>
        </div>
        {collapsible && (
          open ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />
        )}
      </button>
      {open && <div className="px-6 pb-6">{children}</div>}
    </div>
  );
}

// Demo data 
const DEMO: AtsResult = {
  overall_score_fit: { score: 71, fit_label: 'Good' },
  top_strengths: [
    'Matches key skills such as C#, .NET Core, ASP.NET Core Web API, Entity Framework Core.',
    'Meets or exceeds the relevant experience requirement with about 0.17 relevant years.',
    'Relevant education: Computer Science (Major: Computer Science).',
    'Resume evidence aligns with responsibilities like design, develop, and maintain scalable backend services.',
  ],
  critical_missing_requirements: [
    'Missing important skill: Docker.',
    'Missing important skill: Unit Testing (xUnit/NUnit).',
    'Missing important skill: CI/CD pipelines.',
    'Required capability not clearly evidenced: proven experience in developing web APIs.',
    'Seniority appears slightly below compared with the target level.',
  ],
  skills_tools_match: {
    match_percent: 56,
    matched_skills: ['C#', '.NET Core', 'ASP.NET Core Web API', 'Entity Framework Core', 'SQL', 'RESTful API design', 'OOP', 'SOLID principles', 'Microservices', 'SQL Server'],
    missing_skills: ['Docker', 'Unit Testing (xUnit/NUnit)', 'CI/CD pipelines', 'Git', 'GitHub', 'Azure', 'Redis', 'RabbitMQ'],
  },
  experience_seniority: {
    candidate_years_experience: 0.17,
    required_years_experience: '0-4 years',
    years_match_percent: 100,
    candidate_seniority: 'intern',
    required_seniority: 'junior',
    seniority_match: 'Slightly below',
  },
  education_match: {
    match_percent: 100,
    relevant_degrees_certifications: ['Computer Science (Major: Computer Science)'],
    missing_requirements: [],
  },
  responsibilities_domain_relevance: {
    match_percent: 95,
    matched_responsibilities: [
      'Design, develop, and maintain high-performance, scalable, and secure backend services and APIs.',
      'Collaborate with front-end developers to integrate user-facing elements with server-side logic.',
      'Write clean, scalable, and easily maintainable code in C# and .NET Core.',
      'Optimize applications for maximum speed and scalability.',
      'Implement data storage solutions using SQL Server and Entity Framework Core.',
      'Participate in code reviews to ensure code quality.',
      'Troubleshoot, debug, and upgrade existing software systems.',
    ],
    missing_key_responsibilities: [],
    matched_domain_keywords: ['Backend architecture', 'Database design', 'Performance optimization', 'Scalability'],
    missing_domain_keywords: ['API integration'],
  },
  final_recommendation: 'Candidate is a good fit overall, with a few manageable gaps worth validating in interview. Main strength: Matches key skills such as C#, .NET Core, ASP.NET Core Web API, Entity Framework Core. Biggest gap: Missing important skill: Docker.',
  grammar_check: {
    score: 80,
    issues: [
      '[summary] "foundations" cannot be used with the article "a". Did you mean "a strong foundation"?',
      '[summary] Unwanted space before punctuation: "...P.NET Core , Enti...".',
      '[summary] Unwanted space before punctuation: "... Framework , and ...".',
      '[project[10]] An apostrophe may be missing near "microservices architecture".',
    ],
    corrected_texts: {
      summary: 'Backend Developer with a strong foundation in computer science and practical experience in building applications using ASP.NET Core, Entity Framework, and SQL Server.',
      'project[10] (E-Commerce Website)': "Developed the backend of an e-commerce platform, implementing REST APIs, product and order management, and a scalable microservices' architecture.",
    },
  },
};

// Page
export default function AtsResultsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const result: AtsResult = (location.state as { result?: AtsResult })?.result ?? DEMO;

  const { overall_score_fit, top_strengths, critical_missing_requirements,
    skills_tools_match, experience_seniority, education_match,
    responsibilities_domain_relevance, final_recommendation, grammar_check } = result;

  const colors = scoreColor(overall_score_fit.score);

  // sub-scores for summary bar
  const subScores = [
    { label: 'Skills Match', value: skills_tools_match.match_percent, color: '#1d4ed8' },
    { label: 'Responsibilities', value: responsibilities_domain_relevance.match_percent, color: '#0d9488' },
    { label: 'Education', value: education_match.match_percent, color: '#7c3aed' },
    { label: 'Experience', value: experience_seniority.years_match_percent, color: '#d97706' },
    { label: 'Writing Quality', value: grammar_check.score, color: '#db2777' },
  ];

  return (
    <div className="flex-1 flex flex-col bg-gray-50 min-h-screen">

      {/* ── Hero banner ── */}
      <section className="pt-10 pb-8 px-4 bg-gradient-to-br from-blue-50 via-slate-50 to-blue-100 border-b border-blue-100">
        <div className="container mx-auto max-w-5xl">
          <button
            onClick={() => navigate('/cv-scoring')}
            className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-blue-900 transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" /> Back to ATS Scoring
          </button>

          <div className="flex flex-col md:flex-row items-center gap-8">
            {/* Gauge */}
            <div className="relative flex-shrink-0">
              <RadialGauge score={overall_score_fit.score} size={170} />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`text-4xl font-extrabold leading-none ${colors.label}`}>
                  {overall_score_fit.score}
                </span>
                <span className="text-xs text-gray-400 font-medium mt-0.5">/ 100</span>
              </div>
            </div>

            <div className="flex-1 text-center md:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/80 rounded-full mb-3 shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-blue-900" />
                <span className="text-xs font-semibold text-gray-600 tracking-wide uppercase">ATS Analysis Complete</span>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                Your CV scored <span className={colors.label}>{overall_score_fit.score}</span> — <span className={colors.label}>{overall_score_fit.fit_label} Fit</span>
              </h1>
              <p className="text-gray-500 max-w-xl leading-relaxed">
                {final_recommendation}
              </p>

              {/* Sub-score bars */}
              <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-3">
                {subScores.map(({ label, value, color }) => (
                  <div key={label}>
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>{label}</span>
                      <span className="font-semibold text-gray-700">{value}%</span>
                    </div>
                    <MiniBar percent={value} color={color} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Content grid ── */}
      <div className="container mx-auto max-w-5xl px-4 py-10 space-y-5">

        {/* Strengths + Missing side-by-side */}
        <div className="grid md:grid-cols-2 gap-5">
          {/* Strengths */}
          <SectionCard icon={Award} title="Top Strengths" accent="bg-emerald-100 text-emerald-700">
            <ul className="space-y-3 mt-1">
              {top_strengths.map((s, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-gray-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                  {s}
                </li>
              ))}
            </ul>
          </SectionCard>

          {/* Critical gaps */}
          <SectionCard icon={AlertTriangle} title="Critical Gaps" accent="bg-red-100 text-red-600">
            <ul className="space-y-3 mt-1">
              {critical_missing_requirements.map((r, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-gray-700">
                  <XCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                  {r}
                </li>
              ))}
            </ul>
          </SectionCard>
        </div>

        {/* Skills */}
        <SectionCard icon={Target} title="Skills & Tools Match" accent="bg-blue-100 text-blue-700" collapsible defaultOpen>
          <div className="mt-2">
            <div className="flex items-center gap-3 mb-4">
              <BarChart3 className="w-4 h-4 text-blue-600" />
              <span className="text-sm text-gray-500">Match rate</span>
              <span className="font-bold text-blue-700 text-lg">{skills_tools_match.match_percent}%</span>
              <div className="flex-1">
                <MiniBar percent={skills_tools_match.match_percent} color="#1d4ed8" />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">Matched</p>
                <div className="flex flex-wrap gap-2">
                  {skills_tools_match.matched_skills.map(s => <Pill key={s} label={s} variant="success" />)}
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">Missing</p>
                <div className="flex flex-wrap gap-2">
                  {skills_tools_match.missing_skills.map(s => <Pill key={s} label={s} variant="danger" />)}
                </div>
              </div>
            </div>
          </div>
        </SectionCard>

        {/* Experience + Education row */}
        <div className="grid md:grid-cols-2 gap-5">
          {/* Experience */}
          <SectionCard icon={Briefcase} title="Experience & Seniority" accent="bg-amber-100 text-amber-700">
            <div className="mt-2 space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex-1">
                  <p className="text-xs text-gray-400 mb-1">Years Match</p>
                  <MiniBar percent={experience_seniority.years_match_percent} color="#d97706" />
                </div>
                <span className="ml-4 font-bold text-amber-700">{experience_seniority.years_match_percent}%</span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  ['Candidate', `${experience_seniority.candidate_years_experience} yrs`, experience_seniority.candidate_seniority],
                  ['Required', experience_seniority.required_years_experience, experience_seniority.required_seniority],
                ].map(([heading, years, seniority]) => (
                  <div key={heading} className="bg-gray-50 rounded-xl p-3">
                    <p className="text-xs text-gray-400 mb-1">{heading}</p>
                    <p className="font-semibold text-gray-800">{years}</p>
                    <p className="text-xs text-gray-500 capitalize">{seniority}</p>
                  </div>
                ))}
              </div>

              <div className={`text-sm rounded-lg px-3 py-2 flex items-center gap-2 ${
                experience_seniority.seniority_match === 'Slightly below'
                  ? 'bg-amber-50 text-amber-700'
                  : 'bg-emerald-50 text-emerald-700'
              }`}>
                <TrendingUp className="w-4 h-4 flex-shrink-0" />
                {experience_seniority.seniority_match}
              </div>
            </div>
          </SectionCard>

          {/* Education */}
          <SectionCard icon={GraduationCap} title="Education Match" accent="bg-purple-100 text-purple-700">
            <div className="mt-2 space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex-1">
                  <p className="text-xs text-gray-400 mb-1">Match Rate</p>
                  <MiniBar percent={education_match.match_percent} color="#7c3aed" />
                </div>
                <span className="ml-4 font-bold text-purple-700">{education_match.match_percent}%</span>
              </div>

              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">Relevant Qualifications</p>
                <div className="flex flex-wrap gap-2">
                  {education_match.relevant_degrees_certifications.map(d => <Pill key={d} label={d} variant="success" />)}
                </div>
              </div>

              {education_match.missing_requirements.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">Missing</p>
                  <div className="flex flex-wrap gap-2">
                    {education_match.missing_requirements.map(d => <Pill key={d} label={d} variant="danger" />)}
                  </div>
                </div>
              )}
            </div>
          </SectionCard>
        </div>

        {/* Responsibilities */}
        <SectionCard icon={ListChecks} title="Responsibilities & Domain Relevance" accent="bg-teal-100 text-teal-700" collapsible defaultOpen>
          <div className="mt-2 space-y-5">
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500">Match rate</span>
              <span className="font-bold text-teal-700 text-lg">{responsibilities_domain_relevance.match_percent}%</span>
              <div className="flex-1">
                <MiniBar percent={responsibilities_domain_relevance.match_percent} color="#0d9488" />
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">Matched Responsibilities</p>
              <ul className="space-y-2">
                {responsibilities_domain_relevance.matched_responsibilities.map((r, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                    <CheckCircle2 className="w-4 h-4 text-teal-500 flex-shrink-0 mt-0.5" />
                    {r}
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">Domain Keywords ✓</p>
                <div className="flex flex-wrap gap-2">
                  {responsibilities_domain_relevance.matched_domain_keywords.map(k => <Pill key={k} label={k} variant="success" />)}
                </div>
              </div>
              {responsibilities_domain_relevance.missing_domain_keywords.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">Domain Keywords ✗</p>
                  <div className="flex flex-wrap gap-2">
                    {responsibilities_domain_relevance.missing_domain_keywords.map(k => <Pill key={k} label={k} variant="danger" />)}
                  </div>
                </div>
              )}
            </div>
          </div>
        </SectionCard>

        {/* Grammar */}
        <SectionCard icon={SpellCheck} title="Writing Quality Check" accent="bg-pink-100 text-pink-700" collapsible defaultOpen>
          <div className="mt-2 space-y-5">
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500">Writing score</span>
              <span className="font-bold text-pink-700 text-lg">{grammar_check.score}/100</span>
              <div className="flex-1">
                <MiniBar percent={grammar_check.score} color="#db2777" />
              </div>
            </div>

            {grammar_check.issues.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">Issues Found</p>
                <ul className="space-y-2">
                  {grammar_check.issues.map((issue, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-gray-700 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
                      <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                      {issue}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {Object.entries(grammar_check.corrected_texts).length > 0 && (
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">Suggested Corrections</p>
                <div className="space-y-3">
                  {Object.entries(grammar_check.corrected_texts).map(([section, text]) => (
                    <div key={section} className="bg-emerald-50 border border-emerald-100 rounded-xl p-4">
                      <p className="text-xs font-semibold text-emerald-600 mb-1.5 capitalize">{section}</p>
                      <p className="text-sm text-gray-700 leading-relaxed">{text}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </SectionCard>

        {/* Final CTA */}
        <div className="bg-gradient-to-br from-blue-900 to-blue-800 rounded-2xl p-8 text-white text-center">
          <BookOpen className="w-8 h-8 mx-auto mb-3 text-blue-300" />
          <h2 className="text-2xl font-bold mb-2">Ready to improve your score?</h2>
          <p className="text-blue-200 mb-6 max-w-lg mx-auto text-sm">
            Use CV Builder or CV Optimization to address the gaps identified above and push your ATS score higher.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              onClick={() => navigate('/build-cv')}
              className="bg-white text-blue-900 px-6 py-2.5 rounded-xl font-semibold hover:bg-blue-50 transition-colors shadow text-sm"
            >
              Open CV Builder
            </button>
            <button
              onClick={() => navigate('/cv-optimization')}
              className="bg-blue-700 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-blue-600 transition-colors text-sm border border-blue-600"
            >
              Optimize My CV
            </button>
          </div>
        </div>

      </div>

      <Footer />
    </div>
  );
}
