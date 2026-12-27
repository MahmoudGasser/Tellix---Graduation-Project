import { withSection, type InjectedSectionProps } from '../../editor/management/TemplateWrappers';
import { useBind } from '../../editor/management/inline-bindings';
import { Send, CheckCircle, AlertCircle } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { Button } from '../components/Button';
import { useState } from 'react';
import emailjs from '@emailjs/browser';



interface ContactData {
  sectionLabel: string;
  headingLine1: string;
  headingLine2: string;
  description: string;
  contactInfo: Array<{
    id: string;
    icon: string;
    label: string;
    value: string;
    href: string;
  }>;
  availabilityStatus: string;
  availabilityMessage: string;
  emailjsServiceId: string;
  emailjsTemplateId: string;
  emailjsPublicKey: string;
}

const Contact = ({
  data,
  addArrayItem,
  removeArrayItem,
  updateArrayItem,
}: InjectedSectionProps) => {
  const contactData = data as ContactData;
  const bind = useBind();
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    type: 'success' | 'error' | null;
    message: string;
  }>({
    type: null,
    message: '',
  });

  const getIconComponent = (iconName: string) => {
    return (LucideIcons as any)[iconName] || LucideIcons.Mail;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setIsLoading(true);
    setSubmitStatus({ type: null, message: '' });
    
    try {
      const serviceId = contactData.emailjsServiceId;
      const templateId = contactData.emailjsTemplateId;
      const publicKey = contactData.emailjsPublicKey;

      if (!serviceId || !templateId || !publicKey) {
        throw new Error(
          'EmailJS configuration is missing. Please configure in the editor.'
        );
      }

      await emailjs.send(
        serviceId,
        templateId,
        {
          name: formData.name,
          email: formData.email,
          message: formData.message,
        },
        publicKey
      );

      setSubmitStatus({
        type: 'success',
        message: "Message sent successfully! I'll get back to you soon.",
      });
      setFormData({ name: '', email: '', message: '' });
    } catch (error: any) {
      console.error('EmailJS error:', error);
      setSubmitStatus({
        type: 'error',
        message:
          error.text || 'Failed to send message. Please try again later.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section id="contact" className="py-32 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-highlight/5 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-6 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-secondary-foreground text-sm font-medium tracking-wider uppercase animate-fade-in">
            {bind.text('contact.sectionLabel', { as: 'span', className: 'inline-block' })}
          </span>
          
          <h2 className="text-4xl md:text-5xl font-bold mt-4 mb-6 animate-fade-in animation-delay-100 text-secondary-foreground">
            {bind.text('contact.headingLine1', { as: 'span', className: 'inline-block' })}{' '}
            <span className="font-serif italic font-normal text-white">
              {bind.text('contact.headingLine2', { as: 'span', className: 'inline-block' })}
            </span>
          </h2>
          
          <p className="text-muted-foreground animate-fade-in animation-delay-200">
            {bind.text('contact.description', {
              as: 'span',
              multiline: true,
              className: 'block',
            })}
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 max-w-5xl mx-auto">
          {/* Contact Form */}
          <div className="glass p-8 rounded-3xl border border-primary/30 animate-fade-in animation-delay-300">
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="name" className="block text-sm font-medium mb-2">
                  Name
                </label>
                <input
                  id="name"
                  type="text"
                  required
                  placeholder="Your name..."
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 bg-surface rounded-xl border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium mb-2">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  placeholder="your@email.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-3 bg-surface rounded-xl border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                />
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium mb-2">
                  Message
                </label>
                <textarea
                  id="message"
                  rows={5}
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Your message..."
                  className="w-full px-4 py-3 bg-surface rounded-xl border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all resize-none"
                />
              </div>

              <Button className="w-full" type="submit" size="lg" disabled={isLoading}>
                {isLoading ? (
                  <>Sending...</>
                ) : (
                  <>
                    Send Message
                    <Send className="w-5 h-5" />
                  </>
                )}
              </Button>

              {submitStatus.type && (
                <div
                  className={`flex items-center gap-3 p-4 rounded-xl ${
                    submitStatus.type === 'success'
                      ? 'bg-green-500/10 border border-green-500/20 text-green-400'
                      : 'bg-red-500/10 border border-red-500/20 text-red-400'
                  }`}
                >
                  {submitStatus.type === 'success' ? (
                    <CheckCircle className="w-5 h-5 flex-shrink-0" />
                  ) : (
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  )}
                  <p className="text-sm">{submitStatus.message}</p>
                </div>
              )}
            </form>

            {/* EmailJS Config in Edit Mode */}
            {bind.isEditing && (
              <div className="mt-6 pt-6 border-t border-white/10 space-y-3">
                <p className="text-xs text-white/60 font-semibold">EmailJS Configuration:</p>
                <div className="space-y-2">
                  <div>
                    <label className="text-xs text-white/50">Service ID:</label>
                    {bind.text('contact.emailjsServiceId', {
                      as: 'div',
                      className:
                        'w-full mt-1 px-3 py-2 bg-black/50 border border-white/20 rounded text-xs',
                      placeholder: 'your_service_id',
                    })}
                  </div>
                  <div>
                    <label className="text-xs text-white/50">Template ID:</label>
                    {bind.text('contact.emailjsTemplateId', {
                      as: 'div',
                      className:
                        'w-full mt-1 px-3 py-2 bg-black/50 border border-white/20 rounded text-xs',
                      placeholder: 'your_template_id',
                    })}
                  </div>
                  <div>
                    <label className="text-xs text-white/50">Public Key:</label>
                    {bind.text('contact.emailjsPublicKey', {
                      as: 'div',
                      className:
                        'w-full mt-1 px-3 py-2 bg-black/50 border border-white/20 rounded text-xs',
                      placeholder: 'your_public_key',
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Contact Info */}
          <div className="space-y-6 animate-fade-in animation-delay-400">
            <div className="glass rounded-3xl p-8">
              <h3 className="text-xl font-semibold mb-6">Contact Information</h3>
              <div className="space-y-4">
                {contactData.contactInfo.map((item) => {
                  const IconComponent = getIconComponent(item.icon);
                  return (
                    <div
                      key={item.id}
                      className="flex items-center gap-4 p-4 rounded-xl hover:bg-surface transition-colors group relative"
                    >
                      {bind.link(
                        `contact.contactInfo[${item.id}].href`,
                        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                          <IconComponent className="w-5 h-5 text-primary" />
                        </div>
                      )}
                      <div>
                        <div className="text-sm text-muted-foreground">
                          {bind.text(`contact.contactInfo[${item.id}].label`, {
                            as: 'span',
                            className: 'inline-block',
                          })}
                        </div>
                        <div className="font-medium">
                          {bind.text(`contact.contactInfo[${item.id}].value`, {
                            as: 'span',
                            className: 'inline-block',
                          })}
                        </div>
                        {bind.isEditing && (
                          <div className="mt-1 w-full px-2 py-1 bg-black/50 border border-white/20 rounded text-xs">
                            {bind.text(`contact.contactInfo[${item.id}].href`, { as: 'span' })}
                          </div>
                        )}
                      </div>
                      {bind.isEditing && (
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            removeArrayItem('contactInfo', item.id);
                          }}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 text-xs opacity-0 group-hover:opacity-100"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  );
                })}
                {bind.isEditing && (
                  <button
                    onClick={() => addArrayItem('contactInfo')}
                    className="w-full p-4 border border-dashed border-white/30 rounded-xl hover:border-white/50 text-white/60 hover:text-white text-sm"
                  >
                    + Add Contact Info
                  </button>
                )}
              </div>
            </div>

            {/* Availability Card */}
            <div className="glass rounded-3xl p-8 border border-primary/30">
              <div className="flex items-center gap-3 mb-4">
                <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                <span className="font-medium">
                  {bind.text('contact.availabilityStatus', { as: 'span', className: 'inline-block' })}
                </span>
              </div>
              <p className="text-muted-foreground text-sm">
                {bind.text('contact.availabilityMessage', {
                  as: 'span',
                  multiline: true,
                  className: 'block',
                })}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default withSection({ sectionKey: 'contact' })(Contact);
