import { withSection, type InjectedSectionProps } from '../../editor/management/TemplateWrappers';
import { useBind } from '../../editor/management/inline-bindings';
import { FaLocationArrow } from 'react-icons/fa6';
import MagicButton from './MagicButton';
import SectionHeading from '../components/SectionHeading';

interface FooterData {
  headingPrefix: string;
  headingHighlight: string;
  description: string;
  ctaText: string;
  ctaLink: string;
  copyright: string;
  bgImage: string;
  socialMedia: Array<{
    id: string;
    img: string;
    link: string;
  }>;
}

const Footer = ({
  data,
  addArrayItem,
  removeArrayItem,
  updateArrayItem,
}: InjectedSectionProps) => {
  const footerData = data as FooterData;
  const bind = useBind();

  return (
<footer className="w-full pt-20 pb-10 relative overflow-hidden" id="contact">
      {/* Background Grid */}
      <div className="w-full absolute left-0 -bottom-72 min-h-96">
        {bind.image('footer.bgImage', {
          alt: 'grid',
          className: 'w-full h-full opacity-50',
        })}
      </div>

      {/* Main Content */}
      <div className="flex flex-col items-center">
        <div className="lg:max-w-[45vw]">
          <SectionHeading sectionKey="footer" />
        </div>

        <p className="text-white-200 md:mt-10 my-5 text-center">
          {bind.text('footer.description', { as: 'span', multiline: true })}
        </p>

        {/* Button */}
        {bind.link(
          'footer.ctaLink',
          <MagicButton
            title={bind.text('footer.ctaText', {
              as: 'span',
              className: 'inline-block',
            })}
            icon={<FaLocationArrow />}
            position="right"
          />
        )}

        {bind.isEditing && (
          <div className="mt-4 text-xs text-white/50">
            <label>CTA Link: </label>
            {bind.text('footer.ctaLink', {
              as: 'span',
              className: 'ml-2 inline-block bg-black/50 border border-white/20 rounded px-2 py-1',
            })}
          </div>
        )}
      </div>

      {/* Footer Bottom */}
      <div className="flex mt-16 md:flex-row flex-col justify-between items-center">
        <p className="md:text-base text-sm md:font-normal font-light">
          {bind.text('footer.copyright', { as: 'span' })}
        </p>

        <div className="flex items-center md:gap-3 gap-6">
          {footerData.socialMedia.map((info) => (
            <div
              key={info.id}
              className="w-10 h-10 cursor-pointer flex justify-center items-center backdrop-filter backdrop-blur-lg saturate-180 bg-opacity-75 bg-black-200 rounded-lg border border-black-300 relative group"
            >
              {bind.link(
                `footer.socialMedia[${info.id}].link`,
                bind.valueImage(info.img, (val) => updateArrayItem('socialMedia', info.id, { img: val }), {
                  className: 'w-5 h-5',
                  alt: 'icon',
                }),
                { target: '_blank', rel: 'noopener noreferrer' }
              )}
              {bind.isEditing && (
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    removeArrayItem('socialMedia', info.id);
                  }}
                  className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 text-xs opacity-0 group-hover:opacity-100"
                >
                  ×
                </button>
              )}
            </div>
          ))}
          {bind.isEditing && (
            <button
              onClick={() => addArrayItem('socialMedia')}
              className="w-10 h-10 border border-dashed border-white/30 rounded-lg flex items-center justify-center"
            >
              +
            </button>
          )}
        </div>
      </div>
    </footer>
  );
};

export default withSection({ sectionKey: 'footer' })(Footer);
