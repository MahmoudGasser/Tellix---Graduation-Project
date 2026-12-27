import { useEffect } from 'react';
import { useEditorStore } from '../editor/management/universal-store';

// Import all section components
import Hero from './sections/Hero';
import RecentProjects from './sections/RecentProjects';
import Experience from './sections/Experience';
import Clients from './sections/Clients';
import Approach from './sections/Approach';
import Footer from './sections/Footer';
import BentoGrid from './components/ui/BentoGrid';
import "../template-2/index.css";

const Template1 = () => {
  const { portfolioData, setTemplate, currentTemplateId } = useEditorStore();

  useEffect(() => {
    if (!currentTemplateId || currentTemplateId !== 'dark-portfolio-v1') {
      setTemplate('dark-portfolio-v1');
    }
  }, [currentTemplateId, setTemplate]);

  if (!portfolioData || Object.keys(portfolioData).length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#000319] text-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4" />
          <p className="text-white/60">Loading template data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#000319] text-white">
      {portfolioData.hero && <Hero />}
      {portfolioData.grid && <BentoGrid />}
      {portfolioData.projects && <RecentProjects />}
      {portfolioData.experience && <Experience />}
      {/* {portfolioData.testimonials && <Clients />} */}
      {portfolioData.approach && <Approach />}
      {portfolioData.footer && <Footer />}
    </div>
  );
};

export default Template1;