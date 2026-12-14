//These are going to be for the projects I will personally rewrite all of the descriptions
(function (global) {
  const STUDIO = {
    name: 'Bastien',
    tagline: 'Freelancer & Developer',
  };

  //These are going to be the categories to appear in the spiral in the hero section
  const CATEGORIES = ['Development', 'Music', 'Anime'];

  const COMING_SOON = {
    title: 'COMING SOON',
    message: 'This project is being reworked and will be published here shortly.',
  };

  const PROJECTS = [
    {
      slug: 'notifio',
      name: 'Notifio',
      title: 'NOTIFIO',
      subtitle: 'A notification center for macOS',
      client: 'Thea Berry',
      category: 'Development',
      year: '2024',
      description: 'A macOS notification center for your multi-platform streamers',
      url: 'https://he3vn.github.io/Notifio/',
      cover: './assets/projects/notifio-hero.png',
      aspect: 1.6776,
      images: [
        {
          src: './assets/projects/notifio-hero.png',
        },
      ],
    },
    {
      slug: 'aroe',
      name: 'Aroe',
      title: 'AROE',
      subtitle: 'The anime recommender that lives in your terminal',
      client: 'Mark Buck',
      category: 'Development',
      year: '2025',
      description: 'TUI-based anime series recommender for quick access by the client',
      url: 'https://aroe.neocities.org/',
      cover: './assets/projects/aroe-tui.png',
      aspect: 1.7543,
      images: [
        {
          src: './assets/projects/aroe-tui.png',
          alt: 'Aroe terminal user interface preview',
        },
      ],
    },
    {
      slug: 're-beats',
      name: 'Re-Beats',
      title: 'RE-BEATS',
      subtitle: 'A fun and exciting Re:Zero themed web piano game',
      client: 'Kadokawa',
      category: ['Music', 'Anime'],
      year: '2025',
      description: 'Intensive piano rhythm game requiring good timing and focus.',
      url: 'https://github.com/he3vn/Re-Beats',
      cover: './assets/projects/rebeats-menu.png',
      aspect: 1.6131,
      images: [
        {
          src: './assets/projects/rebeats-menu.png',
          alt: 'Re-Beats rhythm game menu screen',
        },
      ],
    },
    {
      slug: 'rebook',
      name: 'ReBook',
      title: 'REBOOK',
      subtitle: 'Your Re:Zero library and guide',
      client: 'Kadokawa',
      category: ['Music', 'Anime'],
      year: '2025',
      description: 'Re:Zero guide explainer and library letting users understand the fundamentals of the anime',
      url: 'https://re-bookk.netlify.app/',
      cover: './assets/projects/rebook-hero.jpg',
      aspect: 2.2051,
      images: [
        {
          src: './assets/projects/rebook-hero.jpg',
          alt: 'ReBook library and visual guide hero',
        },
      ],
    },
    {
      slug: 'myportfolio',
      name: 'Portfolio',
      title: 'PORTFOLIO',
      subtitle: 'Interactive and stunning portfolio',
      client: 'he3vn',
      category: 'Development',
      year: '2026',
      description: 'Blue webcore themed portfolio with a very good hero section.',
      url: 'https://bastiien.pages.dev/',
      cover: './assets/projects/myportfolio-hero.png',
      aspect: 1.4621,
      images: [
        {
          src: './assets/projects/myportfolio-hero.png',
          alt: 'Portfolio hero section',
        },
      ],
    },
    {
      slug: 'hakaribot',
      name: 'HackClubbieHakari',
      title: 'HAKARI BOT',
      subtitle: 'An economy bot that is totally not rigged',
      client: 'he3vn',
      category: 'Development',
      year: '2025',
      description: 'Community-based Discord bot built for Hack Club, a trusted non-profit.',
      url: 'https://github.com/he3vn/HackClubbieHakari',
      cover: './assets/projects/images3.jpeg',
      aspect: 1.3333,
      images: [
        {
          src: './assets/projects/images3.jpeg',
          alt: 'HackClubbieHakari showcase preview',
        },
      ],
    },
  ];

  // category can be a string or an array of strings
  function hasCategory(project, category) {
    return Array.isArray(project.category)
      ? project.category.includes(category)
      : project.category === category;
  }

  function findProject(slug) {
    return PROJECTS.find((project) => project.slug === slug);
  }

  function projectsInCategory(category) {
    if (!category) return PROJECTS;
    return PROJECTS.filter((project) => hasCategory(project, category));
  }

  global.SiteProjects = {
    STUDIO,
    CATEGORIES,
    COMING_SOON,
    PROJECTS,
    // I kept so any old code (cuz i was experimenting with some othher ppl projects) that still reads these doesn't crash
    BASTIEN_PROJECTS: PROJECTS,
    STUDIO_PROJECTS: [],
    LOGO_PROJECTS: [],
    ALL_PROJECTS: PROJECTS,
    findProject,
    projectsInCategory,
    hasCategory,
  };
})(window);
