import { withSection, type InjectedSectionProps } from '../../editor/management/TemplateWrappers';
import { useBind } from '../../editor/management/inline-bindings';
import * as LucideIcons from 'lucide-react';



interface AboutData {
  sectionLabel: string;
  headingLine1: string;
  headingLine2: string;
  bioParagraphs: Array<{
    id: string;
    text: string;
  }>;
  quote: string;
  highlights: Array<{
    id: string;
    icon: string;
    title: string;
    description: string;
  }>;
}

const About = ({
  data,
  addArrayItem,
  removeArrayItem,
}: InjectedSectionProps) => {
  const aboutData = data as AboutData;
  const bind = useBind();

  // Helper to get Lucide icon component by name
  const getIconComponent = (iconName: string) => {
    return (LucideIcons as any)[iconName] || LucideIcons.Code2;
  };

  return (
    <section id="about" className="py-32 relative overflow-hidden">
      <div className="container mx-auto px-6 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left Column */}
          <div className="space-y-8">
            <div className="animate-fade-in">
              <span className="text-secondary-foreground text-sm font-medium tracking-wider uppercase">
                {bind.text('about.sectionLabel', { as: 'span', className: 'inline-block' })}
              </span>
            </div>

            <h2 className="text-4xl md:text-5xl font-bold leading-tight animate-fade-in animation-delay-100 text-secondary-foreground">
              {bind.text('about.headingLine1', { as: 'span', className: 'inline-block' })}
              <br />
              {bind.text('about.headingLine2', {
                as: 'span',
                className: 'font-serif italic font-normal text-white inline-block',
              })}
            </h2>

            <div className="space-y-4 text-muted-foreground animate-fade-in animation-delay-200">
              {aboutData.bioParagraphs.map((para, idx) => (
                <div key={para.id} className="relative group">
                  {bind.text(`about.bioParagraphs[${para.id}].text`, {
                    as: 'p',
                    multiline: true,
                    className: 'block',
                  })}
                  {bind.isEditing && (
                    <button
                      onClick={() => removeArrayItem('bioParagraphs', para.id)}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 text-xs opacity-0 group-hover:opacity-100"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
              {bind.isEditing && (
                <button
                  onClick={() => addArrayItem('bioParagraphs', { text: 'New paragraph...' })}
                  className="text-sm px-4 py-2 border border-dashed border-white/30 rounded hover:border-white/50"
                >
                  + Add Paragraph
                </button>
              )}
            </div>

            <div className="glass rounded-2xl p-6 glow-border animate-fade-in animation-delay-300">
              <p className="text-lg font-medium italic text-foreground">
                “
                {bind.text('about.quote', {
                  as: 'span',
                  multiline: true,
                  className: 'text-lg font-medium italic text-foreground',
                })}
                ”
              </p>
            </div>
          </div>

          {/* Right Column - Highlights */}
          <div className="grid sm:grid-cols-2 gap-6">
            {aboutData.highlights.map((item, idx) => {
              const IconComponent = getIconComponent(item.icon);
              return (
                <div
                  key={item.id}
                  className="glass p-6 rounded-2xl animate-fade-in relative group"
                  style={{ animationDelay: `${(idx + 1) * 100}ms` }}
                >
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 hover:bg-primary/20">
                    <IconComponent className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">
                    {bind.text(`about.highlights[${item.id}].title`, {
                      as: 'span',
                      className: 'inline-block',
                    })}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {bind.text(`about.highlights[${item.id}].description`, {
                      as: 'span',
                      multiline: true,
                      className: 'block',
                    })}
                  </p>
                  {bind.isEditing && (
                    <button
                      onClick={() => removeArrayItem('highlights', item.id)}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 text-xs opacity-0 group-hover:opacity-100"
                    >
                      ×
                    </button>
                  )}
                </div>
              );
            })}
            {bind.isEditing && (
              <button
                onClick={() => addArrayItem('highlights')}
                className="glass p-6 rounded-2xl border-2 border-dashed border-white/30 hover:border-white/50 flex items-center justify-center"
              >
                + Add Highlight
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default withSection({ sectionKey: 'about' })(About);
