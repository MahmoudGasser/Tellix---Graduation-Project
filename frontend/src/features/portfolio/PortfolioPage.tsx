import { useEffect, useState } from 'react';
import { useEditorStore } from './editor/management/universal-store';
import TemplateGallery from './TemplateGallery';
import UniversalEditor from './editor/management/UniversalEditor';
import { FaArrowLeft, FaSpinner } from 'react-icons/fa';

type ViewMode = 'gallery' | 'editor';

interface AppState {
  view: ViewMode;
  selectedTemplateId: string | null;
}

export const App = () => {
  const [appState, setAppState] = useState<AppState>({
    view: 'gallery',
    selectedTemplateId: null,
  });
  const [isCreating, setIsCreating] = useState(false);
  const { setTemplate, currentTemplateId } = useEditorStore();

  useEffect(() => {
    if (currentTemplateId) {
      setAppState({
        view: 'editor',
        selectedTemplateId: currentTemplateId,
      });
    }
  }, []);

  // Handle navigation
  const goToGallery = () => {
    useEditorStore.setState({
      currentTemplateId: null,
      currentSchema: null,
      portfolioData: {},
      sectionsOrder: [],
      currentPortfolioId: null,
    });

    useEditorStore.persist.clearStorage();

    setAppState({
      view: 'gallery',
      selectedTemplateId: null,
    });
  };

  const goToEditor = (templateId: string) => {
    setAppState({
      view: 'editor',
      selectedTemplateId: templateId,
    });
  };

  // Handle template selection from gallery
  // const handleTemplateSelect = (templateId: string) => {
  //   setIsCreating(true);

  //   setTimeout(() => {
  //     setTemplate(templateId);
  //     goToEditor(templateId);
  //     setIsCreating(false);
  //   }, 500);
  // };

  const handleTemplateSelect = (templateId: string) => {
    setTemplate(templateId);
    goToEditor(templateId);
  };
  // Render loading screen during creation
  if (isCreating) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 flex items-center justify-center">
        <div className="text-center text-white">
          <FaSpinner className="animate-spin text-6xl mb-4 mx-auto text-blue-500" />
          <p className="text-xl">Setting up your portfolio...</p>
        </div>
      </div>
    );
  }

  // Render based on view mode
  return (
    <div className="min-h-screen">
      {/* Gallery View */}
      {appState.view === 'gallery' && (
        <TemplateGallery onSelectTemplate={handleTemplateSelect} />
      )}

      {/* Editor View - Fullscreen Overlay */}
      {appState.view === 'editor' && appState.selectedTemplateId && (
        <div className="fixed inset-0 z-[9999] bg-gray-900 overflow-y-auto w-screen h-screen">
          {/* Back Button */}
          <button
            onClick={goToGallery}
            className="fixed top-6 left-6 z-[200] flex items-center gap-2 px-4 py-2 bg-black/80 backdrop-blur-sm border border-white/20 rounded-full text-white hover:bg-black/90 transition-all"
          >
            <FaArrowLeft />
            <span>Back to Gallery</span>
          </button>

          <UniversalEditor initialTemplateId={appState.selectedTemplateId} />
        </div>
      )}
    </div>
  );
};

export default App;
