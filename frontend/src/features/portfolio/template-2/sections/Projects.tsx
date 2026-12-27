import { withSection, type InjectedSectionProps } from '../../editor/management/TemplateWrappers';
import { useBind } from '../../editor/management/inline-bindings';
import { ArrowUpRight, Github } from 'lucide-react';
import { AnimatedBorderButton } from '../components/AnimatedBorderButton';


interface ProjectsData {
  sectionLabel: string;
  headingLine1: string;
  headingLine2: string;
  description: string;
  viewAllText: string;
  viewAllLink: string;
  items: Array<{
    id: string;
    title: string;
    description: string;
    image: string;
    tags: Array<{
      id: string;
      name: string;
    }>;
    liveUrl: string;
    githubUrl: string;
  }>;
}

const Projects = ({
  data,
  addArrayItem,
  removeArrayItem,
  updateArrayItem,
}: InjectedSectionProps) => {
  const projectsData = data as ProjectsData;
  const bind = useBind();

  return (
    <section id="projects" className="py-32 relative overflow-hidden">
      {/* Bg glows */}
      <div className="absolute top-1/4 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 left-0 w-64 h-64 bg-highlight/5 rounded-full blur-3xl" />
      
      <div className="container mx-auto px-6 relative z-10">
        {/* Section Header */}
        <div className="text-center mx-auto max-w-3xl mb-16">
          <span className="text-secondary-foreground text-sm font-medium tracking-wider uppercase animate-fade-in">
            {bind.text('projects.sectionLabel', { as: 'span', className: 'inline-block' })}
          </span>
          
          <h2 className="text-4xl md:text-5xl font-bold mt-4 mb-6 animate-fade-in animation-delay-100 text-secondary-foreground">
            {bind.text('projects.headingLine1', { as: 'span', className: 'inline-block' })}
            <span className="font-serif italic font-normal text-white">
              {' '}
              {bind.text('projects.headingLine2', { as: 'span', className: 'inline-block' })}
            </span>
          </h2>
          
          <p className="text-muted-foreground animate-fade-in animation-delay-200">
            {bind.text('projects.description', {
              as: 'span',
              multiline: true,
              className: 'block',
            })}
          </p>
        </div>

        {/* Projects Grid */}
        <div className="grid md:grid-cols-2 gap-8">
          {projectsData.items.map((project, idx) => (
            <div
              key={project.id}
              className="group glass rounded-2xl overflow-hidden animate-fade-in md:row-span-1 relative"
              style={{ animationDelay: `${(idx + 1) * 100}ms` }}
            >
              {/* Image */}
              <div className="relative overflow-hidden aspect-video">
                {bind.image(`projects.items[${project.id}].image`, {
                  alt: project.title,
                  className:
                    'w-full h-full object-cover transition-transform duration-700 group-hover:scale-110',
                })}
                <div className="absolute inset-0 bg-gradient-to-t from-card via-card/50 to-transparent opacity-60" />
                
                {/* Overlay Links */}
                {!bind.isEditing && (
                  <div className="absolute inset-0 flex items-center justify-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <a
                      href={project.liveUrl}
                      className="p-3 rounded-full glass hover:bg-primary hover:text-primary-foreground transition-all"
                    >
                      <ArrowUpRight className="w-5 h-5" />
                    </a>
                    <a
                      href={project.githubUrl}
                      className="p-3 rounded-full glass hover:bg-primary hover:text-primary-foreground transition-all"
                    >
                      <Github className="w-5 h-5" />
                    </a>
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="p-6 space-y-4">
                <div className="flex items-start justify-between">
                  <h3 className="text-xl font-semibold group-hover:text-primary transition-colors">
                    {bind.text(`projects.items[${project.id}].title`, {
                      as: 'span',
                      className: 'inline-block',
                    })}
                  </h3>
                  <ArrowUpRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 group-hover:-translate-y-1 transition-all" />
                </div>
                
                <p className="text-muted-foreground text-sm">
                  {bind.text(`projects.items[${project.id}].description`, {
                    as: 'span',
                    multiline: true,
                    className: 'block',
                  })}
                </p>
                
                {/* Tags */}
                <div className="flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <span
                      key={tag.id}
                      className="px-4 py-1.5 rounded-full bg-surface text-xs font-medium border border-border/50 text-muted-foreground hover:border-primary/50 hover:text-primary transition-all duration-300 relative group/tag"
                    >
                      {bind.text(`projects.items[${project.id}].tags[${tag.id}].name`, {
                        as: 'span',
                        className: 'inline-block',
                      })}
                      {bind.isEditing && (
                        <button
                          onClick={() => {
                            const updatedTags = project.tags.filter(t => t.id !== tag.id);
                            updateArrayItem('items', project.id, { tags: updatedTags });
                          }}
                          className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 text-xs opacity-0 group-hover/tag:opacity-100"
                        >
                          ×
                        </button>
                      )}
                    </span>
                  ))}
                  {bind.isEditing && (
                    <button
                      onClick={() => {
                        const newTag = { id: `tag-${Date.now()}`, name: 'New Tag' };
                        const updatedTags = [...project.tags, newTag];
                        updateArrayItem('items', project.id, { tags: updatedTags });
                      }}
                      className="px-3 py-1 text-xs border border-dashed border-white/30 rounded-full hover:border-white/50"
                    >
                      +
                    </button>
                  )}
                </div>

                {/* Edit URLs */}
                {bind.isEditing && (
                  <div className="text-xs text-white/50 space-y-1 pt-2 border-t border-white/10">
                    <div>
                      <label>Live URL: </label>
                      {bind.text(`projects.items[${project.id}].liveUrl`, {
                        as: 'span',
                        className:
                          'ml-2 bg-black/50 border border-white/20 rounded px-2 py-1 text-xs w-48 inline-block',
                      })}
                    </div>
                    <div>
                      <label>GitHub: </label>
                      {bind.text(`projects.items[${project.id}].githubUrl`, {
                        as: 'span',
                        className:
                          'ml-2 bg-black/50 border border-white/20 rounded px-2 py-1 text-xs w-48 inline-block',
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Remove Project Button */}
              {bind.isEditing && (
                <button
                  onClick={() => removeArrayItem('items', project.id)}
                  className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-8 h-8 opacity-0 group-hover:opacity-100 z-10"
                >
                  ×
                </button>
              )}
            </div>
          ))}

          {/* Add Project Button */}
          {bind.isEditing && (
            <div
              className="glass rounded-2xl border-2 border-dashed border-white/30 hover:border-white/50 flex items-center justify-center min-h-[400px]"
              onClick={() => addArrayItem('items')}
            >
              <button className="text-white/60 hover:text-white">
                + Add Project
              </button>
            </div>
          )}
        </div>

        {/* View All CTA */}
        <div className="text-center mt-12 animate-fade-in animation-delay-500">
          {bind.link(
            'projects.viewAllLink',
            <AnimatedBorderButton>
              {bind.text('projects.viewAllText', { as: 'span', className: 'inline-block' })}
              <ArrowUpRight className="w-5 h-5" />
            </AnimatedBorderButton>
          )}
        </div>
      </div>
    </section>
  );
};

export default withSection({ sectionKey: 'projects' })(Projects);
