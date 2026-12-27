import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Eye,
  Heart,
  Loader2,
  Filter,
  Search,
  Sparkles,
  Plus,
  FileText,
} from "lucide-react";
import { getTemplates, UploadCv } from "../services/cvTemplateService";
import Footer from "@/components/Footer";

const API_BASE_URL = "https://localhost:7172";

interface Template {
  id: string | number;
  name: string;
  previewImageUrl?: string;
  category: string;
  style: string;
  popular: boolean;
  color: string;
}

export default function BuildCvPage() {
  const navigate = useNavigate();

  // --- State ---
  const [templates, setTemplates] = useState<Template[]>([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  
  const [isUploading, setIsUploading] = useState(false);

  const CARD_SIZE: "sm" | "md" | "lg" = "sm";

  const cardSizeConfig = {
    sm: {
      grid: "grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5",
      aspect: "aspect-[3/4]",
      gap: "gap-4",
      padding: "p-3",
      titleSize: "text-sm",
      subtitleSize: "text-xs",
      iconSize: "w-3 h-3",
      heartSize: "w-4 h-4",
    },
    md: {
      grid: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
      aspect: "aspect-[3/4]",
      gap: "gap-6",
      padding: "p-5",
      titleSize: "text-base",
      subtitleSize: "text-sm",
      iconSize: "w-4 h-4",
      heartSize: "w-5 h-5",
    },
    lg: {
      grid: "grid-cols-1 md:grid-cols-2",
      aspect: "aspect-[3/4]",
      gap: "gap-8",
      padding: "p-6",
      titleSize: "text-lg",
      subtitleSize: "text-sm",
      iconSize: "w-4 h-4",
      heartSize: "w-5 h-5",
    },
  };

  const card = cardSizeConfig[CARD_SIZE];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // --- Fetch templates ---
  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const data = await getTemplates();
        const mappedData = Array.isArray(data)
          ? data.map((item: any, index: number) => ({
              id: item.id || item.Id,
              name: item.name || item.Name || "Untitled Template",
              previewImageUrl:
                item.previewImageUrl || item.PreviewImageUrl
                  ? `${API_BASE_URL}${item.previewImageUrl || item.PreviewImageUrl}`
                  : undefined,
              category: item.Category || item.category || "Professional",
              style: item.Style || item.style || "Modern",
              color: item.Color || item.color || "blue",
              popular: index % 3 === 0,
            }))
          : [];
        setTemplates(mappedData);
      } catch (err) {
        console.error("Failed to load templates:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchTemplates();
  }, []);

  // --- Handlers ---
  const handleStartBlank = () => {
    navigate("/editor/blank");
  };

  const handleDocxUpload = async (file: File) => {
    if (!file.name.toLowerCase().endsWith(".docx")) {
      alert("Only DOCX files are supported.");
      return;
    }

    setIsUploading(true);
    try {
      const result = await UploadCv(file);

      if (result && result.html) {
        const styledImport = `
          <style>
            body { background-color: #f0f2f5 !important; margin: 0; }
            .cv-paper-container {
              background-color: white;
              width: 210mm;
              min-height: 297mm;
              margin: 30px auto;
              padding: 20mm;
              box-shadow: 0 0 15px rgba(0,0,0,0.1);
              box-sizing: border-box;
              font-family: 'Inter', 'Helvetica Neue', Helvetica, Arial, sans-serif;
              color: #1a1a1a;
              line-height: 1.5;
            }
            .cv-paper-container h1 { font-size: 26pt; margin-bottom: 5px; font-weight: 700 !important; text-transform: uppercase; border-bottom: 2px solid #333; padding-bottom: 10px; }
            .cv-paper-container h2 { font-size: 16pt; margin-top: 25px; margin-bottom: 10px; font-weight: 700 !important; color: #2c3e50; border-bottom: 1px solid #eee; }
            .cv-paper-container p { margin-bottom: 8px; font-size: 11pt; }
            .cv-paper-container p:nth-of-type(2) { color: #666; font-size: 10pt; margin-bottom: 20px; }
            .cv-paper-container strong, .cv-paper-container b { font-weight: 700 !important; }
            .cv-paper-container ul { padding-left: 20px; margin-bottom: 15px; }
            .cv-paper-container li { margin-bottom: 4px; }
            .cv-paper-container table { width: 100%; border-collapse: collapse; }
            .cv-paper-container td { vertical-align: top; padding: 5px 0; }
          </style>
          <div class="cv-paper-container">
            ${result.html}
          </div>
        `;

        sessionStorage.setItem("importedCvContent", styledImport);
        navigate("/editor/import");
      } else {
        throw new Error("Conversion failed.");
      }
    } catch (error: any) {
      console.error("Upload failed:", error);
      alert(error.message || "An error occurred.");
    } finally {
      setIsUploading(false);
    }
  };

  // --- Filter logic ---
  const filteredTemplates = templates.filter((t) => {
    const matchCategory = activeCategory === "All" || t.category === activeCategory;
    const matchSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  return (
    <div className="flex-1 flex flex-col bg-gray-50 w-full">
      
      <section className="pt-10 pb-16 px-4 bg-gradient-to-br from-blue-50 via-slate-50 to-blue-100 w-full">
        <div className="container mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/80 rounded-full mb-6 shadow-sm">
            <Sparkles className="w-4 h-4 text-blue-900" />
            <span className="text-sm font-medium text-gray-700">AI-Powered CV Builder</span>
          </div>

          <h1 className="text-5xl font-serif font-bold mb-4 text-gray-900">CV Templates</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Choose a template below, or start your own way.
          </p>

          <div className="flex flex-col md:flex-row gap-4 max-w-xl mx-auto mb-10">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search CV templates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900 transition-all text-gray-900"
              />
            </div>
            <Button variant="outline" size="lg" className="gap-2 bg-white text-gray-900">
              <Filter className="w-4 h-4" />
              Filters
            </Button>
          </div>

          {!searchQuery && (
            <div className="flex flex-col sm:flex-row gap-3 max-w-xl mx-auto">
              
              <div className="flex-1 group relative bg-white/70 backdrop-blur-sm border border-blue-200 hover:border-blue-400 hover:bg-white hover:shadow-md rounded-2xl px-5 py-4 transition-all duration-200 cursor-pointer">
                <input
                  type="file"
                  id="docx-upload-hero"
                  accept=".docx"
                  className="hidden"
                  disabled={isUploading}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleDocxUpload(file);
                  }}
                />
                <label htmlFor="docx-upload-hero" className="cursor-pointer flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-100 group-hover:bg-blue-200 flex items-center justify-center shrink-0 transition-colors">
                    {isUploading ? (
                      <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                    ) : (
                      <FileText className="w-4 h-4 text-blue-600" />
                    )}
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-semibold text-gray-900">Upload your CV</p>
                    <p className="text-xs text-gray-500">
                      {isUploading ? "Processing..." : "Import a .docx file to edit"}
                    </p>
                  </div>
                </label>
              </div>

              <div className="flex items-center justify-center">
                <span className="text-xs text-gray-400 font-medium bg-white/60 px-3 py-1 rounded-full border border-gray-200">
                  or
                </span>
              </div>

              <div
                className="flex-1 group bg-white/70 backdrop-blur-sm border border-purple-200 hover:border-purple-400 hover:bg-white hover:shadow-md rounded-2xl px-5 py-4 transition-all duration-200 cursor-pointer flex items-center gap-3"
                onClick={handleStartBlank}
              >
                <div className="w-9 h-9 rounded-xl bg-purple-100 group-hover:bg-purple-200 flex items-center justify-center shrink-0 transition-colors">
                  <Plus className="w-4 h-4 text-purple-600" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-gray-900">Start from Scratch</p>
                  <p className="text-xs text-gray-500">Blank canvas, your way</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="py-8 px-4 flex-1">
        <div className="container mx-auto">
          <p className="text-gray-600 mb-4">
            Showing <span className="font-semibold text-gray-900">{filteredTemplates.length}</span> templates
          </p>

          {loading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            </div>
          ) : filteredTemplates.length === 0 ? (
            <div className="text-center py-20 text-gray-500">No templates found.</div>
          ) : (
            <div className={`grid ${card.grid} ${card.gap}`}>
              {filteredTemplates.map((template, index) => (
                <div
                  key={template.id}
                  className="group bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer"
                  style={{ animationDelay: `${index * 50}ms` }}
                  onClick={() => navigate(`/editor/${template.id}`)}
                >
                  <div className={`relative ${card.aspect} overflow-hidden`}>
                    {template.previewImageUrl ? (
                      <img
                        src={template.previewImageUrl}
                        alt={template.name}
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full text-gray-400 bg-gray-100 text-xs">
                        No Preview Available
                      </div>
                    )}
                    {template.popular && (
                      <div className="absolute top-2 right-2 px-2 py-0.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-xs font-medium rounded-full">
                        Popular
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        size="sm"
                        className={`gap-1 bg-white text-gray-900 hover:bg-gray-100 border-none font-semibold ${card.titleSize}`}
                      >
                        <Eye className={card.iconSize} /> Use Template
                      </Button>
                    </div>
                  </div>

                  <div className={card.padding}>
                    <div className="flex items-center justify-between">
                      <div className="min-w-0">
                        <h3 className={`font-semibold text-gray-900 truncate ${card.titleSize}`}>
                          {template.name}
                        </h3>
                        <p className={`text-gray-500 truncate ${card.subtitleSize}`}>
                          {template.category} • {template.style}
                        </p>
                      </div>
                      <button
                        className="p-1 rounded-full hover:bg-gray-100 transition-colors shrink-0 ml-1"
                        onClick={(e) => {
                          e.stopPropagation();
                          // Add your heart click logic here if any
                        }}
                      >
                        <Heart className={`${card.heartSize} text-gray-400 hover:text-red-500 transition-colors`} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-20 px-4 bg-gradient-to-br from-blue-900 to-blue-800 text-white">
        <div className="container mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Build Your Perfect CV?
          </h2>
          <p className="text-lg text-blue-100 max-w-2xl mx-auto mb-8">
            Start creating a professional CV in minutes with our AI-powered builder. 
            No design skills needed.
          </p>
          <Button 
            size="lg" 
            className="bg-white text-blue-900 hover:bg-gray-100 font-semibold px-8"
            onClick={handleStartBlank}
          >
            Get Started Free
          </Button>
        </div>
      </section>  

      <Footer />
    </div>
  );
}