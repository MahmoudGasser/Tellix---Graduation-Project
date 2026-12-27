import { useState } from 'react';
import { IoCopyOutline } from 'react-icons/io5';
import { withSection, type InjectedSectionProps } from '../../../editor/management/TemplateWrappers';
import { useBind } from '../../../editor/management/inline-bindings';
import { cn } from '../../../../../lib/utils';
import GridGlobe from './GridGlobe';
import animationData from '../../../data/confetti.json';
import MagicButton from '../../sections/MagicButton';

// ==========================================
// BENTO GRID - OPTIMIZED FOR CONTACT GRID
// ==========================================
// Only editable: Tech Stack & Email
// Static: Globe

type SkillGroup = {
  id: string;
  groupName: string;
  skills: string[];
};

interface ContactGridData {
  techStack: SkillGroup[];
  email: string;
}

const BentoGrid = ({
  data,
  addArrayItem,
  removeArrayItem,
  updateArrayItem,
}: InjectedSectionProps) => {
  const contactData = data as ContactGridData;
  const [copied, setCopied] = useState(false);
  const bind = useBind();

  const defaultOptions = {
    loop: copied,
    autoplay: copied,
    animationData: animationData,
    rendererSettings: {
      preserveAspectRatio: 'xMidYMid slice',
    },
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(contactData.email || 'hsu@jsmastery.pro');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
<div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 mx-auto py-20 w-full">

  {/* ================================ */}
  {/* LEFT SIDE - TECH STACK */}
  {/* ================================ */}
  <div
    className={cn(
      "relative overflow-hidden rounded-3xl border border-white/[0.1] p-6 lg:p-10 flex flex-col lg:col-span-2"
    )}
    style={{
      background: "linear-gradient(135deg, #04071D 0%, #0C0E23 100%)",
    }}
  >
    {/* Background Decorations */}
    <div className="absolute inset-0 opacity-40 pointer-events-none">
      <img
        src="/b4.svg"
        alt="background"
        className="object-cover w-full h-full"
      />
    </div>

    <div className="relative z-10 flex flex-col gap-6 mt-auto">

      {/* Add Tech Group Button */}
      {bind.isEditing && (
        <button
          onClick={() =>
            addArrayItem("techStack", {
              id: `group-${Date.now()}`,
              groupName: "New Group",
              skills: ["New Skill"],
            })
          }
          className="w-fit px-3 py-1 rounded bg-purple-600 hover:bg-purple-700 text-white text-xs transition-colors"
        >
          + Add Tech Group
        </button>
      )}

      {/* Tech Stack Groups */}
      {contactData.techStack?.map((group) => (
        <div key={group.id} className="flex flex-col gap-3 relative group">

          {/* Remove Group */}
          {bind.isEditing && contactData.techStack.length > 1 && (
            <button
              onClick={() => removeArrayItem("techStack", group.id)}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition text-xs"
            >
              ×
            </button>
          )}

          {/* Group Name */}
          {bind.text(`grid.techStack[${group.id}].groupName`, {
            as: 'h4',
            className: 'text-white/80 font-semibold text-sm',
          })}

          {/* Skills */}
          <div className="flex flex-wrap gap-2">
            {group.skills?.map((skill, si) => (
              <div key={si} className="relative group/skill">

                <>
                  {bind.valueText(
                    skill,
                    (val) => {
                      const newSkills = [...group.skills];
                      newSkills[si] = val;
                      updateArrayItem("techStack", group.id, {
                        skills: newSkills,
                      });
                    },
                    {
                      className:
                        "bg-[#10132E] px-3 py-1 rounded-lg text-white text-xs border border-white/10",
                    }
                  )}

                  {bind.isEditing && group.skills.length > 1 && (
                    <button
                      onClick={() => {
                        const newSkills = group.skills.filter(
                          (_, i) => i !== si
                        );
                        updateArrayItem("techStack", group.id, {
                          skills: newSkills,
                        });
                      }}
                      className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-3 h-3 flex items-center justify-center text-[10px] opacity-0 group-hover/skill:opacity-100 transition"
                    >
                      ×
                    </button>
                  )}
                </>
            </div>
          ))}

            {/* Add Skill */}
            {bind.isEditing && (
              <button
                onClick={() =>
                  updateArrayItem("techStack", group.id, {
                    skills: [...group.skills, "New Skill"],
                  })
                }
                className="px-3 py-1 rounded bg-green-600 hover:bg-green-700 text-white text-xs transition-colors"
              >
                + Skill
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  </div>

{/* ================================ */}
{/* RIGHT SIDE - GLOBE + EMAIL */}
{/* ================================ */}
<div className="flex flex-col gap-6">

  {/* Globe Card */}
  <div
    className="relative overflow-hidden rounded-3xl border border-white/[0.1] p-6 flex flex-col"
    style={{
      background: "linear-gradient(135deg, #04071D 0%, #0C0E23 100%)",
    }}
  >
    {/* Text ABOVE Globe */}
    <h3 className="font-bold text-lg mb-6 text-center">
      I'm very flexible with time zone communications
    </h3>

    {/* Globe Centered Below Text */}
    <div className="flex justify-center items-center h-48">
      <GridGlobe />
    </div>
  </div>

  {/* Email Card */}
  <div
    className="relative overflow-hidden rounded-3xl border border-white/[0.1] p-6 flex flex-col items-center justify-center"
    style={{
      background: "linear-gradient(135deg, #04071D 0%, #0C0E23 100%)",
    }}
  >
    {bind.isEditing && (
      <div className="mb-4 w-full">
        <label className="text-xs text-white/50 block mb-1 text-center">
          Contact Email
        </label>
        {bind.text('grid.email', {
          as: 'span',
          className:
            "text-white bg-[#10132E] px-3 py-2 rounded-lg border border-white/10 text-sm w-full text-center inline-block",
          placeholder: "your@email.com",
        })}
      </div>
    )}

    {/* Centered Button */}
    <div className="flex justify-center w-full mt-2">
      <MagicButton
        title={copied ? "Email is Copied!" : "Copy my email address"}
        icon={<IoCopyOutline />}
        position="left"
        handleClick={handleCopy}
        otherClasses="!bg-[#161A31]"
      />
    </div>
  </div>

</div>

</div>

  );
};

// Export with withSection wrapper
export default withSection({ sectionKey: 'grid' })(BentoGrid);
