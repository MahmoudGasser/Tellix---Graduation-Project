import { withSection, type InjectedSectionProps } from '../../editor/management/TemplateWrappers';
import { useBind } from '../../editor/management/inline-bindings';
import { Button } from '../components/ui/MovingBorders';
import SectionHeading from '../components/SectionHeading';

interface ExperienceData {
  headingPrefix: string;
  headingHighlight: string;
  items: Array<{
    id: string;
    title: string;
    desc: string;
    className: string;
    thumbnail: string;
  }>;
}

const Experience = ({
  data,
  addArrayItem,
  removeArrayItem,
}: InjectedSectionProps) => {
  const experienceData = data as ExperienceData;
  const bind = useBind();

  return (
    <div className="py-20 w-full">
      {/* Section Heading */}
      <SectionHeading sectionKey="experience" className="mb-12" />

      {/* Add Experience Button */}
      {bind.isEditing && (
        <div className="flex justify-center mb-8">
          <button
            onClick={() => addArrayItem('items')}
            className="px-4 py-2 border border-white/20 rounded text-sm"
          >
            + Add Experience
          </button>
        </div>
      )}

      <div className="w-full grid lg:grid-cols-4 grid-cols-1 gap-10">
        {experienceData.items.map((card) => (
          <Button
            key={card.id}
            duration={Math.floor(Math.random() * 10000) + 10000}
            borderRadius="1.75rem"
            className="flex-1 text-black dark:text-white border-neutral-200 dark:border-slate-800"
          >
            <div className="flex lg:flex-row flex-col lg:items-center p-3 py-6 md:p-5 lg:p-10 gap-2 relative group">
              {bind.image(`experience.items[${card.id}].thumbnail`, {
                className: 'lg:w-32 md:w-20 w-16',
                alt: card.title,
              })}

              <div className="lg:ms-5">
                {bind.text(`experience.items[${card.id}].title`, {
                  as: 'h1',
                  className: 'text-start text-xl md:text-2xl font-bold',
                })}

                {bind.text(`experience.items[${card.id}].desc`, {
                  as: 'p',
                  multiline: true,
                  className: 'text-start text-white-100 mt-3 font-semibold',
                })}
              </div>

              {/* Remove Button */}
              {bind.isEditing && (
                <button
                  onClick={() => removeArrayItem('items', card.id)}
                  className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 text-xs opacity-0 group-hover:opacity-100"
                >
                  ×
                </button>
              )}
            </div>
          </Button>
        ))}
      </div>
    </div>
  );
};

export default withSection({ sectionKey: 'experience' })(Experience);
