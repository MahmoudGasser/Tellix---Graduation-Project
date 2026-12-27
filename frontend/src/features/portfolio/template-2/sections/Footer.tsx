import { withSection, type InjectedSectionProps } from '../../editor/management/TemplateWrappers';
import { useBind } from '../../editor/management/inline-bindings';
import * as LucideIcons from 'lucide-react';



interface FooterData {
  logoText: string;
  logoAccent: string;
  copyrightName: string;
  links: Array<{
    id: string;
    label: string;
    href: string;
  }>;
  socialLinks: Array<{
    id: string;
    icon: string;
    label: string;
    href: string;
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

  const getIconComponent = (iconName: string) => {
    return (LucideIcons as any)[iconName] || LucideIcons.Link;
  };

  return (
    <footer className="relative py-16 overflow-hidden border-t border-border/50">
      <div className="container mx-auto px-6">
        <div className="grid md:grid-cols-3 gap-12 mb-12">
          {/* Logo & About */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="text-3xl font-bold">
                {bind.text('footer.logoText', { as: 'span', className: 'inline-block' })}
                {bind.text('footer.logoAccent', { as: 'span', className: 'text-primary inline-block' })}
              </div>
            </div>
            <p className="text-muted-foreground text-sm">
              Building exceptional digital experiences.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              {footerData.links.map((link) => (
                <li key={link.id} className="relative group">
                  {bind.link(
                    `footer.links[${link.id}].href`,
                    bind.text(`footer.links[${link.id}].label`, {
                      as: 'span',
                      className:
                        'text-muted-foreground hover:text-primary transition-colors text-sm inline-block',
                    })
                  )}
                  {bind.isEditing && (
                    <>
                      <span className="ml-2 px-2 py-1 bg-black/50 border border-white/20 rounded text-xs w-32 inline-block">
                        {bind.text(`footer.links[${link.id}].href`, { as: 'span' })}
                      </span>
                      <button
                        onClick={() => removeArrayItem('links', link.id)}
                        className="ml-2 bg-red-500 text-white rounded-full w-5 h-5 text-xs opacity-0 group-hover:opacity-100"
                      >
                        ×
                      </button>
                    </>
                  )}
                </li>
              ))}
              {bind.isEditing && (
                <li>
                  <button
                    onClick={() => addArrayItem('links', { label: 'New Link', href: '#' })}
                    className="text-sm text-white/60 hover:text-white"
                  >
                    + Add Link
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Social Links */}
          <div>
            <h3 className="font-semibold mb-4">Connect</h3>
            <div className="flex gap-3">
              {footerData.socialLinks.map((social) => {
                const IconComponent = getIconComponent(social.icon);
                return (
                  <div
                    key={social.id}
                    className="w-10 h-10 rounded-lg glass flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-all group relative"
                    title={social.label}
                  >
                    {bind.link(
                      `footer.socialLinks[${social.id}].href`,
                      <IconComponent className="w-5 h-5" />,
                      { target: '_blank', rel: 'noopener noreferrer' }
                    )}
                    {bind.isEditing && (
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          removeArrayItem('socialLinks', social.id);
                        }}
                        className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 text-[10px] opacity-0 group-hover:opacity-100"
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
                  className="w-10 h-10 rounded-lg border border-dashed border-white/30 hover:border-white/50 flex items-center justify-center text-white/60 hover:text-white"
                >
                  +
                </button>
              )}
            </div>
            
            {bind.isEditing && footerData.socialLinks.length > 0 && (
              <div className="mt-4 space-y-2">
                {footerData.socialLinks.map((social) => (
                  <div key={social.id} className="text-xs space-y-1">
                    <div className="w-full px-2 py-1 bg-black/50 border border-white/20 rounded text-xs">
                      {bind.text(`footer.socialLinks[${social.id}].icon`, { as: 'span' })}
                    </div>
                    <div className="w-full px-2 py-1 bg-black/50 border border-white/20 rounded text-xs">
                      {bind.text(`footer.socialLinks[${social.id}].href`, { as: 'span' })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Copyright */}
        <div className="pt-8 border-t border-border/50 text-center">
          <p className="text-muted-foreground text-sm">
            © {new Date().getFullYear()}{' '}
            {bind.text('footer.copyrightName', { as: 'span', className: 'inline-block' })}
            . All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default withSection({ sectionKey: 'footer' })(Footer);
