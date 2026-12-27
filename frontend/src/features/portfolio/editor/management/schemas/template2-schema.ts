import { type TemplateSchema } from '../template-schema';

export const template2Schema: TemplateSchema = {
  id: 'light-modern-portfolio-v2',
  name: 'Light Modern Portfolio',
  description: 'A clean, light-themed portfolio with glassmorphism effects and smooth animations',
  thumbnail: '/portfolio/template2-preview.png',
  version: '2.0.0',
  
  sections: {
    hero: {
      name: 'hero',
      label: 'Hero Section',
      icon: 'Home',
      fields: {
        badge: {
          type: 'text',
          label: 'Status Badge',
          defaultValue: 'Software Engineer • React Specialist',
          required: true,
        },
        headlineStart: {
          type: 'text',
          label: 'Headline Start',
          defaultValue: 'Crafting',
          required: true,
        },
        headlineHighlight: {
          type: 'text',
          label: 'Headline Highlight Word',
          defaultValue: 'digital',
          required: true,
        },
        headlineMiddle: {
          type: 'text',
          label: 'Headline Middle',
          defaultValue: 'experiences with',
          required: true,
        },
        headlineEnd: {
          type: 'text',
          label: 'Headline End (Italic)',
          defaultValue: 'precision.',
          required: true,
        },
        introduction: {
          type: 'longText',
          label: 'Introduction',
          defaultValue: "Hi, I'm Pedro Machado — a software engineer specializing in React, Next.js, and TypeScript. I build scalable, performant web applications that users love.",
          required: true,
        },
        primaryCtaText: {
          type: 'text',
          label: 'Primary CTA Text',
          defaultValue: 'Contact Me',
          required: true,
        },
        primaryCtaLink: {
          type: 'link',
          label: 'Primary CTA Link',
          defaultValue: '#contact',
          required: true,
        },
        secondaryCtaText: {
          type: 'text',
          label: 'Secondary CTA Text',
          defaultValue: 'Download CV',
          required: true,
        },
        cvFileUrl: {
          type: 'link',
          label: 'CV File URL',
          defaultValue: '/cv.pdf',
        },
        profileImage: {
          type: 'image',
          label: 'Profile Image',
          defaultValue: '/profile.jpg',
          required: true,
        },
        backgroundImage: {
          type: 'image',
          label: 'Background Image',
          defaultValue: '/hero-bg.jpg',
        },
        availabilityStatus: {
          type: 'text',
          label: 'Availability Status',
          defaultValue: 'Available for work',
        },
        experienceYears: {
          type: 'text',
          label: 'Years of Experience',
          defaultValue: '5+',
        },
        socialLinks: {
          type: 'array',
          label: 'Social Links',
          minItems: 1,
          maxItems: 5,
          itemSchema: {
            id: {
              type: 'text',
              label: 'Social ID',
              required: true,
            },
            platform: {
              type: 'text',
              label: 'Platform Name',
              required: true,
              defaultValue: 'Github',
            },
            icon: {
              type: 'text',
              label: 'Lucide Icon Name',
              required: true,
              defaultValue: 'Github',
            },
            url: {
              type: 'link',
              label: 'Profile URL',
              required: true,
              defaultValue: 'https://github.com',
            },
          },
        },
        skills: {
          type: 'array',
          label: 'Skills (for marquee)',
          minItems: 5,
          itemSchema: {
            id: {
              type: 'text',
              label: 'Skill ID',
              required: true,
            },
            name: {
              type: 'text',
              label: 'Skill Name',
              required: true,
            },
          },
        },
      },
    },

    about: {
      name: 'about',
      label: 'About Section',
      icon: 'User',
      fields: {
        sectionLabel: {
          type: 'text',
          label: 'Section Label',
          defaultValue: 'About Me',
        },
        headingLine1: {
          type: 'text',
          label: 'Heading Line 1',
          defaultValue: 'Building the future,',
          required: true,
        },
        headingLine2: {
          type: 'text',
          label: 'Heading Line 2 (Italic)',
          defaultValue: 'one component at a time.',
          required: true,
        },
        bioParagraphs: {
          type: 'array',
          label: 'Biography Paragraphs',
          minItems: 1,
          maxItems: 5,
          itemSchema: {
            id: {
              type: 'text',
              label: 'Paragraph ID',
              required: true,
            },
            text: {
              type: 'longText',
              label: 'Paragraph Text',
              required: true,
            },
          },
        },
        quote: {
          type: 'longText',
          label: 'Featured Quote',
          defaultValue: 'My mission is to create digital experiences that are not just functional, but truly delightful — products that users love to use and developers love to maintain.',
        },
        highlights: {
          type: 'array',
          label: 'Highlights',
          minItems: 2,
          maxItems: 6,
          itemSchema: {
            id: {
              type: 'text',
              label: 'Highlight ID',
              required: true,
            },
            icon: {
              type: 'text',
              label: 'Lucide Icon Name',
              defaultValue: 'Code2',
              required: true,
            },
            title: {
              type: 'text',
              label: 'Title',
              required: true,
            },
            description: {
              type: 'longText',
              label: 'Description',
              required: true,
            },
          },
        },
      },
    },

    projects: {
      name: 'projects',
      label: 'Projects Section',
      icon: 'Briefcase',
      fields: {
        sectionLabel: {
          type: 'text',
          label: 'Section Label',
          defaultValue: 'Featured Work',
        },
        headingLine1: {
          type: 'text',
          label: 'Heading Line 1',
          defaultValue: 'Projects that',
          required: true,
        },
        headingLine2: {
          type: 'text',
          label: 'Heading Line 2 (Italic)',
          defaultValue: 'make an impact.',
          required: true,
        },
        description: {
          type: 'longText',
          label: 'Section Description',
          defaultValue: 'A selection of my recent work, from complex web applications to innovative tools that solve real-world problems.',
        },
        viewAllText: {
          type: 'text',
          label: 'View All Button Text',
          defaultValue: 'View All Projects',
        },
        viewAllLink: {
          type: 'link',
          label: 'View All Button Link',
          defaultValue: '#projects',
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
            description: {
              type: 'longText',
              label: 'Description',
              required: true,
            },
            image: {
              type: 'image',
              label: 'Cover Image',
              required: true,
            },
            tags: {
              type: 'array',
              label: 'Technologies/Tags',
              itemSchema: {
                id: {
                  type: 'text',
                  label: 'Tag ID',
                  required: true,
                },
                name: {
                  type: 'text',
                  label: 'Tag Name',
                  required: true,
                },
              },
            },
            liveUrl: {
              type: 'link',
              label: 'Live URL',
              defaultValue: '#',
            },
            githubUrl: {
              type: 'link',
              label: 'GitHub URL',
              defaultValue: '#',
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
        sectionLabel: {
          type: 'text',
          label: 'Section Label',
          defaultValue: 'Career Journey',
        },
        headingLine1: {
          type: 'text',
          label: 'Heading Line 1',
          defaultValue: 'Experience that',
          required: true,
        },
        headingLine2: {
          type: 'text',
          label: 'Heading Line 2 (Italic)',
          defaultValue: 'speaks volumes.',
          required: true,
        },
        description: {
          type: 'longText',
          label: 'Section Description',
          defaultValue: 'A timeline of my professional growth, from curious beginner to senior engineer leading teams and building products at scale.',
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
            period: {
              type: 'text',
              label: 'Time Period',
              defaultValue: '2020 — Present',
              required: true,
            },
            role: {
              type: 'text',
              label: 'Role/Title',
              required: true,
            },
            company: {
              type: 'text',
              label: 'Company Name',
              required: true,
            },
            description: {
              type: 'longText',
              label: 'Description',
              required: true,
            },
            current: {
              type: 'text',
              label: 'Is Current Position? (true/false)',
              defaultValue: 'false',
            },
            technologies: {
              type: 'array',
              label: 'Technologies Used',
              itemSchema: {
                id: {
                  type: 'text',
                  label: 'Technology ID',
                  required: true,
                },
                name: {
                  type: 'text',
                  label: 'Technology',
                  required: true,
                },
              },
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
        sectionLabel: {
          type: 'text',
          label: 'Section Label',
          defaultValue: 'What People Say',
        },
        headingLine1: {
          type: 'text',
          label: 'Heading Line 1',
          defaultValue: 'Kind words from',
          required: true,
        },
        headingLine2: {
          type: 'text',
          label: 'Heading Line 2 (Italic)',
          defaultValue: 'amazing people.',
          required: true,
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
            author: {
              type: 'text',
              label: 'Author Name',
              required: true,
            },
            role: {
              type: 'text',
              label: 'Author Role/Title',
              required: true,
            },
            avatar: {
              type: 'image',
              label: 'Author Avatar',
              required: true,
            },
          },
        },
      },
    },

    contact: {
      name: 'contact',
      label: 'Contact Section',
      icon: 'Mail',
      fields: {
        sectionLabel: {
          type: 'text',
          label: 'Section Label',
          defaultValue: 'Get In Touch',
        },
        headingLine1: {
          type: 'text',
          label: 'Heading Line 1',
          defaultValue: "Let's build",
          required: true,
        },
        headingLine2: {
          type: 'text',
          label: 'Heading Line 2 (Italic)',
          defaultValue: 'something great.',
          required: true,
        },
        description: {
          type: 'longText',
          label: 'Description',
          defaultValue: "Have a project in mind? I'd love to hear about it. Send me a message and let's discuss how we can work together.",
        },
        contactInfo: {
          type: 'array',
          label: 'Contact Information',
          minItems: 1,
          maxItems: 5,
          itemSchema: {
            id: {
              type: 'text',
              label: 'Contact ID',
              required: true,
            },
            icon: {
              type: 'text',
              label: 'Lucide Icon Name',
              defaultValue: 'Mail',
              required: true,
            },
            label: {
              type: 'text',
              label: 'Label',
              required: true,
            },
            value: {
              type: 'text',
              label: 'Value',
              required: true,
            },
            href: {
              type: 'link',
              label: 'Link',
              required: true,
            },
          },
        },
        availabilityStatus: {
          type: 'text',
          label: 'Availability Status',
          defaultValue: 'Currently Available',
        },
        availabilityMessage: {
          type: 'longText',
          label: 'Availability Message',
          defaultValue: "I'm currently open to new opportunities and exciting projects. Whether you need a full-time engineer or a freelance consultant, let's talk!",
        },
        emailjsServiceId: {
          type: 'text',
          label: 'EmailJS Service ID (optional)',
        },
        emailjsTemplateId: {
          type: 'text',
          label: 'EmailJS Template ID (optional)',
        },
        emailjsPublicKey: {
          type: 'text',
          label: 'EmailJS Public Key (optional)',
        },
      },
    },

    footer: {
      name: 'footer',
      label: 'Footer',
      icon: 'Layers',
      fields: {
        logoText: {
          type: 'text',
          label: 'Logo Text',
          defaultValue: 'PM',
        },
        logoAccent: {
          type: 'text',
          label: 'Logo Accent Character',
          defaultValue: '.',
        },
        copyrightName: {
          type: 'text',
          label: 'Copyright Name',
          defaultValue: 'Pedro Machado',
          required: true,
        },
        links: {
          type: 'array',
          label: 'Footer Links',
          itemSchema: {
            id: {
              type: 'text',
              label: 'Link ID',
              required: true,
            },
            label: {
              type: 'text',
              label: 'Label',
              required: true,
            },
            href: {
              type: 'link',
              label: 'Link',
              required: true,
            },
          },
        },
        socialLinks: {
          type: 'array',
          label: 'Social Links',
          minItems: 1,
          maxItems: 5,
          itemSchema: {
            id: {
              type: 'text',
              label: 'Social ID',
              required: true,
            },
            icon: {
              type: 'text',
              label: 'Lucide Icon Name',
              required: true,
            },
            label: {
              type: 'text',
              label: 'Platform Name',
              required: true,
            },
            href: {
              type: 'link',
              label: 'URL',
              required: true,
            },
          },
        },
      },
    },
  },

  defaultSectionOrder: [
    'hero',
    'about',
    'projects',
    'experience',
    'testimonials',
    'contact',
    'footer',
  ],

  globalSettings: {
    theme: {
      primaryColor: '#20b2a6',
      secondaryColor: '#1f2830',
    },
    meta: {
      title: 'Pedro Machado - Software Engineer',
      description: 'Portfolio of Pedro Machado, a software engineer specializing in React, Next.js, and TypeScript.',
    },
  },
};
