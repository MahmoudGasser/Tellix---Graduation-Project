import { withSection, type InjectedSectionProps } from '../../editor/management/TemplateWrappers';
import { useBind } from '../../editor/management/inline-bindings';
import { AnimatePresence, motion } from 'framer-motion';
import { CanvasRevealEffect } from '../components/ui/CanvasRevealEffect';
import React from 'react';
import SectionHeading from '../components/SectionHeading';

interface ApproachData {
  headingPrefix: string;
  headingHighlight: string;
  phases: Array<{
    id: string;
    title: string;
    des: string;
  }>;
}

const Approach = ({
  data,
  addArrayItem,
  removeArrayItem,
}: InjectedSectionProps) => {
  const approachData = data as ApproachData;
  const bind = useBind();

  return (
    <section className="w-full py-20">
      {/* Heading */}
      <SectionHeading sectionKey="approach" />

      {/* Add Phase Button */}
      {bind.isEditing && (
        <div className="flex justify-center mt-8">
          <button
            onClick={() => addArrayItem('phases')}
            className="px-4 py-2 border border-white/20 rounded text-sm"
          >
            + Add Phase
          </button>
        </div>
      )}

      {/* Phases */}
      <div className="my-20 flex flex-col lg:flex-row items-center justify-center w-full gap-4">
        {approachData.phases.map((phase) => (
          <Card
            key={phase.id}
            phase={phase}
            isEditing={bind.isEditing}
            onRemove={() => removeArrayItem('phases', phase.id)}
          >
            <CanvasRevealEffect
              animationSpeed={3}
              containerClassName="bg-gradient-to-r from-purple-900 to-blue-900 rounded-3xl overflow-hidden"
            />
          </Card>
        ))}
      </div>
    </section>
  );
};

const Card = ({ phase, isEditing, onRemove, children }: any) => {
  const [hovered, setHovered] = React.useState(false);
  const bind = useBind();

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="border border-black/[0.2] group/canvas-card flex items-center justify-center dark:border-white/[0.2] max-w-sm w-full mx-auto p-4 relative lg:h-[35rem] rounded-3xl"
      style={{
        background: 'rgb(4,7,29)',
        backgroundColor: 'linear-gradient(90deg, rgba(4,7,29,1) 0%, rgba(12,14,35,1) 100%)',
      }}
    >
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="h-full w-full absolute inset-0"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>

      <div
        className="relative z-20 px-10 text-center transition-opacity duration-200"
        style={{ opacity: hovered ? 1 : 0 }}
      >
        {bind.text(`approach.phases[${phase.id}].title`, {
          as: 'h2',
          className: 'text-3xl font-bold text-white',
        })}
        {bind.text(`approach.phases[${phase.id}].des`, {
          as: 'p',
          multiline: true,
          className: 'mt-4 text-sm text-white',
        })}
        {isEditing && (
          <button onClick={onRemove} className="mt-4 text-red-400 text-sm">
            Remove Phase
          </button>
        )}
      </div>
    </div>
  );
};

export default withSection({ sectionKey: 'approach' })(Approach);
