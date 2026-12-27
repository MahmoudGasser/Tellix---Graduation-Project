// import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
// import { Button } from "@/components/ui/button";
// import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import { Badge } from "@/components/ui/badge";
// import {
//   FileText,
//   Briefcase,
//   Mail,
//   MapPin,
//   Calendar,
//   Eye,
//   Trash2,
//   Plus,
//   Globe,
//   Clock,
//   Download
// } from "lucide-react";
// import { useEffect, useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import { getUserCVs, deleteUserCv } from "../features/cv/services/cvTemplateService";

// // Personal information set directly
// const userData = {
//   name: "Yasmine Mohamed",
//   email: "yasmine@example.com", 
//   phone: "+20 (000) 000-0000",
//   location: "Egypt",
//   website: "github.com/yasmine", 
//   avatar: "",
//   joinedDate: "October 2025",
//   bio: "Full-stack .NET developer and 4th-year Computer Science student at Ain Shams University.",
// };

// const mockPortfolios = [
//   { id: "1", title: "Developer Portfolio", theme: "Dark Minimal", lastEdited: "1 day ago", projects: 6, status: "Published" },
//   { id: "2", title: "Design Showcase", theme: "Creative Bold", lastEdited: "5 days ago", projects: 4, status: "Draft" },
// ];

// const Profile = () => {
//   const navigate = useNavigate();
//   // FIXED TYPE ERROR HERE: added <any[]>
//   const [cvs, setCvs] = useState<any[]>([]); 
  
//   // MODAL STATE
//   const [showDownloadModal, setShowDownloadModal] = useState(false);
// const [selectedCv, setSelectedCv] = useState<any | null>(null);
//   useEffect(() => {
//     async function loadCVs() {
//       const data = await getUserCVs();
//       if (data) setCvs(data);
//     }
//     loadCVs();
//   }, []);

//   // DELETE CV
//   // DELETE CV
//   const handleDeleteCv = async (e: React.MouseEvent, id: string | number) => {
//     e.stopPropagation(); 
//     const confirmed = window.confirm("Are you sure you want to delete this CV? This cannot be undone.");
//     if (!confirmed) return;

//     const success = await deleteUserCv(id);
//     if (success) {
//       setCvs((prevCvs) => prevCvs.filter((cv: any) => (cv.id || cv.Id) !== id));
//     } else {
//       alert("Failed to delete the CV. Please try again.");
//     }
//   };

//   // GO TO EDITOR DIRECTLY
//   const handleGoToEditor = (e: React.MouseEvent, cv: any) => {
//       e.stopPropagation();
//       const cvId = cv.id || cv.Id;
//       const templateId = cv.templateId || cv.TemplateId || 'blank';
//       navigate(`/editor/${templateId}?cvId=${cvId}`);
//   };

//   return (
//     <div className="min-h-screen bg-background">
//       <main className="pb-16 relative">
        
//         {/* Hero Banner - Clean solid gradient without circles */}
//         <div className="relative overflow-hidden">
//           <div className="h-44 relative bg-gradient-to-r from-blue-700 via-indigo-600 to-blue-800">
//             <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-background to-transparent" />
//           </div>
//         </div>

//         <div className="container mx-auto px-4 max-w-5xl -mt-20 relative z-10">
//           {/* Profile Card - Read Only */}
//           <Card className="mb-8 overflow-visible border-none shadow-lg">
//             <CardContent className="pt-6">
//               <div className="flex flex-col sm:flex-row gap-6">
                
//                 {/* Avatar with colorful background ring */}
//                 <div className="relative shrink-0 -mt-16 sm:-mt-20 rounded-full p-1.5 bg-gradient-to-r from-blue-500 to-indigo-500 shadow-xl self-start">
//                   <Avatar className="w-28 h-28 border-4 border-background bg-background">
//                     <AvatarImage src={userData.avatar} />
//                     <AvatarFallback className="text-3xl font-bold bg-blue-50 text-blue-700">
//                       {userData.name.split(" ").map((n) => n[0]).join("")}
//                     </AvatarFallback>
//                   </Avatar>
//                 </div>

//                 {/* User Info */}
//                 <div className="flex-1 min-w-0">
//                   <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
//                     <div>
//                       <h1 className="text-2xl sm:text-3xl font-serif font-bold text-foreground">{userData.name}</h1>
//                       <p className="text-muted-foreground mt-1 text-sm leading-relaxed max-w-lg">{userData.bio}</p>
//                     </div>
//                   </div>

//                   <div className="flex flex-wrap gap-x-5 gap-y-2 mt-4 text-sm">
//                     <span className="flex items-center gap-1.5 text-muted-foreground hover:text-blue-600 transition-colors cursor-default">
//                       <Mail className="w-3.5 h-3.5 text-blue-600" />{userData.email}
//                     </span>
//                     <span className="flex items-center gap-1.5 text-muted-foreground">
//                       <MapPin className="w-3.5 h-3.5 text-indigo-500" />{userData.location}
//                     </span>
//                     <span className="flex items-center gap-1.5 text-muted-foreground">
//                       <Calendar className="w-3.5 h-3.5 text-indigo-500" />Joined {userData.joinedDate}
//                     </span>
//                   </div>

//                   {/* Stats */}
//                   <div className="flex gap-6 mt-5 pt-4 border-t border-border">
//                     <div className="text-center">
//                       <p className="text-xl font-bold text-foreground">{cvs.length}</p>
//                       <p className="text-xs text-muted-foreground">CVs Created</p>
//                     </div>
//                     <div className="text-center">
//                       <p className="text-xl font-bold text-foreground">{mockPortfolios.length}</p>
//                       <p className="text-xs text-muted-foreground">Portfolios</p>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </CardContent>
//           </Card>

//           {/* Tabs: CVs & Portfolios */}
//           <Tabs defaultValue="cvs" className="mt-2">
//             <TabsList className="mb-6 bg-card border border-border shadow-sm h-12 p-1">
//               <TabsTrigger value="cvs" className="gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white h-10 px-5 rounded-lg">
//                 <FileText className="w-4 h-4" /> My CVs <Badge variant="secondary" className="ml-1 text-[10px] px-1.5 text-foreground">{cvs.length}</Badge>
//               </TabsTrigger>
//               <TabsTrigger value="portfolios" className="gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white h-10 px-5 rounded-lg">
//                 <Briefcase className="w-4 h-4" /> Portfolios <Badge variant="secondary" className="ml-1 text-[10px] px-1.5 text-foreground">{mockPortfolios.length}</Badge>
//               </TabsTrigger>
//             </TabsList>

// {/* ================= CV TAB ================= */}
// <TabsContent value="cvs">
//   <div className="flex justify-between items-center mb-5">
//     <div>
//       <h2 className="text-xl font-serif font-semibold text-foreground">Your CVs</h2>
//       <p className="text-sm text-muted-foreground">Manage and edit your resumes</p>
//     </div>
//     <Button size="sm" asChild className="bg-blue-700 hover:bg-blue-800 text-white">
//       <Link to="/editor?mode=blank"><Plus className="w-4 h-4 mr-1" /> New CV</Link>
//     </Button>
//   </div>
  
//   <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
//     {cvs.map((cv: any) => {
//       const cvId = cv.id || cv.Id;
//       const templateId = cv.templateId || cv.TemplateId || 'blank';

//       return (
//         <Card 
//           key={cvId} 
//           className="group card-hover border border-border/60 overflow-hidden cursor-pointer transition-all hover:shadow-md active:scale-[0.98]"
//           // FIX: Clicking anywhere on the card now opens the editor
//           onClick={(e) => handleGoToEditor(e, cv)}
//         >
//           <div className="h-1.5 bg-gradient-to-r from-blue-500 to-indigo-500" />
//           <CardHeader className="pb-3">
//             <div className="flex items-start justify-between">
//               <CardTitle className="text-base font-semibold">CV #{cvId}</CardTitle>
//               <Badge
//                 variant={cv.atsScore && cv.atsScore > 80 ? "default" : "secondary"}
//                 className={`text-[10px] ${cv.atsScore && cv.atsScore > 80 ? "bg-blue-100 text-blue-700 border-none" : ""}`}
//               >
//                 ATS: {cv.atsScore ?? 0}
//               </Badge>
//             </div>
//             <p className="text-xs text-muted-foreground">Template ID: {templateId}</p>
//           </CardHeader>
          
//           <CardContent className="pb-3">
//             <div className="h-28 rounded-xl bg-gradient-to-br from-blue-50 to-slate-50 border border-border/40 flex flex-col items-center justify-center gap-2">
//               <FileText className="w-8 h-8 text-blue-300" />
//               <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">Preview</span>
//             </div>
//           </CardContent>
          
//           <CardFooter className="pt-0 justify-between border-t border-border/40 mt-1 pt-3">
//             <span className="text-xs text-muted-foreground flex items-center gap-1">
//               <Clock className="w-3 h-3" />
//               {cv.updatedAt ? new Date(cv.updatedAt).toLocaleDateString() : "Just now"}
//             </span>
            
//             <div className="flex gap-0.5">
//               {/* Eye Button: Same function as card click */}
//               <Button 
//                 variant="ghost" 
//                 size="icon" 
//                 className="h-7 w-7 rounded-lg hover:bg-blue-50 hover:text-blue-600" 
//                 onClick={(e) => handleGoToEditor(e, cv)}
//               >
//                 <Eye className="w-3.5 h-3.5" />
//               </Button>
              
//               {/* Delete Button: stopPropagation ensures it doesn't open the editor when deleting */}
//               <Button 
//                 variant="ghost" 
//                 size="icon" 
//                 className="h-7 w-7 rounded-lg hover:bg-red-50 hover:text-red-600" 
//                 onClick={(e) => handleDeleteCv(e, cvId)}
//               >
//                 <Trash2 className="w-3.5 h-3.5" />
//               </Button>
//             </div>
//           </CardFooter>
//         </Card>
//       );
//     })}
//   </div>
// </TabsContent>
//             {/* ================= PORTFOLIOS TAB ================= */}
//             <TabsContent value="portfolios">
//               <div className="flex justify-between items-center mb-5">
//                 <div>
//                   <h2 className="text-xl font-serif font-semibold text-foreground">Your Portfolios</h2>
//                   <p className="text-sm text-muted-foreground">Showcase your best work</p>
//                 </div>
//                 <Button size="sm" className="bg-blue-700 hover:bg-blue-800 text-white"><Plus className="w-4 h-4 mr-1" /> New Portfolio</Button>
//               </div>
//               <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
//                 {mockPortfolios.map((p) => (
//                   <Card key={p.id} className="group card-hover border border-border/60 overflow-hidden cursor-pointer">
//                     <div className="h-1.5 bg-gradient-to-r from-blue-500 to-indigo-500" />
//                     <CardHeader className="pb-3">
//                       <div className="flex items-start justify-between">
//                         <CardTitle className="text-base font-semibold">{p.title}</CardTitle>
//                         <Badge
//                           variant={p.status === "Published" ? "default" : "secondary"}
//                           className={`text-[10px] ${p.status === "Published" ? "bg-green-100 text-green-700 border-none" : ""}`}
//                         >
//                           {p.status}
//                         </Badge>
//                       </div>
//                       <p className="text-xs text-muted-foreground">{p.theme} · {p.projects} projects</p>
//                     </CardHeader>
//                     <CardContent className="pb-3">
//                       <div className="h-28 rounded-xl bg-gradient-to-br from-blue-50 to-slate-50 border border-border/40 flex flex-col items-center justify-center gap-2">
//                         <Globe className="w-8 h-8 text-blue-300" />
//                         <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">Preview</span>
//                       </div>
//                     </CardContent>
//                     <CardFooter className="pt-0 justify-between border-t border-border/40 mt-1 pt-3">
//                       <span className="text-xs text-muted-foreground flex items-center gap-1">
//                         <Clock className="w-3 h-3" />{p.lastEdited}
//                       </span>
//                       <div className="flex gap-0.5">
//                         <Button variant="ghost" size="icon" className="h-7 w-7 rounded-lg hover:bg-blue-50 hover:text-blue-600"><Eye className="w-3.5 h-3.5" /></Button>
//                         <Button variant="ghost" size="icon" className="h-7 w-7 rounded-lg hover:bg-red-50 hover:text-red-600"><Trash2 className="w-3.5 h-3.5" /></Button>
//                       </div>
//                     </CardFooter>
//                   </Card>
//                 ))}
//               </div>
//             </TabsContent>
//           </Tabs>
//         </div>
//       </main>
//     </div>
//   );
// };

// export default Profile;

//============================================================================================

// import { useEffect, useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import {
//   FileText,
//   Briefcase,
//   Mail,
//   Eye,
//   Trash2,
//   Plus,
//   Globe,
//   Clock,
//   BarChart2,
//   Loader2,
//   AlertCircle,
//   TrendingUp,
//   CheckCircle2,
//   XCircle,
//   ChevronRight,
// } from "lucide-react";
// import { Avatar, AvatarFallback } from "@/components/ui/avatar";
// import { Button } from "@/components/ui/button";
// import { Badge } from "@/components/ui/badge";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import { getUserCVs, deleteUserCv } from "../features/cv/services/cvTemplateService";
// import { getAllTemplates } from "../features/portfolio/editor/management/template-registry";

// const PORTFOLIO_API = "https://localhost:7097/api/portfolio";

// function getPortfolioAuthHeader(): HeadersInit {
//   const token = localStorage.getItem("authToken");
//   return {
//     "Content-Type": "application/json",
//     Authorization: `Bearer ${token}`,
//   };
// }

// async function loadPortfolios(): Promise<Portfolio[]> {
//   const res = await fetch(`${PORTFOLIO_API}/load`, { headers: getPortfolioAuthHeader() });
//   if (!res.ok) throw new Error("Failed to load portfolios");
//   return res.json();
// }

// async function deletePortfolio(id: number): Promise<void> {
//   const res = await fetch(`${PORTFOLIO_API}/${id}`, {
//     method: "DELETE",
//     headers: getPortfolioAuthHeader(),
//   });
//   if (!res.ok) throw new Error("Failed to delete portfolio");
// }

// // ─── Types ───────────────────────────────────────────────────────────────────
// interface UserData {
//   fullName: string;
//   email: string;
// }

// interface CV {
//   id?: number | string;
//   Id?: number | string;
//   templateId?: string;
//   TemplateId?: string;
//   atsScore?: number;
//   updatedAt?: string;
// }

// interface Portfolio {
//   id: number;
//   templateId: string;
//   updatedAt: string;
//   data?: Record<string, unknown>;
// }

// // ─── Helpers ─────────────────────────────────────────────────────────────────
// function getUserFromStorage(): UserData {
//   try {
//     // Auth controller stores: { token, email, fullName, roles }
//     // Check common storage patterns
//     const raw = localStorage.getItem("user");
//     if (raw) {
//       const parsed = JSON.parse(raw) as UserData;
//       if (parsed.fullName) return parsed;
//     }
//     const fullName = localStorage.getItem("fullName") ?? "User";
//     const email = localStorage.getItem("email") ?? "";
//     return { fullName, email };
//   } catch {
//     return { fullName: "User", email: "" };
//   }
// }

// function getInitials(name: string): string {
//   return name
//     .split(" ")
//     .map((n) => n[0])
//     .join("")
//     .toUpperCase()
//     .slice(0, 2);
// }

// function atsColor(score: number): string {
//   if (score >= 80) return "text-emerald-600";
//   if (score >= 60) return "text-amber-500";
//   return "text-red-500";
// }

// function atsBg(score: number): string {
//   if (score >= 80) return "bg-emerald-50 border-emerald-200";
//   if (score >= 60) return "bg-amber-50 border-amber-200";
//   return "bg-red-50 border-red-200";
// }

// function atsLabel(score: number): string {
//   if (score >= 80) return "Excellent";
//   if (score >= 60) return "Good";
//   return "Needs Work";
// }

// // ─── Sub-components ──────────────────────────────────────────────────────────

// function EmptyState({
//   icon: Icon,
//   title,
//   description,
//   actionLabel,
//   actionTo,
// }: {
//   icon: typeof FileText;
//   title: string;
//   description: string;
//   actionLabel: string;
//   actionTo: string;
// }) {
//   return (
//     <div className="flex flex-col items-center justify-center py-20 text-center">
//       <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-4">
//         <Icon className="w-8 h-8 text-blue-900 opacity-40" />
//       </div>
//       <h3 className="text-lg font-semibold text-gray-900 mb-1">{title}</h3>
//       <p className="text-sm text-gray-500 mb-6 max-w-xs">{description}</p>
//       <Button asChild className="bg-blue-900 hover:bg-blue-800 text-white">
//         <Link to={actionTo}>
//           <Plus className="w-4 h-4 mr-2" />
//           {actionLabel}
//         </Link>
//       </Button>
//     </div>
//   );
// }

// function SectionLoader() {
//   return (
//     <div className="flex items-center justify-center py-20">
//       <Loader2 className="w-7 h-7 animate-spin text-blue-900 opacity-50" />
//     </div>
//   );
// }

// // ─── Main Component ───────────────────────────────────────────────────────────
// const Profile = () => {
//   const navigate = useNavigate();
//   const user = getUserFromStorage();

//   const [cvs, setCvs] = useState<CV[]>([]);
//   const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
//   const [cvsLoading, setCvsLoading] = useState(true);
//   const [portfoliosLoading, setPortfoliosLoading] = useState(true);
//   const [templateMap, setTemplateMap] = useState<
//     Record<string, { thumbnail?: string; name: string }>
//   >({});

//   // ── Load data ──────────────────────────────────────────────────────────────
//   useEffect(() => {
//     (async () => {
//       const data = await getUserCVs();
//       if (data) setCvs(data as CV[]);
//       setCvsLoading(false);
//     })();
//   }, []);

//   useEffect(() => {
//     (async () => {
//       try {
//         const data = await loadPortfolios();
//         setPortfolios(data ?? []);
//       } catch {
//         setPortfolios([]);
//       } finally {
//         setPortfoliosLoading(false);
//       }
//     })();
//   }, []);

//   useEffect(() => {
//     try {
//       const all = getAllTemplates();
//       const map: Record<string, { thumbnail?: string; name: string }> = {};
//       all.forEach((t: any) => {
//         map[t.schema.id] = { thumbnail: t.schema.thumbnail, name: t.schema.name };
//       });
//       setTemplateMap(map);
//     } catch {
//       // template registry unavailable
//     }
//   }, []);

//   // ── Actions ────────────────────────────────────────────────────────────────
//   const handleDeleteCv = async (e: React.MouseEvent, id: string | number) => {
//     e.stopPropagation();
//     if (!window.confirm("Delete this CV? This action cannot be undone.")) return;
//     const ok = await deleteUserCv(id);
//     if (ok) {
//       setCvs((prev) => prev.filter((cv) => (cv.id ?? cv.Id) !== id));
//     } else {
//       alert("Failed to delete. Please try again.");
//     }
//   };

//   const handleDeletePortfolio = async (e: React.MouseEvent, id: number) => {
//     e.stopPropagation();
//     if (!window.confirm("Delete this portfolio? This action cannot be undone.")) return;
//     try {
//       await deletePortfolio(id);
//       setPortfolios((prev) => prev.filter((p) => p.id !== id));
//     } catch {
//       alert("Failed to delete. Please try again.");
//     }
//   };

//   const handleOpenCv = (cv: CV) => {
//     const cvId = cv.id ?? cv.Id;
//     const templateId = cv.templateId ?? cv.TemplateId ?? "blank";
//     navigate(`/editor/${templateId}?cvId=${cvId}`);
//   };

//   // CVs with ATS scores
//   const scoredCvs = cvs.filter((cv) => cv.atsScore != null && cv.atsScore > 0);
//   const avgAts =
//     scoredCvs.length > 0
//       ? Math.round(scoredCvs.reduce((s, cv) => s + (cv.atsScore ?? 0), 0) / scoredCvs.length)
//       : null;

//   // ── Render ─────────────────────────────────────────────────────────────────
//   return (
//     <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
//       {/* ── Hero Banner ─────────────────────────────────────────────────────── */}
//       <div className="relative h-48 bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-800 overflow-hidden">
//         {/* Subtle pattern overlay */}
//         <div
//           className="absolute inset-0 opacity-10"
//           style={{
//             backgroundImage:
//               "radial-gradient(circle at 25% 50%, white 1px, transparent 1px), radial-gradient(circle at 75% 50%, white 1px, transparent 1px)",
//             backgroundSize: "40px 40px",
//           }}
//         />
//         <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-slate-50 to-transparent" />
//       </div>

//       <div className="max-w-5xl mx-auto px-4 sm:px-6 -mt-20 relative z-10 pb-20">

//         {/* ── Profile Card ──────────────────────────────────────────────────── */}
//         <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 mb-8">
//           <div className="flex flex-col sm:flex-row gap-5 items-start">

//             {/* Avatar */}
//             <div className="shrink-0 -mt-14 sm:-mt-16 ring-4 ring-white rounded-full shadow-lg">
//               <Avatar className="w-24 h-24 sm:w-28 sm:h-28 bg-gradient-to-br from-blue-900 to-indigo-700">
//                 <AvatarFallback className="text-white text-2xl font-bold bg-gradient-to-br from-blue-900 to-indigo-700">
//                   {getInitials(user.fullName)}
//                 </AvatarFallback>
//               </Avatar>
//             </div>

//             {/* Info */}
//             <div className="flex-1 min-w-0 pt-1">
//               <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
//                 <div>
//                   <h1 className="text-2xl sm:text-3xl font-serif font-bold text-gray-900">
//                     {user.fullName}
//                   </h1>
//                   <span className="flex items-center gap-1.5 text-sm text-gray-500 mt-1">
//                     <Mail className="w-3.5 h-3.5 text-blue-900" />
//                     {user.email}
//                   </span>
//                 </div>

//                 <Button
//                   variant="outline"
//                   size="sm"
//                   className="self-start border-gray-200 text-gray-700 hover:bg-blue-50 hover:text-blue-900 hover:border-blue-200"
//                   onClick={() => navigate("/build-cv")}
//                 >
//                   <Plus className="w-3.5 h-3.5 mr-1.5" />
//                   New CV
//                 </Button>
//               </div>

//               {/* Stats Row */}
//               <div className="flex flex-wrap gap-6 pt-4 border-t border-gray-100">
//                 <div>
//                   <p className="text-2xl font-bold text-gray-900">{cvs.length}</p>
//                   <p className="text-xs text-gray-500 mt-0.5">CVs Created</p>
//                 </div>
//                 <div>
//                   <p className="text-2xl font-bold text-gray-900">{portfolios.length}</p>
//                   <p className="text-xs text-gray-500 mt-0.5">Portfolios</p>
//                 </div>
//                 <div>
//                   <p className="text-2xl font-bold text-gray-900">{scoredCvs.length}</p>
//                   <p className="text-xs text-gray-500 mt-0.5">ATS Scores</p>
//                 </div>
//                 {avgAts !== null && (
//                   <div>
//                     <p className={`text-2xl font-bold ${atsColor(avgAts)}`}>{avgAts}</p>
//                     <p className="text-xs text-gray-500 mt-0.5">Avg. ATS Score</p>
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* ── Tabs ──────────────────────────────────────────────────────────── */}
//         <Tabs defaultValue="cvs">
//           <TabsList className="bg-white border border-gray-200 shadow-sm rounded-xl p-1 mb-6 h-12">
//             <TabsTrigger
//               value="cvs"
//               className="gap-2 data-[state=active]:bg-blue-900 data-[state=active]:text-white rounded-lg h-9 px-5 text-gray-600"
//             >
//               <FileText className="w-4 h-4" />
//               My CVs
//               <span className="ml-1 bg-gray-100 data-[state=active]:bg-blue-800 text-gray-600 data-[state=active]:text-blue-100 text-[10px] font-semibold px-1.5 py-0.5 rounded-full">
//                 {cvs.length}
//               </span>
//             </TabsTrigger>
//             <TabsTrigger
//               value="portfolios"
//               className="gap-2 data-[state=active]:bg-blue-900 data-[state=active]:text-white rounded-lg h-9 px-5 text-gray-600"
//             >
//               <Briefcase className="w-4 h-4" />
//               Portfolios
//               <span className="ml-1 bg-gray-100 data-[state=active]:bg-blue-800 text-gray-600 data-[state=active]:text-blue-100 text-[10px] font-semibold px-1.5 py-0.5 rounded-full">
//                 {portfolios.length}
//               </span>
//             </TabsTrigger>
//             <TabsTrigger
//               value="ats"
//               className="gap-2 data-[state=active]:bg-blue-900 data-[state=active]:text-white rounded-lg h-9 px-5 text-gray-600"
//             >
//               <BarChart2 className="w-4 h-4" />
//               ATS Scores
//               <span className="ml-1 bg-gray-100 data-[state=active]:bg-blue-800 text-gray-600 data-[state=active]:text-blue-100 text-[10px] font-semibold px-1.5 py-0.5 rounded-full">
//                 {scoredCvs.length}
//               </span>
//             </TabsTrigger>
//           </TabsList>

//           {/* ════ CVs Tab ════════════════════════════════════════════════════ */}
//           <TabsContent value="cvs">
//             <div className="flex items-center justify-between mb-5">
//               <div>
//                 <h2 className="text-xl font-serif font-semibold text-gray-900">Your CVs</h2>
//                 <p className="text-sm text-gray-500">Manage and edit your resumes</p>
//               </div>
//               <Button asChild size="sm" className="bg-blue-900 hover:bg-blue-800 text-white">
//                 <Link to="/editor?mode=blank">
//                   <Plus className="w-4 h-4 mr-1.5" />
//                   New CV
//                 </Link>
//               </Button>
//             </div>

//             {cvsLoading ? (
//               <SectionLoader />
//             ) : cvs.length === 0 ? (
//               <EmptyState
//                 icon={FileText}
//                 title="No CVs yet"
//                 description="Build your first professional CV with our AI-powered templates."
//                 actionLabel="Create Your First CV"
//                 actionTo="/build-cv"
//               />
//             ) : (
//               <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
//                 {cvs.map((cv) => {
//                   const cvId = cv.id ?? cv.Id;
//                   const templateId = cv.templateId ?? cv.TemplateId ?? "blank";
//                   const score = cv.atsScore ?? 0;

//                   return (
//                     <div
//                       key={String(cvId)}
//                       onClick={() => handleOpenCv(cv)}
//                       className="group bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 cursor-pointer"
//                     >
//                       {/* Color bar */}
//                       <div className="h-1 bg-gradient-to-r from-blue-900 to-indigo-600" />

//                       {/* Preview area */}
//                       <div className="h-32 bg-gradient-to-br from-blue-50 to-slate-50 flex flex-col items-center justify-center gap-2 relative overflow-hidden">
//                         <FileText className="w-10 h-10 text-blue-900 opacity-20" />
//                         <span className="text-[10px] font-semibold uppercase tracking-widest text-gray-400">
//                           CV Preview
//                         </span>

//                         {/* Hover overlay */}
//                         <div className="absolute inset-0 bg-blue-900/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
//                           <Button
//                             size="sm"
//                             variant="ghost"
//                             className="text-white hover:bg-white/20 hover:text-white gap-1.5"
//                             onClick={(e) => {
//                               e.stopPropagation();
//                               handleOpenCv(cv);
//                             }}
//                           >
//                             <Eye className="w-4 h-4" />
//                             Open
//                           </Button>
//                         </div>
//                       </div>

//                       {/* Info */}
//                       <div className="p-4">
//                         <div className="flex items-start justify-between mb-2">
//                           <div>
//                             <p className="font-semibold text-gray-900 text-sm">CV #{String(cvId)}</p>
//                             <p className="text-xs text-gray-400 mt-0.5">Template: {templateId}</p>
//                           </div>
//                           {score > 0 && (
//                             <span
//                               className={`text-xs font-bold px-2 py-0.5 rounded-full border ${atsBg(score)} ${atsColor(score)}`}
//                             >
//                               ATS {score}
//                             </span>
//                           )}
//                         </div>

//                         <div className="flex items-center justify-between pt-3 border-t border-gray-100">
//                           <span className="text-xs text-gray-400 flex items-center gap-1">
//                             <Clock className="w-3 h-3" />
//                             {cv.updatedAt
//                               ? new Date(cv.updatedAt).toLocaleDateString("en-US", {
//                                   month: "short",
//                                   day: "numeric",
//                                   year: "numeric",
//                                 })
//                               : "Just now"}
//                           </span>
//                           <Button
//                             variant="ghost"
//                             size="icon"
//                             className="h-7 w-7 rounded-lg hover:bg-red-50 hover:text-red-500 text-gray-400"
//                             onClick={(e) => handleDeleteCv(e, cvId!)}
//                           >
//                             <Trash2 className="w-3.5 h-3.5" />
//                           </Button>
//                         </div>
//                       </div>
//                     </div>
//                   );
//                 })}

//                 {/* Add new card */}
//                 <Link
//                   to="/editor?mode=blank"
//                   className="group bg-white rounded-2xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center gap-3 p-8 min-h-[200px] hover:border-blue-300 hover:bg-blue-50/50 transition-all"
//                 >
//                   <div className="w-12 h-12 bg-gray-100 group-hover:bg-blue-100 rounded-xl flex items-center justify-center transition-colors">
//                     <Plus className="w-6 h-6 text-gray-400 group-hover:text-blue-900 transition-colors" />
//                   </div>
//                   <p className="text-sm font-medium text-gray-400 group-hover:text-blue-900 transition-colors">
//                     New CV
//                   </p>
//                 </Link>
//               </div>
//             )}
//           </TabsContent>

//           {/* ════ Portfolios Tab ═════════════════════════════════════════════ */}
//           <TabsContent value="portfolios">
//             <div className="flex items-center justify-between mb-5">
//               <div>
//                 <h2 className="text-xl font-serif font-semibold text-gray-900">Your Portfolios</h2>
//                 <p className="text-sm text-gray-500">Showcase your best work online</p>
//               </div>
//               <Button asChild size="sm" className="bg-blue-900 hover:bg-blue-800 text-white">
//                 <Link to="/portfolio-generation">
//                   <Plus className="w-4 h-4 mr-1.5" />
//                   New Portfolio
//                 </Link>
//               </Button>
//             </div>

//             {portfoliosLoading ? (
//               <SectionLoader />
//             ) : portfolios.length === 0 ? (
//               <EmptyState
//                 icon={Globe}
//                 title="No portfolios yet"
//                 description="Create a stunning portfolio website to showcase your projects."
//                 actionLabel="Build a Portfolio"
//                 actionTo="/portfolio-generation"
//               />
//             ) : (
//               <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
//                 {portfolios.map((p) => (
//                   <div
//                     key={p.id}
//                     className="group bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 cursor-pointer"
//                     onClick={() => navigate(`/portfolio-generation?portfolioId=${p.id}&templateId=${p.templateId}`)}
//                   >
//                     <div className="h-1 bg-gradient-to-r from-indigo-600 to-purple-600" />

//                     {/* Template thumbnail */}
//                     <div className="h-36 relative overflow-hidden bg-gradient-to-br from-indigo-50 to-purple-50">
//                       {templateMap[p.templateId]?.thumbnail ? (
//                         <img
//                           src={templateMap[p.templateId].thumbnail}
//                           alt={templateMap[p.templateId].name}
//                           className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
//                         />
//                       ) : (
//                         <div className="w-full h-full flex flex-col items-center justify-center gap-2">
//                           <Globe className="w-10 h-10 text-indigo-300" />
//                           <span className="text-[10px] font-semibold uppercase tracking-widest text-gray-400">
//                             {templateMap[p.templateId]?.name ?? p.templateId}
//                           </span>
//                         </div>
//                       )}

//                       {/* Hover overlay */}
//                       <div className="absolute inset-0 bg-indigo-900/75 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
//                         <Button
//                           size="sm"
//                           variant="ghost"
//                           className="text-white hover:bg-white/20 hover:text-white gap-1.5 border border-white/30"
//                           onClick={(e) => {
//                             e.stopPropagation();
//                             navigate(`/portfolio-generation?portfolioId=${p.id}&templateId=${p.templateId}`);
//                           }}
//                         >
//                           Edit
//                         </Button>
//                         <Button
//                           size="sm"
//                           variant="ghost"
//                           className="text-white hover:bg-white/20 hover:text-white gap-1.5 border border-white/30"
//                           onClick={(e) => {
//                             e.stopPropagation();
//                             navigate(`/view/${p.id}`);
//                           }}
//                         >
//                           <Eye className="w-3.5 h-3.5" />
//                           Preview
//                         </Button>
//                       </div>
//                     </div>

//                     <div className="p-4">
//                       <div className="flex items-start justify-between mb-2">
//                         <div>
//                           <p className="font-semibold text-gray-900 text-sm">
//                             {templateMap[p.templateId]?.name ?? `Portfolio #${p.id}`}
//                           </p>
//                           <p className="text-xs text-gray-400 mt-0.5">ID #{p.id}</p>
//                         </div>
//                         <Badge className="text-[10px] bg-green-50 text-green-700 border-green-200 border">
//                           Published
//                         </Badge>
//                       </div>

//                       <div className="flex items-center justify-between pt-3 border-t border-gray-100">
//                         <span className="text-xs text-gray-400 flex items-center gap-1">
//                           <Clock className="w-3 h-3" />
//                           {p.updatedAt
//                             ? new Date(p.updatedAt).toLocaleDateString("en-US", {
//                                 month: "short",
//                                 day: "numeric",
//                                 year: "numeric",
//                               })
//                             : "—"}
//                         </span>
//                         <Button
//                           variant="ghost"
//                           size="icon"
//                           className="h-7 w-7 rounded-lg hover:bg-red-50 hover:text-red-500 text-gray-400"
//                           onClick={(e) => handleDeletePortfolio(e, p.id)}
//                         >
//                           <Trash2 className="w-3.5 h-3.5" />
//                         </Button>
//                       </div>
//                     </div>
//                   </div>
//                 ))}

//                 {/* Add new */}
//                 <Link
//                   to="/portfolio-generation"
//                   className="group bg-white rounded-2xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center gap-3 p-8 min-h-[200px] hover:border-indigo-300 hover:bg-indigo-50/50 transition-all"
//                 >
//                   <div className="w-12 h-12 bg-gray-100 group-hover:bg-indigo-100 rounded-xl flex items-center justify-center transition-colors">
//                     <Plus className="w-6 h-6 text-gray-400 group-hover:text-indigo-700 transition-colors" />
//                   </div>
//                   <p className="text-sm font-medium text-gray-400 group-hover:text-indigo-700 transition-colors">
//                     New Portfolio
//                   </p>
//                 </Link>
//               </div>
//             )}
//           </TabsContent>

//           {/* ════ ATS Scores Tab ═════════════════════════════════════════════ */}
//           <TabsContent value="ats">
//             <div className="flex items-center justify-between mb-5">
//               <div>
//                 <h2 className="text-xl font-serif font-semibold text-gray-900">ATS Score History</h2>
//                 <p className="text-sm text-gray-500">Track your CV performance against job descriptions</p>
//               </div>
//               <Button asChild size="sm" className="bg-blue-900 hover:bg-blue-800 text-white">
//                 <Link to="/cv-scoring">
//                   <TrendingUp className="w-4 h-4 mr-1.5" />
//                   New Analysis
//                 </Link>
//               </Button>
//             </div>

//             {cvsLoading ? (
//               <SectionLoader />
//             ) : scoredCvs.length === 0 ? (
//               <EmptyState
//                 icon={BarChart2}
//                 title="No ATS scores yet"
//                 description="Upload your CV and a job description to get an instant ATS compatibility score."
//                 actionLabel="Analyze My CV"
//                 actionTo="/cv-scoring"
//               />
//             ) : (
//               <>
//                 {/* Summary card */}
//                 {avgAts !== null && (
//                   <div className="bg-gradient-to-br from-blue-900 to-indigo-800 rounded-2xl p-6 mb-6 text-white">
//                     <div className="flex items-center justify-between">
//                       <div>
//                         <p className="text-blue-200 text-sm font-medium mb-1">Average ATS Score</p>
//                         <p className="text-5xl font-bold">{avgAts}</p>
//                         <p className="text-blue-200 text-sm mt-1">
//                           across {scoredCvs.length} analyzed {scoredCvs.length === 1 ? "CV" : "CVs"}
//                         </p>
//                       </div>
//                       <div className="text-right">
//                         <div
//                           className="w-20 h-20 rounded-full border-4 border-white/30 flex items-center justify-center"
//                           style={{
//                             background: `conic-gradient(white ${avgAts * 3.6}deg, transparent 0deg)`,
//                           }}
//                         >
//                           <div className="w-14 h-14 bg-blue-800 rounded-full flex items-center justify-center">
//                             <span className="text-lg font-bold text-white">{avgAts}</span>
//                           </div>
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 )}

//                 {/* Score list */}
//                 <div className="space-y-3">
//                   {scoredCvs.map((cv) => {
//                     const cvId = cv.id ?? cv.Id;
//                     const score = cv.atsScore ?? 0;

//                     return (
//                       <div
//                         key={String(cvId)}
//                         className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4 hover:shadow-md hover:border-gray-300 transition-all cursor-pointer"
//                         onClick={() => handleOpenCv(cv)}
//                       >
//                         {/* Score ring */}
//                         <div
//                           className={`w-14 h-14 rounded-full border-2 flex items-center justify-center shrink-0 ${atsBg(score)}`}
//                         >
//                           <span className={`text-lg font-bold ${atsColor(score)}`}>{score}</span>
//                         </div>

//                         <div className="flex-1 min-w-0">
//                           <div className="flex items-center gap-2 mb-1">
//                             <p className="font-semibold text-gray-900 text-sm">CV #{String(cvId)}</p>
//                             <span
//                               className={`text-xs font-medium px-2 py-0.5 rounded-full border ${atsBg(score)} ${atsColor(score)}`}
//                             >
//                               {atsLabel(score)}
//                             </span>
//                           </div>
//                           {/* Score bar */}
//                           <div className="w-full bg-gray-100 rounded-full h-1.5 mt-2">
//                             <div
//                               className={`h-1.5 rounded-full transition-all ${
//                                 score >= 80
//                                   ? "bg-emerald-500"
//                                   : score >= 60
//                                   ? "bg-amber-400"
//                                   : "bg-red-400"
//                               }`}
//                               style={{ width: `${score}%` }}
//                             />
//                           </div>
//                         </div>

//                         <div className="text-right shrink-0">
//                           <p className="text-xs text-gray-400">
//                             {cv.updatedAt
//                               ? new Date(cv.updatedAt).toLocaleDateString("en-US", {
//                                   month: "short",
//                                   day: "numeric",
//                                 })
//                               : "—"}
//                           </p>
//                           <ChevronRight className="w-4 h-4 text-gray-300 mt-1 ml-auto" />
//                         </div>
//                       </div>
//                     );
//                   })}
//                 </div>

//                 {/* CTA to analyze more */}
//                 <div className="mt-8 bg-gradient-to-br from-slate-50 to-blue-50 rounded-2xl p-6 border border-gray-200 text-center">
//                   <p className="text-gray-600 text-sm mb-3">
//                     Want to improve your scores? Run a new ATS analysis with a specific job description.
//                   </p>
//                   <Button asChild className="bg-blue-900 hover:bg-blue-800 text-white">
//                     <Link to="/cv-scoring">
//                       <BarChart2 className="w-4 h-4 mr-2" />
//                       Run ATS Analysis
//                     </Link>
//                   </Button>
//                 </div>
//               </>
//             )}
//           </TabsContent>
//         </Tabs>
//       </div>
//     </div>
//   );
// };

// export default Profile;

//================================================================================

// //Profile.tsx
// import { useEffect, useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import {
//   FileText,
//   Briefcase,
//   Mail,
//   Eye,
//   Trash2,
//   Plus,
//   Globe,
//   Clock,
//   BarChart2,
//   Loader2,
//   AlertCircle,
//   TrendingUp,
//   CheckCircle2,
//   XCircle,
//   ChevronRight,
// } from "lucide-react";
// import { Avatar, AvatarFallback } from "@/components/ui/avatar";
// import { Button } from "@/components/ui/button";
// import { Badge } from "@/components/ui/badge";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import { getUserCVs, deleteUserCv, getUserCvById } from "../features/cv/services/cvTemplateService";

// const PORTFOLIO_API = "https://localhost:7097/api/portfolio";

// function getPortfolioAuthHeader(): HeadersInit {
//   const token = localStorage.getItem("authToken");
//   return {
//     "Content-Type": "application/json",
//     Authorization: `Bearer ${token}`,
//   };
// }

// async function loadPortfolios(): Promise<Portfolio[]> {
//   const res = await fetch(`${PORTFOLIO_API}/load`, { headers: getPortfolioAuthHeader() });
//   if (!res.ok) throw new Error("Failed to load portfolios");
//   return res.json();
// }

// async function deletePortfolio(id: number): Promise<void> {
//   const res = await fetch(`${PORTFOLIO_API}/${id}`, {
//     method: "DELETE",
//     headers: getPortfolioAuthHeader(),
//   });
//   if (!res.ok) throw new Error("Failed to delete portfolio");
// }

// // ─── Types ───────────────────────────────────────────────────────────────────
// interface UserData {
//   fullName: string;
//   email: string;
// }

// interface CV {
//   id?: number | string;
//   Id?: number | string;
//   templateId?: string;
//   TemplateId?: string;
//   atsScore?: number;
//   updatedAt?: string;
// }

// interface Portfolio {
//   id: number;
//   templateId: string;
//   updatedAt: string;
//   data?: Record<string, unknown>;
// }

// // ─── Helpers ─────────────────────────────────────────────────────────────────
// function getUserFromStorage(): UserData {
//   try {
//     const raw = localStorage.getItem("user");
//     if (raw) {
//       const parsed = JSON.parse(raw) as UserData;
//       if (parsed.fullName) return parsed;
//     }
//     const fullName = localStorage.getItem("fullName") ?? "User";
//     const email = localStorage.getItem("email") ?? "";
//     return { fullName, email };
//   } catch {
//     return { fullName: "User", email: "" };
//   }
// }

// function getInitials(name: string): string {
//   return name
//     .split(" ")
//     .map((n) => n[0])
//     .join("")
//     .toUpperCase()
//     .slice(0, 2);
// }

// function atsColor(score: number): string {
//   if (score >= 80) return "text-emerald-600";
//   if (score >= 60) return "text-amber-500";
//   return "text-red-500";
// }

// function atsBg(score: number): string {
//   if (score >= 80) return "bg-emerald-50 border-emerald-200";
//   if (score >= 60) return "bg-amber-50 border-amber-200";
//   return "bg-red-50 border-red-200";
// }

// function atsLabel(score: number): string {
//   if (score >= 80) return "Excellent";
//   if (score >= 60) return "Good";
//   return "Needs Work";
// }

// // ─── Sub-components ──────────────────────────────────────────────────────────

// function CvPreview({ cvId }: { cvId: string | number }) {
//   const [html, setHtml] = useState<string | null>(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     getUserCvById(cvId).then((data) => {
//       if (data) {
//         const content = data.htmlContent || data.HtmlContent || "";
//         setHtml(content || null);
//       }
//       setLoading(false);
//     });
//   }, [cvId]);

//   if (loading) {
//     return (
//       <div className="h-full flex items-center justify-center">
//         <Loader2 className="w-5 h-5 animate-spin text-blue-900 opacity-30" />
//       </div>
//     );
//   }

//   if (!html) {
//     return (
//       <div className="h-full flex flex-col items-center justify-center gap-2">
//         <FileText className="w-10 h-10 text-blue-900 opacity-20" />
//         <span className="text-[10px] font-semibold uppercase tracking-widest text-gray-400">
//           CV Preview
//         </span>
//       </div>
//     );
//   }

//   return (
//     <iframe
//       srcDoc={html}
//       title="CV Preview"
//       className="absolute border-none pointer-events-none"
//       style={{
//         width: "794px",
//         height: "600px",
//         transform: "scale(0.44)",
//         transformOrigin: "top center",
//         top: 0,
//         left: "50%",
//         marginLeft: "-397px",
//         background: "white",
//       }}
//     />
//   );
// }

// function EmptyState({
//   icon: Icon,
//   title,
//   description,
//   actionLabel,
//   actionTo,
// }: {
//   icon: typeof FileText;
//   title: string;
//   description: string;
//   actionLabel: string;
//   actionTo: string;
// }) {
//   return (
//     <div className="flex flex-col items-center justify-center py-20 text-center">
//       <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-4">
//         <Icon className="w-8 h-8 text-blue-900 opacity-40" />
//       </div>
//       <h3 className="text-lg font-semibold text-gray-900 mb-1">{title}</h3>
//       <p className="text-sm text-gray-500 mb-6 max-w-xs">{description}</p>
//       <Button asChild className="bg-blue-900 hover:bg-blue-800 text-white">
//         <Link to={actionTo}>
//           <Plus className="w-4 h-4 mr-2" />
//           {actionLabel}
//         </Link>
//       </Button>
//     </div>
//   );
// }

// function SectionLoader() {
//   return (
//     <div className="flex items-center justify-center py-20">
//       <Loader2 className="w-7 h-7 animate-spin text-blue-900 opacity-50" />
//     </div>
//   );
// }

// // ─── Main Component ───────────────────────────────────────────────────────────
// const Profile = () => {
//   const navigate = useNavigate();
//   const user = getUserFromStorage();

//   const [cvs, setCvs] = useState<CV[]>([]);
//   const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
//   const [cvsLoading, setCvsLoading] = useState(true);
//   const [portfoliosLoading, setPortfoliosLoading] = useState(true);

//   // ── Load data ──────────────────────────────────────────────────────────────
//   useEffect(() => {
//     (async () => {
//       const data = await getUserCVs();
//       if (data) setCvs(data as CV[]);
//       setCvsLoading(false);
//     })();
//   }, []);

//   useEffect(() => {
//     (async () => {
//       try {
//         const data = await loadPortfolios();
//         setPortfolios(data ?? []);
//       } catch {
//         setPortfolios([]);
//       } finally {
//         setPortfoliosLoading(false);
//       }
//     })();
//   }, []);

//   // ── Actions ────────────────────────────────────────────────────────────────
//   const handleDeleteCv = async (e: React.MouseEvent, id: string | number) => {
//     e.stopPropagation();
//     if (!window.confirm("Delete this CV? This action cannot be undone.")) return;
//     const ok = await deleteUserCv(id);
//     if (ok) {
//       setCvs((prev) => prev.filter((cv) => (cv.id ?? cv.Id) !== id));
//     } else {
//       alert("Failed to delete. Please try again.");
//     }
//   };

//   const handleDeletePortfolio = async (e: React.MouseEvent, id: number) => {
//     e.stopPropagation();
//     if (!window.confirm("Delete this portfolio? This action cannot be undone.")) return;
//     try {
//       await deletePortfolio(id);
//       setPortfolios((prev) => prev.filter((p) => p.id !== id));
//     } catch {
//       alert("Failed to delete. Please try again.");
//     }
//   };

//   const handleOpenCv = (cv: CV) => {
//     const cvId = cv.id ?? cv.Id;
//     const templateId = cv.templateId ?? cv.TemplateId ?? "blank";
//     navigate(`/editor/${templateId}?cvId=${cvId}`);
//   };

//   // CVs with ATS scores
//   const scoredCvs = cvs.filter((cv) => cv.atsScore != null && cv.atsScore > 0);
//   const avgAts =
//     scoredCvs.length > 0
//       ? Math.round(scoredCvs.reduce((s, cv) => s + (cv.atsScore ?? 0), 0) / scoredCvs.length)
//       : null;

//   // ── Render ─────────────────────────────────────────────────────────────────
//   return (
//     <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
//       {/* ── Hero Banner ─────────────────────────────────────────────────────── */}
//       <div className="relative h-48 bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-800 overflow-hidden">
//         <div
//           className="absolute inset-0 opacity-10"
//           style={{
//             backgroundImage:
//               "radial-gradient(circle at 25% 50%, white 1px, transparent 1px), radial-gradient(circle at 75% 50%, white 1px, transparent 1px)",
//             backgroundSize: "40px 40px",
//           }}
//         />
//         <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-slate-50 to-transparent" />
//       </div>

//       <div className="max-w-5xl mx-auto px-4 sm:px-6 -mt-20 relative z-10 pb-20">

//         {/* ── Profile Card ──────────────────────────────────────────────────── */}
//         <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 mb-8">
//           <div className="flex flex-col sm:flex-row gap-5 items-start">

//             {/* Avatar */}
//             <div className="shrink-0 -mt-14 sm:-mt-16 ring-4 ring-white rounded-full shadow-lg">
//               <Avatar className="w-24 h-24 sm:w-28 sm:h-28 bg-gradient-to-br from-blue-900 to-indigo-700">
//                 <AvatarFallback className="text-white text-2xl font-bold bg-gradient-to-br from-blue-900 to-indigo-700">
//                   {getInitials(user.fullName)}
//                 </AvatarFallback>
//               </Avatar>
//             </div>

//             {/* Info */}
//             <div className="flex-1 min-w-0 pt-1">
//               <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
//                 <div>
//                   <h1 className="text-2xl sm:text-3xl font-serif font-bold text-gray-900">
//                     {user.fullName}
//                   </h1>
//                   <span className="flex items-center gap-1.5 text-sm text-gray-500 mt-1">
//                     <Mail className="w-3.5 h-3.5 text-blue-900" />
//                     {user.email}
//                   </span>
//                 </div>

//                 <Button
//                   variant="outline"
//                   size="sm"
//                   className="self-start border-gray-200 text-gray-700 hover:bg-blue-50 hover:text-blue-900 hover:border-blue-200"
//                   onClick={() => navigate("/build-cv")}
//                 >
//                   <Plus className="w-3.5 h-3.5 mr-1.5" />
//                   New CV
//                 </Button>
//               </div>

//               {/* Stats Row */}
//               <div className="flex flex-wrap gap-6 pt-4 border-t border-gray-100">
//                 <div>
//                   <p className="text-2xl font-bold text-gray-900">{cvs.length}</p>
//                   <p className="text-xs text-gray-500 mt-0.5">CVs Created</p>
//                 </div>
//                 <div>
//                   <p className="text-2xl font-bold text-gray-900">{portfolios.length}</p>
//                   <p className="text-xs text-gray-500 mt-0.5">Portfolios</p>
//                 </div>
//                 <div>
//                   <p className="text-2xl font-bold text-gray-900">{scoredCvs.length}</p>
//                   <p className="text-xs text-gray-500 mt-0.5">ATS Scores</p>
//                 </div>
//                 {avgAts !== null && (
//                   <div>
//                     <p className={`text-2xl font-bold ${atsColor(avgAts)}`}>{avgAts}</p>
//                     <p className="text-xs text-gray-500 mt-0.5">Avg. ATS Score</p>
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* ── Tabs ──────────────────────────────────────────────────────────── */}
//         <Tabs defaultValue="cvs">
//           <TabsList className="bg-white border border-gray-200 shadow-sm rounded-xl p-1 mb-6 h-12">
//             <TabsTrigger
//               value="cvs"
//               className="gap-2 data-[state=active]:bg-blue-900 data-[state=active]:text-white rounded-lg h-9 px-5 text-gray-600"
//             >
//               <FileText className="w-4 h-4" />
//               My CVs
//               <span className="ml-1 bg-gray-100 data-[state=active]:bg-blue-800 text-gray-600 data-[state=active]:text-blue-100 text-[10px] font-semibold px-1.5 py-0.5 rounded-full">
//                 {cvs.length}
//               </span>
//             </TabsTrigger>
//             <TabsTrigger
//               value="portfolios"
//               className="gap-2 data-[state=active]:bg-blue-900 data-[state=active]:text-white rounded-lg h-9 px-5 text-gray-600"
//             >
//               <Briefcase className="w-4 h-4" />
//               Portfolios
//               <span className="ml-1 bg-gray-100 data-[state=active]:bg-blue-800 text-gray-600 data-[state=active]:text-blue-100 text-[10px] font-semibold px-1.5 py-0.5 rounded-full">
//                 {portfolios.length}
//               </span>
//             </TabsTrigger>
//             <TabsTrigger
//               value="ats"
//               className="gap-2 data-[state=active]:bg-blue-900 data-[state=active]:text-white rounded-lg h-9 px-5 text-gray-600"
//             >
//               <BarChart2 className="w-4 h-4" />
//               ATS Scores
//               <span className="ml-1 bg-gray-100 data-[state=active]:bg-blue-800 text-gray-600 data-[state=active]:text-blue-100 text-[10px] font-semibold px-1.5 py-0.5 rounded-full">
//                 {scoredCvs.length}
//               </span>
//             </TabsTrigger>
//           </TabsList>

//           {/* ════ CVs Tab ════════════════════════════════════════════════════ */}
//           <TabsContent value="cvs">
//             <div className="flex items-center justify-between mb-5">
//               <div>
//                 <h2 className="text-xl font-serif font-semibold text-gray-900">Your CVs</h2>
//                 <p className="text-sm text-gray-500">Manage and edit your resumes</p>
//               </div>
//               <Button asChild size="sm" className="bg-blue-900 hover:bg-blue-800 text-white">
//                 <Link to="/editor?mode=blank">
//                   <Plus className="w-4 h-4 mr-1.5" />
//                   New CV
//                 </Link>
//               </Button>
//             </div>

//             {cvsLoading ? (
//               <SectionLoader />
//             ) : cvs.length === 0 ? (
//               <EmptyState
//                 icon={FileText}
//                 title="No CVs yet"
//                 description="Build your first professional CV with our AI-powered templates."
//                 actionLabel="Create Your First CV"
//                 actionTo="/build-cv"
//               />
//             ) : (
//               <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
//                 {cvs.map((cv) => {
//                   const cvId = cv.id ?? cv.Id;
//                   const templateId = cv.templateId ?? cv.TemplateId ?? "blank";
//                   const score = cv.atsScore ?? 0;

//                   return (
//                     <div
//                       key={String(cvId)}
//                       onClick={() => handleOpenCv(cv)}
//                       className="group bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 cursor-pointer"
//                     >
//                       {/* Color bar */}
//                       <div className="h-1 bg-gradient-to-r from-blue-900 to-indigo-600" />

//                       {/* Preview area */}
//                       <div className="h-32 bg-gradient-to-br from-blue-50 to-slate-50 relative overflow-hidden">
//                         <CvPreview cvId={cvId!} />

//                         {/* Hover overlay */}
//                         <div className="absolute inset-0 bg-blue-900/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
//                           <Button
//                             size="sm"
//                             variant="ghost"
//                             className="text-white hover:bg-white/20 hover:text-white gap-1.5"
//                             onClick={(e) => {
//                               e.stopPropagation();
//                               handleOpenCv(cv);
//                             }}
//                           >
//                             <Eye className="w-4 h-4" />
//                             Open
//                           </Button>
//                         </div>
//                       </div>

//                       {/* Info */}
//                       <div className="p-4">
//                         <div className="flex items-start justify-between mb-2">
//                           <div>
//                             <p className="font-semibold text-gray-900 text-sm">CV #{String(cvId)}</p>
//                             <p className="text-xs text-gray-400 mt-0.5">Template: {templateId}</p>
//                           </div>
//                           {score > 0 && (
//                             <span
//                               className={`text-xs font-bold px-2 py-0.5 rounded-full border ${atsBg(score)} ${atsColor(score)}`}
//                             >
//                               ATS {score}
//                             </span>
//                           )}
//                         </div>

//                         <div className="flex items-center justify-between pt-3 border-t border-gray-100">
//                           <span className="text-xs text-gray-400 flex items-center gap-1">
//                             <Clock className="w-3 h-3" />
//                             {cv.updatedAt
//                               ? new Date(cv.updatedAt).toLocaleDateString("en-US", {
//                                   month: "short",
//                                   day: "numeric",
//                                   year: "numeric",
//                                 })
//                               : "Just now"}
//                           </span>
//                           <Button
//                             variant="ghost"
//                             size="icon"
//                             className="h-7 w-7 rounded-lg hover:bg-red-50 hover:text-red-500 text-gray-400"
//                             onClick={(e) => handleDeleteCv(e, cvId!)}
//                           >
//                             <Trash2 className="w-3.5 h-3.5" />
//                           </Button>
//                         </div>
//                       </div>
//                     </div>
//                   );
//                 })}

//                 {/* Add new card */}
//                 <Link
//                   to="/editor?mode=blank"
//                   className="group bg-white rounded-2xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center gap-3 p-8 min-h-[200px] hover:border-blue-300 hover:bg-blue-50/50 transition-all"
//                 >
//                   <div className="w-12 h-12 bg-gray-100 group-hover:bg-blue-100 rounded-xl flex items-center justify-center transition-colors">
//                     <Plus className="w-6 h-6 text-gray-400 group-hover:text-blue-900 transition-colors" />
//                   </div>
//                   <p className="text-sm font-medium text-gray-400 group-hover:text-blue-900 transition-colors">
//                     New CV
//                   </p>
//                 </Link>
//               </div>
//             )}
//           </TabsContent>

//           {/* ════ Portfolios Tab ═════════════════════════════════════════════ */}
//           <TabsContent value="portfolios">
//             <div className="flex items-center justify-between mb-5">
//               <div>
//                 <h2 className="text-xl font-serif font-semibold text-gray-900">Your Portfolios</h2>
//                 <p className="text-sm text-gray-500">Showcase your best work online</p>
//               </div>
//               <Button asChild size="sm" className="bg-blue-900 hover:bg-blue-800 text-white">
//                 <Link to="/portfolio-generation">
//                   <Plus className="w-4 h-4 mr-1.5" />
//                   New Portfolio
//                 </Link>
//               </Button>
//             </div>

//             {portfoliosLoading ? (
//               <SectionLoader />
//             ) : portfolios.length === 0 ? (
//               <EmptyState
//                 icon={Globe}
//                 title="No portfolios yet"
//                 description="Create a stunning portfolio website to showcase your projects."
//                 actionLabel="Build a Portfolio"
//                 actionTo="/portfolio-generation"
//               />
//             ) : (
//               <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
//                 {portfolios.map((p) => (
//                   <div
//                     key={p.id}
//                     className="group bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 cursor-pointer"
//                     onClick={() => navigate(`/portfolio-generation?portfolioId=${p.id}&templateId=${p.templateId}`)}
//                   >
//                     <div className="h-1 bg-gradient-to-r from-indigo-600 to-purple-600" />

//                     {/* Live scaled preview */}
//                     <div className="h-40 relative overflow-hidden bg-gray-100">
//                       <iframe
//                         src={`/view/${p.id}`}
//                         title={`Portfolio #${p.id}`}
//                         loading="lazy"
//                         className="absolute border-none pointer-events-none"
//                         style={{
//                           width: "1280px",
//                           height: "800px",
//                           transform: "scale(0.265)",
//                           transformOrigin: "top center",
//                           top: 0,
//                           left: "50%",
//                           marginLeft: "-640px",
//                         }}
//                       />
//                       <div className="absolute inset-0 group-hover:bg-indigo-900/60 transition-colors" />
//                       <div className="absolute inset-0 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
//                         <Button
//                           size="sm"
//                           variant="ghost"
//                           className="text-white hover:bg-white/20 hover:text-white gap-1.5 border border-white/40"
//                           onClick={(e) => {
//                             e.stopPropagation();
//                             navigate(`/portfolio-generation?portfolioId=${p.id}&templateId=${p.templateId}`);
//                           }}
//                         >
//                           Edit
//                         </Button>
//                         <Button
//                           size="sm"
//                           variant="ghost"
//                           className="text-white hover:bg-white/20 hover:text-white gap-1.5 border border-white/40"
//                           onClick={(e) => {
//                             e.stopPropagation();
//                             navigate(`/view/${p.id}`);
//                           }}
//                         >
//                           <Eye className="w-3.5 h-3.5 mr-1" />
//                           Preview
//                         </Button>
//                       </div>
//                     </div>

//                     <div className="p-4">
//                       <div className="flex items-start justify-between mb-2">
//                         <div>
//                           <p className="font-semibold text-gray-900 text-sm">Portfolio #{p.id}</p>
//                           <p className="text-xs text-gray-400 mt-0.5">{p.templateId}</p>
//                         </div>
//                         <Badge className="text-[10px] bg-green-50 text-green-700 border-green-200 border">
//                           Published
//                         </Badge>
//                       </div>

//                       <div className="flex items-center justify-between pt-3 border-t border-gray-100">
//                         <span className="text-xs text-gray-400 flex items-center gap-1">
//                           <Clock className="w-3 h-3" />
//                           {p.updatedAt
//                             ? new Date(p.updatedAt).toLocaleDateString("en-US", {
//                                 month: "short",
//                                 day: "numeric",
//                                 year: "numeric",
//                               })
//                             : "—"}
//                         </span>
//                         <Button
//                           variant="ghost"
//                           size="icon"
//                           className="h-7 w-7 rounded-lg hover:bg-red-50 hover:text-red-500 text-gray-400"
//                           onClick={(e) => handleDeletePortfolio(e, p.id)}
//                         >
//                           <Trash2 className="w-3.5 h-3.5" />
//                         </Button>
//                       </div>
//                     </div>
//                   </div>
//                 ))}

//                 {/* Add new */}
//                 <Link
//                   to="/portfolio-generation"
//                   className="group bg-white rounded-2xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center gap-3 p-8 min-h-[200px] hover:border-indigo-300 hover:bg-indigo-50/50 transition-all"
//                 >
//                   <div className="w-12 h-12 bg-gray-100 group-hover:bg-indigo-100 rounded-xl flex items-center justify-center transition-colors">
//                     <Plus className="w-6 h-6 text-gray-400 group-hover:text-indigo-700 transition-colors" />
//                   </div>
//                   <p className="text-sm font-medium text-gray-400 group-hover:text-indigo-700 transition-colors">
//                     New Portfolio
//                   </p>
//                 </Link>
//               </div>
//             )}
//           </TabsContent>

//           {/* ════ ATS Scores Tab ═════════════════════════════════════════════ */}
//           <TabsContent value="ats">
//             <div className="flex items-center justify-between mb-5">
//               <div>
//                 <h2 className="text-xl font-serif font-semibold text-gray-900">ATS Score History</h2>
//                 <p className="text-sm text-gray-500">Track your CV performance against job descriptions</p>
//               </div>
//               <Button asChild size="sm" className="bg-blue-900 hover:bg-blue-800 text-white">
//                 <Link to="/cv-scoring">
//                   <TrendingUp className="w-4 h-4 mr-1.5" />
//                   New Analysis
//                 </Link>
//               </Button>
//             </div>

//             {cvsLoading ? (
//               <SectionLoader />
//             ) : scoredCvs.length === 0 ? (
//               <EmptyState
//                 icon={BarChart2}
//                 title="No ATS scores yet"
//                 description="Upload your CV and a job description to get an instant ATS compatibility score."
//                 actionLabel="Analyze My CV"
//                 actionTo="/cv-scoring"
//               />
//             ) : (
//               <>
//                 {/* Summary card */}
//                 {avgAts !== null && (
//                   <div className="bg-gradient-to-br from-blue-900 to-indigo-800 rounded-2xl p-6 mb-6 text-white">
//                     <div className="flex items-center justify-between">
//                       <div>
//                         <p className="text-blue-200 text-sm font-medium mb-1">Average ATS Score</p>
//                         <p className="text-5xl font-bold">{avgAts}</p>
//                         <p className="text-blue-200 text-sm mt-1">
//                           across {scoredCvs.length} analyzed {scoredCvs.length === 1 ? "CV" : "CVs"}
//                         </p>
//                       </div>
//                       <div className="text-right">
//                         <div
//                           className="w-20 h-20 rounded-full border-4 border-white/30 flex items-center justify-center"
//                           style={{
//                             background: `conic-gradient(white ${avgAts * 3.6}deg, transparent 0deg)`,
//                           }}
//                         >
//                           <div className="w-14 h-14 bg-blue-800 rounded-full flex items-center justify-center">
//                             <span className="text-lg font-bold text-white">{avgAts}</span>
//                           </div>
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 )}

//                 {/* Score list */}
//                 <div className="space-y-3">
//                   {scoredCvs.map((cv) => {
//                     const cvId = cv.id ?? cv.Id;
//                     const score = cv.atsScore ?? 0;

//                     return (
//                       <div
//                         key={String(cvId)}
//                         className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4 hover:shadow-md hover:border-gray-300 transition-all cursor-pointer"
//                         onClick={() => handleOpenCv(cv)}
//                       >
//                         {/* Score ring */}
//                         <div
//                           className={`w-14 h-14 rounded-full border-2 flex items-center justify-center shrink-0 ${atsBg(score)}`}
//                         >
//                           <span className={`text-lg font-bold ${atsColor(score)}`}>{score}</span>
//                         </div>

//                         <div className="flex-1 min-w-0">
//                           <div className="flex items-center gap-2 mb-1">
//                             <p className="font-semibold text-gray-900 text-sm">CV #{String(cvId)}</p>
//                             <span
//                               className={`text-xs font-medium px-2 py-0.5 rounded-full border ${atsBg(score)} ${atsColor(score)}`}
//                             >
//                               {atsLabel(score)}
//                             </span>
//                           </div>
//                           {/* Score bar */}
//                           <div className="w-full bg-gray-100 rounded-full h-1.5 mt-2">
//                             <div
//                               className={`h-1.5 rounded-full transition-all ${
//                                 score >= 80
//                                   ? "bg-emerald-500"
//                                   : score >= 60
//                                   ? "bg-amber-400"
//                                   : "bg-red-400"
//                               }`}
//                               style={{ width: `${score}%` }}
//                             />
//                           </div>
//                         </div>

//                         <div className="text-right shrink-0">
//                           <p className="text-xs text-gray-400">
//                             {cv.updatedAt
//                               ? new Date(cv.updatedAt).toLocaleDateString("en-US", {
//                                   month: "short",
//                                   day: "numeric",
//                                 })
//                               : "—"}
//                           </p>
//                           <ChevronRight className="w-4 h-4 text-gray-300 mt-1 ml-auto" />
//                         </div>
//                       </div>
//                     );
//                   })}
//                 </div>

//                 {/* CTA to analyze more */}
//                 <div className="mt-8 bg-gradient-to-br from-slate-50 to-blue-50 rounded-2xl p-6 border border-gray-200 text-center">
//                   <p className="text-gray-600 text-sm mb-3">
//                     Want to improve your scores? Run a new ATS analysis with a specific job description.
//                   </p>
//                   <Button asChild className="bg-blue-900 hover:bg-blue-800 text-white">
//                     <Link to="/cv-scoring">
//                       <BarChart2 className="w-4 h-4 mr-2" />
//                       Run ATS Analysis
//                     </Link>
//                   </Button>
//                 </div>
//               </>
//             )}
//           </TabsContent>
//         </Tabs>
//       </div>
//     </div>
//   );
// };

// export default Profile;

//====================================================================================================

// Profile.tsx
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FileText,
  Briefcase,
  Mail,
  Eye,
  Trash2,
  Plus,
  Globe,
  Clock,
  BarChart2,
  Loader2,
  TrendingUp,
  ChevronRight,
  ExternalLink,
  Pencil,
  LayoutTemplate,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getUserCVs, deleteUserCv } from "../features/cv/services/cvTemplateService";

const PORTFOLIO_API = "https://localhost:7097/api/portfolio";

function getPortfolioAuthHeader(): HeadersInit {
  const token = localStorage.getItem("authToken");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

async function loadPortfolios(): Promise<Portfolio[]> {
  const res = await fetch(`${PORTFOLIO_API}/load`, { headers: getPortfolioAuthHeader() });
  if (!res.ok) throw new Error("Failed to load portfolios");
  return res.json();
}

async function deletePortfolio(id: number): Promise<void> {
  const res = await fetch(`${PORTFOLIO_API}/${id}`, {
    method: "DELETE",
    headers: getPortfolioAuthHeader(),
  });
  if (!res.ok) throw new Error("Failed to delete portfolio");
}

// ─── Types ───────────────────────────────────────────────────────────────────
interface UserData {
  fullName: string;
  email: string;
}

interface CV {
  id?: number | string;
  Id?: number | string;
  templateId?: string;
  TemplateId?: string;
  atsScore?: number;
  updatedAt?: string;
}

interface Portfolio {
  id: number;
  templateId: string;
  updatedAt: string;
  data?: Record<string, unknown>;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
function getUserFromStorage(): UserData {
  try {
    const raw = localStorage.getItem("user");
    if (raw) {
      const parsed = JSON.parse(raw) as UserData;
      if (parsed.fullName) return parsed;
    }
    const fullName = localStorage.getItem("fullName") ?? "User";
    const email = localStorage.getItem("email") ?? "";
    return { fullName, email };
  } catch {
    return { fullName: "User", email: "" };
  }
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function atsColor(score: number): string {
  if (score >= 80) return "text-emerald-600";
  if (score >= 60) return "text-amber-500";
  return "text-rose-500";
}

function atsBg(score: number): string {
  if (score >= 80) return "bg-emerald-50 border-emerald-200";
  if (score >= 60) return "bg-amber-50 border-amber-200";
  return "bg-rose-50 border-rose-200";
}

function atsLabel(score: number): string {
  if (score >= 80) return "Excellent";
  if (score >= 60) return "Good";
  return "Needs Work";
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionTo,
}: {
  icon: typeof FileText;
  title: string;
  description: string;
  actionLabel: string;
  actionTo: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center bg-white rounded-2xl border border-slate-200 border-dashed">
      <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mb-5 border border-slate-100 shadow-sm">
        <Icon className="w-8 h-8 text-indigo-600" />
      </div>
      <h3 className="text-xl font-semibold text-slate-900 mb-2">{title}</h3>
      <p className="text-sm text-slate-500 mb-8 max-w-sm">{description}</p>
      <Button asChild className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full px-6 shadow-md shadow-indigo-200 transition-all">
        <Link to={actionTo}>
          <Plus className="w-4 h-4 mr-2" />
          {actionLabel}
        </Link>
      </Button>
    </div>
  );
}

function SectionLoader() {
  return (
    <div className="flex items-center justify-center py-32">
      <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
const Profile = () => {
  const navigate = useNavigate();
  const user = getUserFromStorage();

  const [cvs, setCvs] = useState<CV[]>([]);
  const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
  const [cvsLoading, setCvsLoading] = useState(true);
  const [portfoliosLoading, setPortfoliosLoading] = useState(true);

  // ── Load data ──────────────────────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      const data = await getUserCVs();
      if (data) setCvs(data as CV[]);
      setCvsLoading(false);
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const data = await loadPortfolios();
        setPortfolios(data ?? []);
      } catch {
        setPortfolios([]);
      } finally {
        setPortfoliosLoading(false);
      }
    })();
  }, []);

  // ── Actions ────────────────────────────────────────────────────────────────
  const handleDeleteCv = async (e: React.MouseEvent, id: string | number) => {
    e.stopPropagation();
    if (!window.confirm("Delete this CV? This action cannot be undone.")) return;
    const ok = await deleteUserCv(id);
    if (ok) {
      setCvs((prev) => prev.filter((cv) => (cv.id ?? cv.Id) !== id));
    } else {
      alert("Failed to delete. Please try again.");
    }
  };

  const handleDeletePortfolio = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    if (!window.confirm("Delete this portfolio? This action cannot be undone.")) return;
    try {
      await deletePortfolio(id);
      setPortfolios((prev) => prev.filter((p) => p.id !== id));
    } catch {
      alert("Failed to delete. Please try again.");
    }
  };

  const handleOpenCv = (cv: CV) => {
    const cvId = cv.id ?? cv.Id;
    const templateId = cv.templateId ?? cv.TemplateId ?? "blank";
    navigate(`/editor/${templateId}?cvId=${cvId}`);
  };

  const scoredCvs = cvs.filter((cv) => cv.atsScore != null && cv.atsScore > 0);
  const avgAts =
    scoredCvs.length > 0
      ? Math.round(scoredCvs.reduce((s, cv) => s + (cv.atsScore ?? 0), 0) / scoredCvs.length)
      : null;

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans pb-24">
      {/* ── Modern Hero Banner ──────────────────────────────────────────────── */}
      <div className="relative h-64 bg-slate-950 overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_100%)]"></div>
        <div className="absolute top-[-20%] left-[-10%] w-[40%] h-[140%] rounded-full bg-indigo-600/20 blur-[120px]"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[30%] h-[120%] rounded-full bg-violet-600/20 blur-[100px]"></div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-24 relative z-10">

        {/* ── Profile Card ──────────────────────────────────────────────────── */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 mb-10">
          <div className="flex flex-col sm:flex-row gap-6 items-start">
            <div className="shrink-0 -mt-16 sm:-mt-20 ring-4 ring-white rounded-full shadow-lg bg-white p-1">
              <Avatar className="w-24 h-24 sm:w-32 sm:h-32 bg-gradient-to-br bg-blue-900">
                <AvatarFallback className="text-white text-3xl font-bold bg-transparent">
                  {getInitials(user.fullName)}
                </AvatarFallback>
              </Avatar>
            </div>

            <div className="flex-1 w-full pt-2">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                    {user.fullName}
                  </h1>
                  <span className="flex items-center gap-2 text-sm text-slate-500 mt-1.5">
                    <Mail className="w-4 h-4 text-indigo-500" />
                    {user.email}
                  </span>
                </div>
                <div className="flex gap-3">
                  <Button
                    className="bg-blue-900 hover:bg-indigo-700 text-white rounded-full shadow-sm"
                    onClick={() => navigate("/build-cv")}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    New CV
                  </Button>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-slate-100">
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                  <p className="text-xs text-slate-500 font-medium mb-1 uppercase tracking-wider">CVs Created</p>
                  <p className="text-3xl font-bold text-slate-900">{cvs.length}</p>
                </div>
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                  <p className="text-xs text-slate-500 font-medium mb-1 uppercase tracking-wider">Portfolios</p>
                  <p className="text-3xl font-bold text-slate-900">{portfolios.length}</p>
                </div>
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                  <p className="text-xs text-slate-500 font-medium mb-1 uppercase tracking-wider">Analyzed CVs</p>
                  <p className="text-3xl font-bold text-slate-900">{scoredCvs.length}</p>
                </div>
                {avgAts !== null && (
                  <div className={`${atsBg(avgAts)} rounded-2xl p-4 border`}>
                    <p className={`text-xs font-medium mb-1 uppercase tracking-wider ${atsColor(avgAts)}`}>Avg. ATS</p>
                    <p className={`text-3xl font-bold ${atsColor(avgAts)}`}>{avgAts}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ── Modern Tabs ────────────────────────────────────────────────────── */}
        <Tabs defaultValue="cvs" className="w-full">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <TabsList className="bg-slate-200/50 p-1 rounded-xl h-auto">
              <TabsTrigger
                value="cvs"
                className="gap-2 rounded-lg py-2.5 px-6 text-sm font-medium transition-all data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm text-slate-500 hover:text-slate-700"
              >
                <FileText className="w-4 h-4" />
                My CVs
                <span className="ml-1.5 bg-slate-100 text-slate-600 text-[10px] font-bold px-2 py-0.5 rounded-md">
                  {cvs.length}
                </span>
              </TabsTrigger>
              <TabsTrigger
                value="portfolios"
                className="gap-2 rounded-lg py-2.5 px-6 text-sm font-medium transition-all data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm text-slate-500 hover:text-slate-700"
              >
                <Globe className="w-4 h-4" />
                Portfolios
                <span className="ml-1.5 bg-slate-100 text-slate-600 text-[10px] font-bold px-2 py-0.5 rounded-md">
                  {portfolios.length}
                </span>
              </TabsTrigger>
              <TabsTrigger
                value="ats"
                className="gap-2 rounded-lg py-2.5 px-6 text-sm font-medium transition-all data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm text-slate-500 hover:text-slate-700"
              >
                <BarChart2 className="w-4 h-4" />
                ATS Scores
              </TabsTrigger>
            </TabsList>
          </div>

          {/* ════ CVs Tab ════════════════════════════════════════════════════ */}
          <TabsContent value="cvs" className="m-0 focus-visible:outline-none focus-visible:ring-0">
            {cvsLoading ? (
              <SectionLoader />
            ) : cvs.length === 0 ? (
              <EmptyState
                icon={FileText}
                title="Your CV library is empty"
                description="Start building a standout, ATS-friendly resume using our intelligent templates."
                actionLabel="Create Your First CV"
                actionTo="/build-cv"
              />
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {cvs.map((cv) => {
                  const cvId = cv.id ?? cv.Id;
                  const templateId = cv.templateId ?? cv.TemplateId ?? "blank";
                  const score = cv.atsScore ?? 0;

                  return (
                    <div
                      key={String(cvId)}
                      onClick={() => handleOpenCv(cv)}
                      className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col"
                    >
                      {/* ── Live CV Thumbnail Image via inline iframe ── */}
                      {/* We use 1280px width so it renders a full desktop view and doesn't push the paper out of frame */}
                      <div className="relative h-64 w-full bg-[#f8fafc] border-b border-slate-100 overflow-hidden">
                        <iframe
                          src={`/cv-preview/${cvId}`}
                          title={`CV #${cvId} preview`}
                          loading="lazy"
                          className="absolute border-none pointer-events-none"
                          style={{
                            width: "1280px", 
                            height: "1400px", 
                            transform: "scale(0.24)", 
                            transformOrigin: "top center",
                            top: "0",
                            left: "50%",
                            marginLeft: "-640px", 
                            background: "transparent",
                          }}
                        />

                        {/* Hover Overlay — CV */}
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-end pb-5 gap-2">
                          <div className="flex gap-2 translate-y-3 group-hover:translate-y-0 transition-transform duration-200 ease-out">
                            <Button
                              size="sm"
                              className="bg-white text-slate-900 hover:bg-slate-100 shadow-lg rounded-full font-semibold"
                              onClick={(e) => { e.stopPropagation(); handleOpenCv(cv); }}
                            >
                              <Pencil className="w-3.5 h-3.5 mr-1.5" /> Edit
                            </Button>
                            <Button
                              size="sm"
                              className="bg-white/15 border border-white/30 text-white hover:bg-white/25 rounded-full font-semibold backdrop-blur-none"
                              onClick={(e) => { e.stopPropagation(); window.open(`/cv-preview/${cvId}`, "_blank"); }}
                            >
                              <Eye className="w-3.5 h-3.5 mr-1.5" /> Preview
                            </Button>
                          </div>
                        </div>
                      </div>

                      {/* Card Info */}
                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <p className="font-semibold text-slate-900 text-base">Resume #{String(cvId)}</p>
                              <p className="text-xs text-slate-500 mt-1 capitalize font-medium flex items-center gap-1.5">
                                <LayoutTemplate className="w-3.5 h-3.5 text-slate-400" />
                                {templateId} template
                              </p>
                            </div>
                            {score > 0 && (
                              <span className={`text-xs font-bold px-2.5 py-1 rounded-md border ${atsBg(score)} ${atsColor(score)} shadow-sm`}>
                                ATS {score}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-100">
                          <span className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" />
                            {cv.updatedAt
                              ? new Date(cv.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                              : "Just now"}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-full hover:bg-rose-50 hover:text-rose-500 text-slate-400 transition-colors"
                            onClick={(e) => handleDeleteCv(e, cvId!)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Add new card placeholder */}
                <Link
                  to="/editor?mode=blank"
                  className="group bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center gap-4 p-8 min-h-[380px] hover:border-indigo-400 hover:bg-indigo-50/30 transition-all cursor-pointer"
                >
                  <div className="w-14 h-14 bg-white shadow-sm border border-slate-100 group-hover:border-indigo-200 group-hover:bg-indigo-100 rounded-full flex items-center justify-center transition-colors">
                    <Plus className="w-6 h-6 text-slate-400 group-hover:text-indigo-600 transition-colors" />
                  </div>
                  <p className="text-sm font-semibold text-slate-500 group-hover:text-indigo-700 transition-colors">
                    Create New CV
                  </p>
                </Link>
              </div>
            )}
          </TabsContent>

          {/* ════ Portfolios Tab ═════════════════════════════════════════════ */}
          <TabsContent value="portfolios" className="m-0 focus-visible:outline-none focus-visible:ring-0">
            {portfoliosLoading ? (
              <SectionLoader />
            ) : portfolios.length === 0 ? (
              <EmptyState
                icon={Globe}
                title="No active portfolios"
                description="Showcase your professional journey with a stunning, customizable website."
                actionLabel="Build a Portfolio"
                actionTo="/portfolio-generation"
              />
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {portfolios.map((p) => (
                  <div
                    key={p.id}
                    className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col"
                    onClick={() => navigate(`/portfolio-generation?portfolioId=${p.id}&templateId=${p.templateId}`)}
                  >
                    {/* ── Live portfolio preview via inline iframe ── */}
                    <div className="relative h-56 w-full bg-slate-900 border-b border-slate-200 overflow-hidden">
                      <iframe
                        src={`/view/${p.id}`}
                        title={`Portfolio #${p.id} preview`}
                        loading="lazy"
                        className="absolute border-none pointer-events-none bg-white"
                        style={{
                          width: "1280px",
                          height: "800px",
                          transform: "scale(0.28)",
                          transformOrigin: "top center",
                          top: 0,
                          left: "50%",
                          marginLeft: "-640px",
                        }}
                      />

                      {/* Hover Overlay — Portfolio */}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-end pb-5 gap-2">
                        <div className="flex gap-2 translate-y-3 group-hover:translate-y-0 transition-transform duration-200 ease-out">
                          <Button
                            size="sm"
                            className="bg-white text-slate-900 hover:bg-slate-100 shadow-lg rounded-full font-semibold"
                            onClick={(e) => { e.stopPropagation(); navigate(`/portfolio-generation?portfolioId=${p.id}&templateId=${p.templateId}`); }}
                          >
                            <Pencil className="w-3.5 h-3.5 mr-1.5" /> Edit
                          </Button>
                          <Button
                            size="sm"
                            className="bg-white/15 border border-white/30 text-white hover:bg-white/25 rounded-full font-semibold"
                            onClick={(e) => { e.stopPropagation(); window.open(`/view/${p.id}`, "_blank"); }}
                          >
                            <ExternalLink className="w-3.5 h-3.5 mr-1.5" /> View Live
                          </Button>
                        </div>
                      </div>
                    </div>

                    {/* Card info */}
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div className="flex items-start justify-between mb-3">
                        <div className="min-w-0 pr-3">
                          <p className="font-semibold text-slate-900 text-base truncate">
                            Portfolio Site #{p.id}
                          </p>
                          <p className="text-xs text-slate-500 mt-1 truncate capitalize font-medium flex items-center gap-1.5">
                            <LayoutTemplate className="w-3.5 h-3.5 text-slate-400" />
                            {p.templateId} Theme
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0 shadow-sm">
                          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                          Live
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-4 mt-2 border-t border-slate-100">
                        <span className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" />
                          {p.updatedAt
                            ? new Date(p.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                            : "—"}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-full hover:bg-rose-50 hover:text-rose-500 text-slate-400 transition-colors"
                          onClick={(e) => handleDeletePortfolio(e, p.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Add new */}
                <Link
                  to="/portfolio-generation"
                  className="group bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center gap-4 p-8 min-h-[350px] hover:border-violet-400 hover:bg-violet-50/30 transition-all"
                >
                  <div className="w-14 h-14 bg-white shadow-sm border border-slate-100 group-hover:border-violet-200 group-hover:bg-violet-100 rounded-full flex items-center justify-center transition-colors">
                    <Plus className="w-6 h-6 text-slate-400 group-hover:text-violet-600 transition-colors" />
                  </div>
                  <p className="text-sm font-semibold text-slate-500 group-hover:text-violet-700 transition-colors">
                    Create New Portfolio
                  </p>
                </Link>
              </div>
            )}
          </TabsContent>

          {/* ════ ATS Scores Tab ═════════════════════════════════════════════ */}
          <TabsContent value="ats" className="m-0 focus-visible:outline-none focus-visible:ring-0">
            {cvsLoading ? (
              <SectionLoader />
            ) : scoredCvs.length === 0 ? (
              <EmptyState
                icon={BarChart2}
                title="No ATS analysis found"
                description="Scan your resume against job descriptions to discover matching keywords and scoring."
                actionLabel="Analyze My CV"
                actionTo="/cv-scoring"
              />
            ) : (
              <div className="max-w-4xl mx-auto">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-slate-900">Analysis History</h2>
                  <Button asChild className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-sm">
                    <Link to="/cv-scoring">
                      <TrendingUp className="w-4 h-4 mr-2" />
                      New Scan
                    </Link>
                  </Button>
                </div>

                <div className="space-y-4">
                  {scoredCvs.map((cv) => {
                    const cvId = cv.id ?? cv.Id;
                    const score = cv.atsScore ?? 0;

                    return (
                      <div
                        key={String(cvId)}
                        className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-5 hover:shadow-md transition-all cursor-pointer"
                        onClick={() => handleOpenCv(cv)}
                      >
                        <div className={`w-16 h-16 rounded-2xl border-2 flex items-center justify-center shrink-0 ${atsBg(score)} shadow-sm`}>
                          <span className={`text-xl font-black ${atsColor(score)}`}>{score}</span>
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-1.5">
                            <p className="font-bold text-slate-900 text-base">Resume #{String(cvId)}</p>
                            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${atsBg(score)} ${atsColor(score)}`}>
                              {atsLabel(score)}
                            </span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-2 mt-2">
                            <div
                              className={`h-2 rounded-full transition-all ${
                                score >= 80 ? "bg-emerald-500" : score >= 60 ? "bg-amber-400" : "bg-rose-400"
                              }`}
                              style={{ width: `${score}%` }}
                            />
                          </div>
                        </div>

                        <div className="text-right shrink-0 pl-4 border-l border-slate-100">
                          <p className="text-xs font-medium text-slate-400 mb-2">
                            {cv.updatedAt
                              ? new Date(cv.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })
                              : "—"}
                          </p>
                          <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-50 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 transition-colors">
                            <ChevronRight className="w-4 h-4" />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Profile;