import { useEffect, useState } from "react";
import { loadPortfolioByTemplate } from "./portfolioApi";
import { useEditorStore } from "./universal-store";
import { FaEdit, FaEye, FaDownload, FaUpload, FaSave, FaCloud, FaExternalLinkAlt } from "react-icons/fa";
import { TemplateLoader } from "./TemplateLoader";
import toast, { Toaster } from "react-hot-toast";
import { getTemplate } from "./template-registry";

interface UniversalEditorSimpleProps {
  initialTemplateId?: string;
}

const UniversalEditor = ({ initialTemplateId }: UniversalEditorSimpleProps) => {
  const [isInitializing, setIsInitializing] = useState(true);

  const {
    currentTemplateId,
    currentSchema,
    isEditing,
    toggleEditing,
    setTemplate,
    exportData,
    importData,
    validateAll,
    validationErrors,
    saveToServer,
    isSaving,
    currentPortfolioId,
  } = useEditorStore();

  useEffect(() => {
    const init = async () => {
      if (!initialTemplateId) {
        setIsInitializing(false);
        return;
      }

      const token = localStorage.getItem("authToken");

      if (!token) {
        setTemplate(initialTemplateId);
        setIsInitializing(false);
        return;
      }

      try {
        const portfolio = await loadPortfolioByTemplate(initialTemplateId);

        if (portfolio) {
          const template = getTemplate(portfolio.templateId);

          if (template) {
            useEditorStore.setState({
              currentTemplateId: portfolio.templateId,
              currentSchema: template.schema,
              portfolioData: JSON.parse(portfolio.data),
              sectionsOrder: JSON.parse(portfolio.sectionsOrder),
              currentPortfolioId: portfolio.id,
              activeSection: template.schema.defaultSectionOrder[0] || null,
              isLoadingFromServer: false,
            });
          } else {
            useEditorStore.getState().hydrateTemplate(initialTemplateId);
          }
        } else {
          useEditorStore.setState({
            portfolioData: {},
            currentPortfolioId: null,
          });
          useEditorStore.getState().setTemplate(initialTemplateId);
        }
      } catch (err) {
        console.error(err);
        setTemplate(initialTemplateId);
      } finally {
        setIsInitializing(false);
      }
    };

    init();
  }, [initialTemplateId]);

  useEffect(() => {
    console.log("📊 Editor State:", {
      currentTemplateId,
      hasSchema: !!currentSchema,
      isEditing,
    });
  }, [currentTemplateId, currentSchema, isEditing]);

  const handleExport = () => {
    const data = exportData();
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `portfolio-${currentTemplateId}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json";
    input.onchange = (e: any) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        if (importData(content)) {
          alert("Data imported successfully!");
        } else {
          alert("Failed to import data. Please check the file format.");
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const handleValidate = () => {
    const isValid = validateAll();
    if (isValid) {
      alert("All sections are valid!");
    } else {
      const errorCount = Object.values(validationErrors).flat().length;
      alert(`Found ${errorCount} validation error(s). Check the console for details.`);
      console.log("Validation errors:", validationErrors);
    }
  };

  const handleSave = async () => {
    const token = localStorage.getItem("authToken");
    if (!token) {
      toast.error("Please login first to save your portfolio");
      return;
    }

    const result = await saveToServer();
    if (result.success) {
      toast.success(currentPortfolioId ? "Portfolio updated!" : "Portfolio saved!");
    } else {
      toast.error("Failed to save. Please try again.");
    }
  };

  const handleShare = () => {
    if (!currentPortfolioId) {
      toast.error("Please save your portfolio first to get a link!");
      return;
    }

    const publicUrl = `${window.location.origin}/view/${currentPortfolioId}`;

    navigator.clipboard.writeText(publicUrl).then(() => {
      toast.success("Link copied to clipboard!");
    }).catch(() => {
      toast.error("Failed to copy link");
    });

    window.open(publicUrl, "_blank");
  };

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4" />
          <p className="text-white/60">Loading your portfolio...</p>
        </div>
      </div>
    );
  }

  if (!currentSchema) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="text-center text-white space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4" />
          <p className="text-white/60">Loading schema...</p>
          <p className="text-sm text-white/40">Template ID: {currentTemplateId || "None"}</p>
          {!currentTemplateId && (
            <p className="text-yellow-500">
              No template ID provided. Check initialTemplateId prop.
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative">
      <Toaster position="top-center" />

      {/* Editor Toolbar */}
      <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-[100]">
        <div className="bg-black/80 backdrop-blur-sm border border-white/20 rounded-full px-6 py-3 flex items-center gap-4">
          {/* Template Name */}
          <span className="text-sm text-white/60 mr-2">{currentSchema.name}</span>

          {/* Edit/Preview Toggle */}
          <button
            onClick={toggleEditing}
            className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${
              isEditing
                ? "bg-blue-500 text-white"
                : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            {isEditing ? <FaEye /> : <FaEdit />}
            <span className="text-sm">{isEditing ? "Preview" : "Edit"}</span>
          </button>

          {/* Divider */}
          <div className="w-px h-6 bg-white/20" />

          {/* Export */}
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-all"
            title="Export data"
          >
            <FaDownload />
            <span className="text-sm">Export</span>
          </button>

          {/* Import */}
          <button
            onClick={handleImport}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-all"
            title="Import data"
          >
            <FaUpload />
            <span className="text-sm">Import</span>
          </button>

          {/* Validate */}
          {isEditing && (
            <button
              onClick={handleValidate}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-all"
              title="Validate all sections"
            >
              <FaSave />
              <span className="text-sm">Validate</span>
            </button>
          )}

          {/* Divider */}
          <div className="w-px h-6 bg-white/20" />

          {/* Share & Live Preview */}
          <button
            onClick={handleShare}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-blue-600 text-white hover:bg-blue-700 transition-all"
            title="Share & Live Preview"
          >
            <FaExternalLinkAlt className="text-xs" />
            <span className="text-sm">Live View</span>
          </button>

          {/* Save to Server */}
          <button
            onClick={handleSave}
            disabled={isSaving}
            className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${
              isSaving
                ? "bg-blue-900/50 text-white/50 cursor-not-allowed"
                : "bg-blue-900 text-white hover:bg-purple-600"
            }`}
          >
            <FaCloud />
            <span className="text-sm">
              {isSaving ? "Saving..." : currentPortfolioId ? "Update" : "Save"}
            </span>
          </button>
        </div>
      </div>

      {/* Render Template */}
      {currentTemplateId ? (
        <TemplateLoader templateId={currentTemplateId} />
      ) : (
        <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
          <p>No template ID specified</p>
        </div>
      )}
    </div>
  );
};

export default UniversalEditor;