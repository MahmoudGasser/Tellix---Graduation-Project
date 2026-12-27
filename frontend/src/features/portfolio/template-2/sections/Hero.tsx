import { useMemo } from 'react';
import { withSection, type InjectedSectionProps } from '../../editor/management/TemplateWrappers';
import { useBind } from '../../editor/management/inline-bindings';
import { Button } from '../components/Button';
import { AnimatedBorderButton } from '../components/AnimatedBorderButton';
import { 
  ArrowRight, 
  ChevronDown, 
  Github, 
  Linkedin, 
  Twitter, 
  Download 
} from 'lucide-react';
import * as LucideIcons from 'lucide-react';



interface HeroData {
  badge: string;
  headlineStart: string;
  headlineHighlight: string;
  headlineMiddle: string;
  headlineEnd: string;
  introduction: string;
  primaryCtaText: string;
  primaryCtaLink: string;
  secondaryCtaText: string;
  cvFileUrl: string;
  profileImage: string;
  backgroundImage: string;
  availabilityStatus: string;
  experienceYears: string;
  socialLinks: Array<{
    id: string;
    platform: string;
    icon: string;
    url: string;
  }>;
  skills: Array<{
    id: string;
    name: string;
  }>;
}

const Hero = ({
  data,
  addArrayItem,
  removeArrayItem,
}: InjectedSectionProps) => {
  const heroData = data as HeroData;
  const bind = useBind();

  // Helper to get Lucide icon component by name
  const getIconComponent = (iconName: string) => {
    return (LucideIcons as any)[iconName] || Github;
  };

  const dots = useMemo(
    () =>
      Array.from({ length: 30 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        top: Math.random() * 100,
        duration: 15 + Math.random() * 20,
        delay: Math.random() * 5,
      })),
    []
  );

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        {bind.image('hero.backgroundImage', {
          className: 'w-full h-full object-cover opacity-40',
          alt: 'Hero background',
        })}
        <div className="absolute inset-0 bg-gradient-to-b from-background/20 via-background/80 to-background" />
      </div>

      {/* Animated Dots */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {dots.map((dot) => (
          <div
            key={dot.id}
            className="absolute w-1.5 h-1.5 rounded-full opacity-60"
            style={{
              backgroundColor: '#20B2A6',
              left: `${dot.left}%`,
              top: `${dot.top}%`,
              animation: `slow-drift ${dot.duration}s ease-in-out infinite`,
              animationDelay: `${dot.delay}s`,
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div className="container mx-auto px-6 pt-32 pb-20 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Column - Text Content */}
          <div className="space-y-8">
            {/* Status Badge */}
            <div className="animate-fade-in">
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm text-primary">
                <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                {bind.text('hero.badge', { as: 'span', className: 'inline-block' })}
              </span>
            </div>

            {/* Headline */}
            <div className="space-y-4">
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-tight animate-fade-in animation-delay-100">
                {bind.text('hero.headlineStart', { as: 'span', className: 'inline-block' })}{' '}
                {bind.text('hero.headlineHighlight', {
                  as: 'span',
                  className: 'text-primary glow-text inline-block',
                })}
                <br />
                {bind.text('hero.headlineMiddle', { as: 'span', className: 'inline-block' })}
                <br />
                {bind.text('hero.headlineEnd', {
                  as: 'span',
                  className: 'font-serif italic font-normal text-white inline-block',
                })}
              </h1>

              {/* Introduction */}
              {bind.text('hero.introduction', {
                as: 'p',
                multiline: true,
                className:
                  'text-lg text-muted-foreground max-w-lg animate-fade-in animation-delay-200',
              })}
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap gap-4 animate-fade-in animation-delay-300">
              {bind.link(
                'hero.primaryCtaLink',
                <Button size="lg">
                  {bind.text('hero.primaryCtaText', {
                    as: 'span',
                    className: 'inline-block',
                  })}{' '}
                  <ArrowRight className="w-5 h-5" />
                </Button>
              )}

              {bind.link(
                'hero.cvFileUrl',
                <AnimatedBorderButton>
                  <Download className="w-5 h-5" />
                  {bind.text('hero.secondaryCtaText', {
                    as: 'span',
                    className: 'inline-block',
                  })}
                </AnimatedBorderButton>,
                { download: true }
              )}
            </div>

            {/* Edit CTA Links */}
            {bind.isEditing && (
              <div className="text-xs text-white/50 space-y-2">
                <div>
                  <label>Primary CTA Link:</label>
                  {bind.text('hero.primaryCtaLink', {
                    as: 'span',
                    className: 'ml-2 bg-black/50 border border-white/20 rounded px-2 py-1 inline-block',
                  })}
                </div>
                <div>
                  <label>CV File URL:</label>
                  {bind.text('hero.cvFileUrl', {
                    as: 'span',
                    className: 'ml-2 bg-black/50 border border-white/20 rounded px-2 py-1 inline-block',
                  })}
                </div>
              </div>
            )}

            {/* Social Links */}
            <div className="flex items-center gap-4 animate-fade-in animation-delay-400">
              <span className="text-sm text-muted-foreground">Follow me: </span>
              {heroData.socialLinks.map((social) => {
                const IconComponent = getIconComponent(social.icon);
                return (
                  <div
                    key={social.id}
                    className="p-2 rounded-full glass hover:bg-primary hover:text-primary-foreground transition-all relative group"
                  >
                    {bind.link(
                      `hero.socialLinks[${social.id}].url`,
                      <IconComponent className="w-5 h-5" />,
                      { target: '_blank', rel: 'noopener noreferrer' }
                    )}
                    {bind.isEditing && (
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          removeArrayItem('socialLinks', social.id);
                        }}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-4 h-4 text-xs opacity-0 group-hover:opacity-100"
                      >
                        ×
                      </button>
                    )}
                  </div>
                );
              })}
              {bind.isEditing && (
                <button
                  onClick={() => addArrayItem('socialLinks')}
                  className="p-2 rounded-full border border-dashed border-white/30 hover:border-white/50"
                >
                  +
                </button>
              )}
            </div>
          </div>

          {/* Right Column - Profile Image */}
          <div className="relative lg:pl-12">
            <div className="relative animate-fade-in animation-delay-500">
              <div className="glass rounded-2xl p-4 relative">
                {bind.image('hero.profileImage', {
                  alt: 'Profile',
                  className: 'w-full aspect-[4/5] object-cover rounded-2xl',
                })}

                {/* Floating Badges */}
                <div className="absolute -bottom-4 -right-4 glass rounded-xl px-4 py-3 animate-float">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                    <span className="text-sm font-medium">
                      {bind.text('hero.availabilityStatus', {
                        as: 'span',
                        className: 'inline-block',
                      })}
                    </span>
                  </div>
                </div>

                <div className="absolute -top-4 -left-4 glass rounded-xl px-4 py-3 animate-float animation-delay-500">
                  <div className="text-2xl font-bold text-primary">
                    {bind.text('hero.experienceYears', { as: 'span', className: 'inline-block' })}
                  </div>
                  <div className="text-xs text-muted-foreground">Years Exp.</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Skills Marquee */}
        <div className="mt-20 animate-fade-in animation-delay-600">
          <p className="text-sm text-muted-foreground mb-6 text-center">
            Technologies I work with
          </p>
          <div className="relative overflow-hidden">
            <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-background to-transparent z-10" />
            <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-background to-transparent z-10" />
            <div className="flex animate-marquee">
              {[...heroData.skills, ...heroData.skills].map((skill, idx) => (
                <div key={`${skill.id}-${idx}`} className="flex-shrink-0 px-8 py-4 group relative">
                  {bind.text(`hero.skills[${skill.id}].name`, {
                    as: 'span',
                    className:
                      'text-xl font-semibold text-muted-foreground/50 hover:text-muted-foreground transition-colors inline-block',
                  })}
                  {bind.isEditing && idx < heroData.skills.length && (
                    <button
                      onClick={() => removeArrayItem('skills', skill.id)}
                      className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 text-xs opacity-0 group-hover:opacity-100"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
          {bind.isEditing && (
            <div className="text-center mt-4">
              <button
                onClick={() => addArrayItem('skills', { name: 'New Skill' })}
                className="text-sm px-4 py-2 border border-dashed border-white/30 rounded hover:border-white/50"
              >
                + Add Skill
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-fade-in animation-delay-800">
        <a
          href="#about"
          className="flex flex-col items-center gap-2 text-muted-foreground hover:text-primary transition-colors group"
        >
          <span className="text-xs uppercase tracking-wider">Scroll</span>
          <ChevronDown className="w-6 h-6 animate-bounce" />
        </a>
      </div>
    </section>
  );
};

export default withSection({ sectionKey: 'hero' })(Hero);
