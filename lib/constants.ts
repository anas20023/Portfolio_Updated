export const siteConfig = {
  name: 'Anas Ibn Belal',
  shortName: 'Anas',
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://anasibnbelal.dev').replace(/\/$/, ''),
  description:
    'Software Engineer & Algorithmic Problem Solver building scalable web applications and solving complex algorithmic challenges.',
  navItems: [
    { label: 'Projects', href: '/project' },
    { label: 'About', href: '/about' },
    { label: 'Experience', href: '/experience' },
    { label: 'Explore', href: '/explore' },
    { label: 'Contact', href: '/contact' },
  ],
  social: {
    github: 'https://github.com/anas20023',
    linkedin: 'https://linkedin.com/in/anasibelal004',
    email: 'mailto:anasibnebelal400@gmail.com',
  },
};

export const CONTAINER = 'mx-auto w-full max-w-7xl px-6 lg:px-8';
