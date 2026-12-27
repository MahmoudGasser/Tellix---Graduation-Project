import { type TemplateSchema } from '../template-schema';

export const template1Schema: TemplateSchema = {
  id: 'dark-portfolio-v1',
  name: 'Dark Animated Portfolio',
  description: 'A dark-themed portfolio with 3D effects, animations, and modern UI',
  thumbnail: '/portfolio/template1-preview.png',
  version: '1.0.0',
  
  sections: {
    hero: {
      name: 'hero',
      label: 'Hero Section',
      icon: 'Home',
      fields: {
        subtitle: {
          type: 'text',
          label: 'Subtitle',
          defaultValue: 'Dynamic Web Magic with Next.js',
          required: true,
        },
        headline: {
          type: 'text',
          label: 'Main Headline',
          defaultValue: 'Transforming Concepts into Seamless User Experiences',
          required: true,
        },
        description: {
          type: 'longText',
          label: 'Description',
          defaultValue: "Hi! I'm Adrian, a Next.js Developer based in Croatia.",
          required: true,
        },
        ctaText: {
          type: 'text',
          label: 'CTA Button Text',
          defaultValue: 'Show my work',
          required: true,
        },
        ctaLink: {
          type: 'link',
          label: 'CTA Button Link',
          defaultValue: '#projects',
        },
      },
    },

grid: {
  name: 'grid',
  label: 'About / Tech Section',
  icon: 'Grid3x3',
  fields: {
    techStack: {
      type: 'array',
      label: 'Tech Stack Groups',
      minItems: 1,
      itemSchema: {
        id: {
          type: 'text',
          label: 'Group ID',
          required: true,
        },
        groupName: {
          type: 'text',
          label: 'Group Name',
          required: true,
        },
        skills: {
          type: 'array',
          label: 'Skills',
          minItems: 1,
          itemSchema: {
            skill: {
              type: 'text',
              label: 'Skill',
            },
          },
        },
      },
    },
    email: {
      type: 'text',
      label: 'Contact Email',
      required: true,
    },
  },
},


    projects: {
      name: 'projects',
      label: 'Projects Section',
      icon: 'Briefcase',
      fields: {
        headingPrefix: {
          type: 'text',
          label: 'Heading Prefix',
          defaultValue: 'A small selection of',
          required: true,
        },
        headingHighlight: {
          type: 'text',
          label: 'Heading Highlight',
          defaultValue: 'recent projects',
          required: true,
        },
        items: {
          type: 'array',
          label: 'Projects',
          minItems: 1,
          itemSchema: {
            id: {
              type: 'text',
              label: 'Project ID',
              required: true,
            },
            title: {
              type: 'text',
              label: 'Project Title',
              required: true,
            },
            des: {
              type: 'longText',
              label: 'Description',
              required: true,
            },
            img: {
              type: 'image',
              label: 'Project Image',
              required: true,
            },
            iconLists: {
              type: 'array',
              label: 'Tech Icons',
              itemSchema: {
                id: {
                  type: 'text',
                  label: 'Icon ID',
                  required: true,
                },
                icon: {
                  type: 'image',
                  label: 'Icon Path',
                },
              },
            },
            link: {
              type: 'link',
              label: 'Project Link',
              defaultValue: '#',
            },
            ctaText: {
              type: 'text',
              label: 'CTA Text',
              defaultValue: 'Check Live Site',
            },
          },
        },
      },
    },

    experience: {
      name: 'experience',
      label: 'Experience Section',
      icon: 'Award',
      fields: {
        headingPrefix: {
          type: 'text',
          label: 'Heading Prefix',
          defaultValue: 'My',
          required: true,
        },
        headingHighlight: {
          type: 'text',
          label: 'Heading Highlight',
          defaultValue: 'work experience',
          required: true,
        },
        items: {
          type: 'array',
          label: 'Experience Items',
          minItems: 1,
          itemSchema: {
            id: {
              type: 'text',
              label: 'Experience ID',
              required: true,
            },
            title: {
              type: 'text',
              label: 'Job Title',
              required: true,
            },
            desc: {
              type: 'longText',
              label: 'Description',
              required: true,
            },
            className: {
              type: 'text',
              label: 'Grid Class',
              defaultValue: 'md:col-span-2',
            },
            thumbnail: {
              type: 'image',
              label: 'Thumbnail',
              required: true,
            },
          },
        },
      },
    },

    testimonials: {
      name: 'testimonials',
      label: 'Testimonials Section',
      icon: 'MessageSquare',
      removable: true,
      fields: {
        headingPrefix: {
          type: 'text',
          label: 'Heading Prefix',
          defaultValue: 'Kind words from',
        },
        headingHighlight: {
          type: 'text',
          label: 'Heading Highlight',
          defaultValue: 'satisfied clients',
        },
        items: {
          type: 'array',
          label: 'Testimonials',
          minItems: 1,
          itemSchema: {
            id: {
              type: 'text',
              label: 'Testimonial ID',
              required: true,
            },
            quote: {
              type: 'longText',
              label: 'Quote',
              required: true,
            },
            name: {
              type: 'text',
              label: 'Client Name',
              required: true,
            },
            title: {
              type: 'text',
              label: 'Client Title',
              required: true,
            },
          },
        },
        companies: {
          type: 'array',
          label: 'Company Logos',
          itemSchema: {
            id: {
              type: 'text',
              label: 'Company ID',
              required: true,
            },
            name: {
              type: 'text',
              label: 'Company Name',
              required: true,
            },
            img: {
              type: 'image',
              label: 'Logo Icon',
              required: true,
            },
            nameImg: {
              type: 'image',
              label: 'Name Logo',
              required: true,
            },
          },
        },
      },
    },

    approach: {
      name: 'approach',
      label: 'Approach Section',
      icon: 'Lightbulb',
      removable: true,
      fields: {
        headingPrefix: {
          type: 'text',
          label: 'Heading Prefix',
          defaultValue: 'My',
        },
        headingHighlight: {
          type: 'text',
          label: 'Heading Highlight',
          defaultValue: 'approach',
        },
        phases: {
          type: 'array',
          label: 'Approach Phases',
          minItems: 1,
          maxItems: 4,
          itemSchema: {
            id: {
              type: 'text',
              label: 'Phase ID',
              required: true,
            },
            title: {
              type: 'text',
              label: 'Phase Title',
              required: true,
            },
            des: {
              type: 'longText',
              label: 'Description',
              required: true,
            },
          },
        },
      },
    },

    footer: {
      name: 'footer',
      label: 'Footer Section',
      icon: 'Layout',
      fields: {
        headingPrefix: {
          type: 'text',
          label: 'Heading Prefix',
          defaultValue: 'Ready to take',
        },
        headingHighlight: {
          type: 'text',
          label: 'Heading Highlight',
          defaultValue: 'your digital presence to the next level?',
        },
        description: {
          type: 'longText',
          label: 'Description',
          defaultValue: "Reach out to me today and let's discuss how I can help you achieve your goals.",
        },
        ctaText: {
          type: 'text',
          label: 'CTA Button Text',
          defaultValue: "Let's get in touch",
        },
        ctaLink: {
          type: 'link',
          label: 'CTA Link',
          defaultValue: 'mailto:contact@example.com',
        },
        copyright: {
          type: 'text',
          label: 'Copyright Text',
          defaultValue: 'Copyright © 2024 Adrian',
        },
        bgImage: {
          type: 'image',
          label: 'Background Grid Image',
          defaultValue: '/footer-grid.svg',
        },
        socialMedia: {
          type: 'array',
          label: 'Social Media Links',
          minItems: 1,
          maxItems: 5,
          itemSchema: {
            id: {
              type: 'text',
              label: 'Social ID',
              required: true,
            },
            img: {
              type: 'image',
              label: 'Icon Image',
              required: true,
            },
            link: {
              type: 'link',
              label: 'Social Link',
              required: true,
            },
          },
        },
      },
    },
  },

  defaultSectionOrder: [
    'hero',
    'grid',
    'projects',
    'experience',
    'testimonials',
    'approach',
    'footer',
  ],

  globalSettings: {
    theme: {
      primaryColor: '#CBACF9',
      secondaryColor: '#000319',
    },
    meta: {
      title: 'Adrian - Portfolio',
      description: 'Modern portfolio website showcasing projects and skills',
    },
  },
};
