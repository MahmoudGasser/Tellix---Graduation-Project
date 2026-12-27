import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useEditorStore } from "./editor/management/universal-store";
import { TemplateLoader } from "./editor/management/TemplateLoader";

const PublicPortfolioView = () => {
  const { id } = useParams<{ id: string }>();
  const { loadPublicFromServer } = useEditorStore(); 
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchPortfolio = async () => {
      if (id) {
        try {
          const success = await loadPublicFromServer(Number(id));
          if (!success) {
            setError(true);
          }
        } catch (err) {
          console.error("Error loading portfolio:", err);
          setError(true);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchPortfolio();
  }, [id, loadPublicFromServer]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4" />
          <p className="text-white/60">Loading Portfolio...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">404</h1>
          <p className="text-gray-400">Portfolio not found or private.</p>
        </div>
      </div>
    );
  }

  const currentTemplateId = useEditorStore.getState().currentTemplateId;

  return (
    <div className="min-h-screen bg-white">
      {currentTemplateId ? (
        <TemplateLoader templateId={currentTemplateId} />
      ) : (
        <div className="text-center p-10">Invalid Template</div>
      )}
    </div>
  );
};

export default PublicPortfolioView;