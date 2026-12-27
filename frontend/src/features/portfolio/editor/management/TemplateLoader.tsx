import { lazy, Suspense, useMemo } from 'react';
import { getAllTemplates, getTemplate } from './template-registry';
import { EditorProvider } from './inline-bindings';

interface TemplateLoaderProps {
  templateId: string;
}

export const TemplateLoader = ({ templateId }: TemplateLoaderProps) => {
  const template = getTemplate(templateId);
  
  if (!template) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold text-red-500">Template Not Found</h1>
          <p className="text-gray-400">Template ID: "{templateId}"</p>
          <div className="text-sm text-left bg-gray-800 p-4 rounded max-w-md mx-auto">
            <p className="font-semibold mb-2">Available templates:</p>
            <ul className="space-y-1">
              {getAllTemplates().map((t) => (
                <li key={t.schema.id} className="text-blue-400">• {t.schema.id}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    );
  }

  const TemplateComponent = useMemo(() => lazy(template.loader), [templateId]);
  
  return (
    <EditorProvider>
      <Suspense 
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-gray-900">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4" />
              <p className="text-white/60">Loading template...</p>
            </div>
          </div>
        }
      >
        <TemplateComponent />
      </Suspense>
    </EditorProvider>
  );
};
