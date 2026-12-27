import { withSection, type InjectedSectionProps } from '../../editor/management/TemplateWrappers';
import { useBind } from '../../editor/management/inline-bindings';

// ==========================================
// EXPERIENCE SECTION - UNIVERSAL VERSION
// ==========================================

interface ExperienceData {
  sectionLabel: string;
  headingLine1: string;
  headingLine2: string;
  description: string;
  items: Array<{
    id: string;
    period: string;
    role: string;
    company: string;
    description: string;
    current: string;
    technologies: Array<{
      id: string;
      name: string;
    }>;
  }>;
}

const Experience = ({
  data,
  addArrayItem,
  removeArrayItem,
  updateArrayItem,
}: InjectedSectionProps) => {
  const experienceData = data as ExperienceData;
  const bind = useBind();

  return (
    <section id="experience" className="py-32 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl -translate-y-1/2" />

      <div className="container mx-auto px-6 relative z-10">
        {/* Section Header */}
        <div className="max-w-3xl mb-16">
          <span className="text-secondary-foreground text-sm font-medium tracking-wider uppercase animate-fade-in">
            {bind.text('experience.sectionLabel', { as: 'span', className: 'inline-block' })}
          </span>
          
          <h2 className="text-4xl md:text-5xl font-bold mt-4 mb-6 animate-fade-in animation-delay-100 text-secondary-foreground">
            {bind.text('experience.headingLine1', { as: 'span', className: 'inline-block' })}{' '}
            <span className="font-serif italic font-normal text-white">
              {bind.text('experience.headingLine2', { as: 'span', className: 'inline-block' })}
            </span>
          </h2>

          <p className="text-muted-foreground animate-fade-in animation-delay-200">
            {bind.text('experience.description', {
              as: 'span',
              multiline: true,
              className: 'block',
            })}
          </p>
        </div>

        {/* Timeline */}
        <div className="relative">
          <div className="timeline-glow absolute left-0 md:left-1/2 top-0 bottom-0 w-[2px] bg-gradient-to-b from-primary/70 via-primary/30 to-transparent md:-translate-x-1/2 shadow-[0_0_25px_rgba(32,178,166,0.8)]" />

          {/* Experience Items */}
          <div className="space-y-12">
            {experienceData.items.map((exp, idx) => (
              <div
                key={exp.id}
                className="relative grid md:grid-cols-2 gap-8 animate-fade-in group"
                style={{ animationDelay: `${(idx + 1) * 150}ms` }}
              >
                {/* Timeline Dot */}
                <div className="absolute left-0 md:left-1/2 top-0 w-3 h-3 bg-primary rounded-full -translate-x-1/2 ring-4 ring-background z-10">
                  {exp.current === 'true' && (
                    <span className="absolute inset-0 rounded-full bg-primary animate-ping opacity-75" />
                  )}
                </div>

                {/* Content */}
                <div
                  className={`pl-8 md:pl-0 ${
                    idx % 2 === 0
                      ? 'md:pr-16 md:text-right'
                      : 'md:col-start-2 md:pl-16'
                  }`}
                >
                    <div className="glass p-6 rounded-2xl border border-primary/30 hover:border-primary/50 transition-all duration-500 relative">
                      <span className="text-sm text-primary font-medium">
                      {bind.text(`experience.items[${exp.id}].period`, {
                        as: 'span',
                        className: 'inline-block',
                      })}
                      </span>
                      
                      <h3 className="text-xl font-semibold mt-2">
                      {bind.text(`experience.items[${exp.id}].role`, {
                        as: 'span',
                        className: 'inline-block',
                      })}
                      </h3>
                      
                      <p className="text-muted-foreground">
                      {bind.text(`experience.items[${exp.id}].company`, {
                        as: 'span',
                        className: 'inline-block',
                      })}
                      </p>
                      
                      <p className="text-sm text-muted-foreground mt-4">
                      {bind.text(`experience.items[${exp.id}].description`, {
                        as: 'span',
                        multiline: true,
                        className: 'block',
                      })}
                      </p>
                    
                    {/* Technologies */}
                    <div
                      className={`flex flex-wrap gap-2 mt-4 ${
                        idx % 2 === 0 ? 'md:justify-end' : ''
                      }`}
                    >
                      {exp.technologies.map((tech) => (
                        <span
                          key={tech.id}
                          className="px-3 py-1 bg-surface text-xs rounded-full text-muted-foreground relative group/tech"
                        >
                          {bind.text(`experience.items[${exp.id}].technologies[${tech.id}].name`, {
                            as: 'span',
                            className: 'inline-block',
                          })}
                          {bind.isEditing && (
                            <button
                              onClick={() => {
                                const updatedTechs = exp.technologies.filter(t => t.id !== tech.id);
                                updateArrayItem('items', exp.id, { technologies: updatedTechs });
                              }}
                              className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 text-[10px] opacity-0 group-hover/tech:opacity-100"
                            >
                              ×
                            </button>
                          )}
                        </span>
                      ))}
                      {bind.isEditing && (
                        <button
                          onClick={() => {
                            const newTech = { id: `tech-${Date.now()}`, name: 'Tech' };
                            const updatedTechs = [...exp.technologies, newTech];
                            updateArrayItem('items', exp.id, { technologies: updatedTechs });
                          }}
                          className="px-2 py-1 text-xs border border-dashed border-white/30 rounded-full hover:border-white/50"
                        >
                          +
                        </button>
                      )}
                    </div>

                    {/* Current Position Toggle */}
                    {bind.isEditing && (
                      <div className="mt-4 pt-4 border-t border-white/10">
                        <label className="flex items-center gap-2 text-xs text-white/60">
                          <input
                            type="checkbox"
                            checked={exp.current === 'true'}
                            onChange={(e) => 
                              updateArrayItem('items', exp.id, { 
                                current: e.target.checked ? 'true' : 'false' 
                              })
                            }
                            className="rounded"
                          />
                          Current Position
                        </label>
                      </div>
                    )}

                    {/* Remove Button */}
                    {bind.isEditing && (
                      <button
                        onClick={() => removeArrayItem('items', exp.id)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 text-xs opacity-0 group-hover:opacity-100"
                      >
                        ×
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {/* Add Experience Button */}
            {bind.isEditing && (
              <div className="relative grid md:grid-cols-2 gap-8">
                <div className="md:col-start-2 md:pl-16 pl-8">
                  <button
                    onClick={() => addArrayItem('items')}
                    className="glass p-6 rounded-2xl border-2 border-dashed border-white/30 hover:border-white/50 w-full text-white/60 hover:text-white"
                  >
                    + Add Experience
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default withSection({ sectionKey: 'experience' })(Experience);
