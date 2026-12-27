import { useEffect } from 'react';
import { useEditorStore } from '../editor/management/universal-store';
import { template2DefaultData } from './template2-default-data';
import "./index.css";

import Hero from './sections/Hero';
import About from './sections/About';
import Projects from './sections/Projects';
import Experience from './sections/Experience';
import Testimonials from './sections/Testimonials';
import Contact from './sections/Contact';
import Footer from './sections/Footer';



const Template2 = () => {
  const { portfolioData, setTemplate, currentTemplateId } = useEditorStore();

  useEffect(() => {
    if (!currentTemplateId || currentTemplateId !== 'light-modern-portfolio-v2') {
      console.log('🎨 Initializing Template 2 with default data');
      setTemplate('light-modern-portfolio-v2');
    }
  }, [currentTemplateId, setTemplate]);

  if (!portfolioData || Object.keys(portfolioData).length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4" />
          <p className="text-white/60">Loading template data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
      {/* Hero Section */}
      {portfolioData.hero && <Hero />}
      
      {/* About Section */}
      {portfolioData.about && <About />}
      
      {/* Projects Section */}
      {portfolioData.projects && <Projects />}
      
      {/* Experience Section */}
      {portfolioData.experience && <Experience />}
      
      {/* Testimonials Section */}
      {portfolioData.testimonials && <Testimonials />}
      
      {/* Contact Section */}
      {portfolioData.contact && <Contact />}
      
      {/* Footer */}
      {portfolioData.footer && <Footer />}
    </div>
  );
};

export default Template2;