// Default data for Template 1 (Dark Animated Portfolio)

export const template1DefaultData = {
  hero: {
    subtitle: 'Dynamic Web Magic with Next.js',
    headline: 'Transforming Concepts into Seamless User Experiences',
    description: "Hi! I'm Mohamed, a Full Stack Developer based in Egypt.",
    ctaText: 'Show my work',
    ctaLink: '#projects',
  },

  grid: {
    techStack: [
      {
        id: 'group-1',
        groupName: 'Frontend',
        skills: ['React', 'Next.js', 'Tailwind CSS', 'TypeScript'],
      },
      {
        id: 'group-2',
        groupName: 'Backend',
        skills: ['Node.js', 'Express', 'MongoDB', 'GraphQL'],
      },
      {
        id: 'group-3',
        groupName: 'DevOps',
        skills: ['Docker', 'Kubernetes', 'AWS', 'CI/CD'],
      },
    ],
    email: 'mohamedsaberr@otlook.sa',

  },

  projects: {
    headingPrefix: 'A small selection of',
    headingHighlight: 'recent projects',
    items: [
      {
        id: 'project-1',
        title: '3D Solar System Planets to Explore',
        des: 'Explore the wonders of our solar system with this captivating 3D simulation of the planets using Three.js.',
        img: '/portfolio/p1.svg',
        iconLists: [
          { id: 'icon-1', icon: '/portfolio/re.svg' },
          { id: 'icon-2', icon: '/portfolio/tail.svg' },
          { id: 'icon-3', icon: '/portfolio/ts.svg' },
          { id: 'icon-4', icon: '/portfolio/three.svg' },
          { id: 'icon-5', icon: '/portfolio/fm.svg' },
        ],
        link: '/ui.earth.com',
        ctaText: 'Check Live Site',
      },
      {
        id: 'project-2',
        title: 'Yoom - Video Conferencing App',
        des: 'Simplify your video conferencing experience with Yoom. Seamlessly connect with colleagues and friends.',
        img: '/portfolio/p2.svg',
        iconLists: [
          { id: 'icon-6', icon: '/portfolio/next.svg' },
          { id: 'icon-7', icon: '/portfolio/tail.svg' },
          { id: 'icon-8', icon: '/portfolio/ts.svg' },
          { id: 'icon-9', icon: '/portfolio/stream.svg' },
          { id: 'icon-10', icon: '/portfolio/c.svg' },
        ],
        link: '/ui.yoom.com',
        ctaText: 'Check Live Site',
      },
      {
        id: 'project-3',
        title: 'AI Image SaaS - Canva Application',
        des: 'A REAL Software-as-a-Service app with AI features and a payments and credits system using the latest tech stack.',
        img: '/portfolio/p3.svg',
        iconLists: [
          { id: 'icon-11', icon: '/portfolio/re.svg' },
          { id: 'icon-12', icon: '/portfolio/tail.svg' },
          { id: 'icon-13', icon: '/portfolio/ts.svg' },
          { id: 'icon-14', icon: '/portfolio/three.svg' },
          { id: 'icon-15', icon: '/portfolio/c.svg' },
        ],
        link: '/ui.aiimg.com',
        ctaText: 'Check Live Site',
      },
      {
        id: 'project-4',
        title: 'Animated Apple Iphone 3D Website',
        des: 'Recreated the Apple iPhone 15 Pro website, combining GSAP animations and Three.js 3D effects.',
        img: '/portfolio/p4.svg',
        iconLists: [
          { id: 'icon-16', icon: '/portfolio/next.svg' },
          { id: 'icon-17', icon: '/portfolio/tail.svg' },
          { id: 'icon-18', icon: '/portfolio/ts.svg' },
          { id: 'icon-19', icon: '/portfolio/three.svg' },
          { id: 'icon-20', icon: '/portfolio/gsap.svg' },
        ],
        link: '/ui.apple.com',
        ctaText: 'Check Live Site',
      },
    ],
  },

  experience: {
    headingPrefix: 'My',
    headingHighlight: 'work experience',
    items: [
      {
        id: 'exp-1',
        title: 'Frontend Engineer Intern',
        desc: 'Assisted in the development of a web-based platform using React.js, enhancing interactivity.',
        className: 'md:col-span-2',
        thumbnail: '/portfolio/exp1.svg',
      },
      {
        id: 'exp-2',
        title: 'Mobile App Dev - JSM Tech',
        desc: 'Designed and developed mobile app for both iOS & Android platforms using React Native.',
        className: 'md:col-span-2',
        thumbnail: '/portfolio/exp2.svg',
      },
      {
        id: 'exp-3',
        title: 'Freelance App Dev Project',
        desc: 'Led the dev of a mobile app for a client, from initial concept to deployment on app stores.',
        className: 'md:col-span-2',
        thumbnail: '/portfolio/exp3.svg',
      },
      {
        id: 'exp-4',
        title: 'Lead Frontend Developer',
        desc: 'Developed and maintained user-facing features using modern frontend technologies.',
        className: 'md:col-span-2',
        thumbnail: '/portfolio/exp4.svg',
      },
    ],
  },

  testimonials: {
    headingPrefix: 'Kind words from',
    headingHighlight: 'satisfied clients',
    items: [
      {
        id: 'test-1',
        quote: "Collaborating with Adrian was an absolute pleasure. His professionalism, promptness, and dedication to delivering exceptional results were evident throughout our project. Adrian's enthusiasm for every facet of development truly stands out. If you're seeking to elevate your website and elevate your brand, Adrian is the ideal partner.",
        name: 'Michael Johnson',
        title: 'Director of AlphaStream Technologies',
      },
      {
        id: 'test-2',
        quote: "Collaborating with Adrian was an absolute pleasure. His professionalism, promptness, and dedication to delivering exceptional results were evident throughout our project. Adrian's enthusiasm for every facet of development truly stands out.",
        name: 'Sarah Williams',
        title: 'CEO of TechVision Inc',
      },
      {
        id: 'test-3',
        quote: "Working with Adrian transformed our digital presence. His technical expertise and creative approach delivered results beyond our expectations.",
        name: 'David Chen',
        title: 'Product Manager at InnovateCo',
      },
      {
        id: 'test-4',
        quote: "Adrian's attention to detail and commitment to quality made all the difference in our project. Highly recommended!",
        name: 'Emily Rodriguez',
        title: 'Founder of StartupHub',
      },
      {
        id: 'test-5',
        quote: "The level of professionalism and technical skill Adrian brings to every project is outstanding. A true expert in modern web development.",
        name: 'James Patterson',
        title: 'CTO of Digital Solutions',
      },
    ],
    companies: [
      {
        id: 'company-1',
        name: 'cloudinary',
        img: '/portfolio/cloud.svg',
        nameImg: '/portfolio/cloudName.svg',
      },
      {
        id: 'company-2',
        name: 'appwrite',
        img: '/app.svg',
        nameImg: '/appName.svg',
      },
      {
        id: 'company-3',
        name: 'HOSTINGER',
        img: '/host.svg',
        nameImg: '/hostName.svg',
      },
      {
        id: 'company-4',
        name: 'stream',
        img: '/s.svg',
        nameImg: '/streamName.svg',
      },
      {
        id: 'company-5',
        name: 'docker.',
        img: '/dock.svg',
        nameImg: '/dockerName.svg',
      },
    ],
  },

  approach: {
    headingPrefix: 'My',
    headingHighlight: 'approach',
    phases: [
      {
        id: 'phase-1',
        title: 'Planning & Strategy',
        des: 'We collaborate to map out your website goals, target audience, and key functionalities. We discuss things like site structure, navigation, and content requirements.',
      },
      {
        id: 'phase-2',
        title: 'Development & Progress Update',
        des: 'Once we agree on the plan, I transform the design into code. You receive regular updates on progress and can provide feedback at each stage.',
      },
      {
        id: 'phase-3',
        title: 'Development & Launch',
        des: 'This is where the magic happens! Based on the approved design, I develop your website using modern technologies, ensuring optimal performance and seamless user experience.',
      },
    ],
  },

  footer: {
    headingPrefix: 'Ready to take',
    headingHighlight: 'your digital presence to the next level?',
    description: "Reach out to me today and let's discuss how I can help you achieve your goals.",
    ctaText: "Let's get in touch",
    ctaLink: 'mailto:mohamedsaberr@outlook.sa',
    copyright: 'Copyright © 2026 Mohamed Saber. All rights reserved.',
    bgImage: '/portfolio/footer-grid.svg',
    socialMedia: [
      {
        id: 'social-1',
        img: '/portfolio/git.svg',
        link: 'https://github.com',
      },
      {
        id: 'social-2',
        img: '/portfolio/twit.svg',
        link: 'https://twitter.com',
      },
      {
        id: 'social-3',
        img: '/portfolio/link.svg',
        link: 'https://linkedin.com',
      },
    ],
  },
};
