import { withSection, type InjectedSectionProps } from '../../editor/management/TemplateWrappers';
import { useBind } from '../../editor/management/inline-bindings';
import { FaLocationArrow, FaTrash } from 'react-icons/fa6';
import { PinContainer } from '../components/ui/Pin';
import SectionHeading from '../components/SectionHeading';

interface ProjectsData {
  headingPrefix: string;
  headingHighlight: string;
  items: Array<{
    id: string;
    title: string;
    des: string;
    img: string;
    iconLists: Array<{
      id: string;
      icon: string;
    }>;
    link: string;
    ctaText: string;
  }>;
}

const RecentProjects = ({
  data,
  addArrayItem,
  removeArrayItem,
  updateArrayItem,
}: InjectedSectionProps) => {
  const projectsData = data as ProjectsData;
  const bind = useBind();

  return (
    <div className="py-20" id="projects">
      {/* Section Heading */}
      <SectionHeading sectionKey="projects" />

      {/* Add Project Button */}
      {bind.isEditing && (
        <div className="flex justify-center mt-8">
          <button
            onClick={() => addArrayItem('items')}
            className="px-4 py-2 border border-white/20 rounded text-sm hover:bg-white/10"
          >
            + Add Project
          </button>
        </div>
      )}

      {/* Project Cards */}
      <div className="flex flex-wrap items-center justify-center p-4 gap-x-24 gap-y-8 mt-10">
        {projectsData.items.map((item) => (
          <div
            key={item.id}
            className="sm:h-[41rem] h-[32rem] flex items-center justify-center sm:w-[570px] w-[80vw] relative group"
          >
            <PinContainer
              title={bind.value(`projects.items[${item.id}].link`) || item.link}
              href={bind.value(`projects.items[${item.id}].link`) || item.link}
            >
              {/* Editable Cover Image */}
              <div className="relative flex items-center justify-center sm:w-[570px] w-[80vw] overflow-hidden h-[30vh] sm:h-[40vh] mb-10">
                <div
                  className="relative w-full h-full overflow-hidden lg:rounded-3xl"
                  style={{ backgroundColor: '#13162D' }}
                >
                  <img src="/portfolio/bg.png" alt="bg" />
                </div>

                {bind.image(`projects.items[${item.id}].img`, {
                  className: 'z-10 absolute bottom-0',
                  alt: item.title,
                })}
              </div>

              {/* Editable Title */}
              <h1 className="font-bold lg:text-2xl md:text-xl text-base line-clamp-1">
                {bind.text(`projects.items[${item.id}].title`, {
                  as: 'span',
                  className: 'inline-block',
                })}
              </h1>

              {/* Editable Description */}
              <p
                className="lg:text-xl font-light text-sm line-clamp-2"
                style={{ color: '#BEC1DD', margin: '1vh 0' }}
              >
                {bind.text(`projects.items[${item.id}].des`, {
                  as: 'span',
                  multiline: true,
                  className: 'block',
                })}
              </p>

              {/* Tech Icons */}
              <div className="flex items-center justify-between mt-7 mb-3">
                <div className="flex items-center">
                  {item.iconLists.map((iconItem, idx) => (
                    <div
                      key={iconItem.id}
                      className="border border-white/[0.2] rounded-full bg-black lg:w-10 lg:h-10 w-8 h-8 flex justify-center items-center"
                      style={{ transform: `translateX(-${5 * idx * 2}px)` }}
                    >
                      {bind.valueImage(iconItem.icon, (val) => {
                        const updatedIcons = item.iconLists.map((i) =>
                          i.id === iconItem.id ? { ...i, icon: val } : i
                        );
                        updateArrayItem('items', item.id, { iconLists: updatedIcons });
                      }, { className: 'p-2', alt: 'icon' })}
                    </div>
                  ))}
                  {bind.isEditing && (
                    <button
                      onClick={() => {
                        const newIcon = {
                          id: `icon-${Date.now()}`,
                          icon: '/placeholder.svg',
                        };
                        const updatedIcons = [...item.iconLists, newIcon];
                        updateArrayItem('items', item.id, { iconLists: updatedIcons });
                      }}
                      className="ml-2 text-xs border border-dashed border-white/30 rounded px-2 py-1 hover:border-white/50"
                    >
                      +
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {/* CTA Text */}
                  {bind.text(`projects.items[${item.id}].ctaText`, {
                    as: 'p',
                    className: 'lg:text-xl md:text-xs text-sm text-purple',
                  })}

                  <FaLocationArrow color="#CBACF9" />
                </div>
              </div>

              {/* Editable Link */}
              {bind.isEditing && (
                <div className="text-xs text-white/50 mt-2">
                  <label>Link: </label>
                  {bind.text(`projects.items[${item.id}].link`, {
                    as: 'div',
                    className: 'ml-2 bg-black/50 border border-white/20 rounded px-2 py-1 w-full',
                  })}
                </div>
              )}
            </PinContainer>

            {/* Remove Project */}
            {bind.isEditing && (
              <button
                onClick={() => removeArrayItem('items', item.id)}
                className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 z-50"
              >
                <FaTrash />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default withSection({ sectionKey: 'projects' })(RecentProjects);
