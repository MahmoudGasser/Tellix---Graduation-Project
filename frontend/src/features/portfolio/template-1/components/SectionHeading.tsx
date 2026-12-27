import { useBind } from '../../editor/management/inline-bindings';
import { cn } from '../../../../lib/utils';

type SectionHeadingProps = {
  sectionKey: string;
  className?: string;
};

const SectionHeading = ({ sectionKey, className }: SectionHeadingProps) => {
  const bind = useBind();
  return (
    <h2
      className={cn(
        'text-4xl md:text-5xl font-bold text-white text-center mt-4 mb-6',
        className
      )}
    >
      {bind.text(`${sectionKey}.headingPrefix`, {
        as: 'span',
        className: 'inline',
      })}{' '}
      {bind.text(`${sectionKey}.headingHighlight`, {
        as: 'span',
        className: 'text-[#CBACF9] inline',
      })}
    </h2>
  );
};

export default SectionHeading;
