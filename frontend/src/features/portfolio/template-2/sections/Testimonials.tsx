import { withSection, type InjectedSectionProps } from '../../editor/management/TemplateWrappers';
import { useBind } from '../../editor/management/inline-bindings';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { useState } from 'react';



interface TestimonialsData {
  sectionLabel: string;
  headingLine1: string;
  headingLine2: string;
  items: Array<{
    id: string;
    quote: string;
    author: string;
    role: string;
    avatar: string;
  }>;
}

const Testimonials = ({
  data,
  addArrayItem,
  removeArrayItem,
  updateArrayItem,
}: InjectedSectionProps) => {
  const testimonialsData = data as TestimonialsData;
  const [activeIdx, setActiveIdx] = useState(0);
  const bind = useBind();

  const next = () => {
    setActiveIdx((prev) => (prev + 1) % testimonialsData.items.length);
  };

  const previous = () => {
    setActiveIdx(
      (prev) => (prev - 1 + testimonialsData.items.length) % testimonialsData.items.length
    );
  };

  if (testimonialsData.items.length === 0) {
    if (bind.isEditing) {
      return (
        <section id="testimonials" className="py-32 relative overflow-hidden">
          <div className="container mx-auto px-6 relative z-10 text-center">
            <button
              onClick={() => addArrayItem('items')}
              className="glass p-8 rounded-2xl border-2 border-dashed border-white/30 hover:border-white/50 text-white/60 hover:text-white"
            >
              + Add First Testimonial
            </button>
          </div>
        </section>
      );
    }
    return null;
  }

  const currentTestimonial = testimonialsData.items[activeIdx];

  return (
    <section id="testimonials" className="py-32 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
      
      <div className="container mx-auto px-6 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-secondary-foreground text-sm font-medium tracking-wider uppercase animate-fade-in">
            {bind.text('testimonials.sectionLabel', { as: 'span', className: 'inline-block' })}
          </span>
          
          <h2 className="text-4xl md:text-5xl font-bold mt-4 mb-6 animate-fade-in animation-delay-100 text-secondary-foreground">
            {bind.text('testimonials.headingLine1', { as: 'span', className: 'inline-block' })}{' '}
            <span className="font-serif italic font-normal text-white">
              {bind.text('testimonials.headingLine2', { as: 'span', className: 'inline-block' })}
            </span>
          </h2>
        </div>

        {/* Testimonial Carousel */}
        <div className="max-w-4xl mx-auto">
          <div className="relative">
            {/* Main Testimonial */}
            <div className="glass p-8 rounded-3xl md:p-12 glow-border animate-fade-in animation-delay-200 relative group">
              <div className="absolute -top-4 left-8 w-12 h-12 rounded-full bg-primary flex items-center justify-center">
                <Quote className="w-6 h-6 text-primary-foreground" />
              </div>

              <blockquote className="text-xl md:text-2xl font-medium leading-relaxed mb-8 pt-4">
                “
                {bind.text(`testimonials.items[${currentTestimonial.id}].quote`, {
                  as: 'span',
                  multiline: true,
                  className: 'block',
                })}
                ”
              </blockquote>

              <div className="flex items-center gap-4">
                <div className="relative">
                  {bind.image(`testimonials.items[${currentTestimonial.id}].avatar`, {
                    alt: currentTestimonial.author,
                    className: 'w-14 h-14 rounded-full object-cover ring-2 ring-primary/20',
                  })}
                </div>
                <div>
                  <div className="font-semibold">
                    {bind.text(`testimonials.items[${currentTestimonial.id}].author`, {
                      as: 'span',
                      className: 'inline-block',
                    })}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {bind.text(`testimonials.items[${currentTestimonial.id}].role`, {
                      as: 'span',
                      className: 'inline-block',
                    })}
                  </div>
                </div>
              </div>

              {/* Remove Testimonial Button */}
              {bind.isEditing && testimonialsData.items.length > 1 && (
                <button
                  onClick={() => {
                    removeArrayItem('items', currentTestimonial.id);
                    if (activeIdx >= testimonialsData.items.length - 1) {
                      setActiveIdx(Math.max(0, activeIdx - 1));
                    }
                  }}
                  className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-8 h-8 opacity-0 group-hover:opacity-100"
                >
                  ×
                </button>
              )}
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-center gap-4 mt-8">
              <button
                className="p-3 rounded-full glass hover:bg-primary/10 hover:text-primary transition-all disabled:opacity-50"
                onClick={previous}
                disabled={testimonialsData.items.length <= 1}
              >
                <ChevronLeft />
              </button>

              <div className="flex gap-2">
                {testimonialsData.items.map((item, idx) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveIdx(idx)}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      idx === activeIdx
                        ? 'w-8 bg-primary'
                        : 'w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50'
                    }`}
                  />
                ))}
                
                {/* Add Testimonial Dot */}
                {bind.isEditing && (
                  <button
                    onClick={() => addArrayItem('items')}
                    className="w-2 h-2 rounded-full border-2 border-dashed border-white/30 hover:border-white/50"
                    title="Add testimonial"
                  />
                )}
              </div>

              <button
                className="p-3 rounded-full glass hover:bg-primary/10 hover:text-primary transition-all disabled:opacity-50"
                onClick={next}
                disabled={testimonialsData.items.length <= 1}
              >
                <ChevronRight />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default withSection({ sectionKey: 'testimonials' })(Testimonials);
