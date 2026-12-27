import { withSection, type InjectedSectionProps } from '../../editor/management/TemplateWrappers';
import { useBind } from '../../editor/management/inline-bindings';
import { FaLocationArrow } from 'react-icons/fa6';
import MagicButton from './MagicButton';
import { motion } from 'framer-motion';

const Hero1 = (_props: InjectedSectionProps) => {
  const bind = useBind();
  return (
    <div className="relative pb-20 pt-36 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-[#000319]" />

      {/* Grid */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* Radial fade */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,black)] pointer-events-none" />

      {/* Content */}
      <div className="relative z-10 flex justify-center my-20">
        <div className="max-w-[89vw] md:max-w-2xl lg:max-w-[60vw] flex flex-col items-center text-center">
          
          {/* Subtitle */}
          {bind.text('hero.subtitle', {
            as: 'p',
            className: 'uppercase tracking-widest text-xs text-[#E4ECFF] max-w-80',
          })}

<motion.h1
  initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
  transition={{
    duration: 0.7,
    ease: [0.25, 0.1, 0.25, 1], // smooth ease-in-out
  }}
  className="text-[40px] md:text-5xl lg:text-6xl font-bold text-white leading-tight"
>
  {bind.text('hero.headline', {
    as: 'span',
    multiline: true,
    className: 'outline-none cursor-text',
  })}
</motion.h1>

          {/* Description */}
          {bind.text('hero.description', {
            as: 'p',
            multiline: true,
            className: 'mt-4 mb-6 text-sm md:text-lg lg:text-2xl text-white/80',
          })}

          {/* CTA */}
          {bind.link(
            'hero.ctaLink',
            <MagicButton
              title={bind.text('hero.ctaText', {
                as: 'span',
                className: 'inline-block',
              })}
              icon={<FaLocationArrow />}
              position="right"
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default withSection({ sectionKey: 'hero' })(Hero1);
