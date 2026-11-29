// Built-in portfolio data. Used when the Python backend is not reachable.
// Everything here is real: no clients, prices, results or extra projects
// are invented. The backend (when connected) replaces this with live data.

export interface Project {
  id: number;
  title: string;
  description: string;
  category: string;
  stack: string;
  status: string;
  link: string;
}

export interface SkillGroup {
  group: string;
  skills: string[];
}

export const PROFILE = {
  name: 'Asif Ali Butt',
  role: 'AI Agent Builder & Web Developer',
  tagline:
    'I build AI agents, websites and web apps that do real work — not demos that sit on a shelf.',
  about:
    'I am Asif Ali Butt, a builder focused on practical AI. I create AI agents and voice assistants, and I build websites and web apps for clients — React on the front, Python doing the heavy lifting behind it. What I have actually built: JARVIS, a personal voice assistant that runs my whole computer by voice; a Product Inventory Dashboard; a multi-page Admin Dashboard; an AI Chatbot Template; an Expense Tracker; and a Todo App. I also write a blog about free AI tools for creators. If an idea can be automated, I would rather build the system that does it.',
  location: 'Pakistan',
  availability: 'Available for projects',
  experience: '1-2 Years Experience',
  github: 'https://github.com/asifcodes12',
};

export const PROJECTS: Project[] = [
  {
    id: 1,
    title: 'JARVIS — Voice Assistant',
    description:
      'A personal voice assistant that runs my whole computer by voice. It listens, shows the text on screen and speaks the reply at the same time. It opens YouTube and plays the exact video I name, searches, scrolls and clicks like a person, checks the weather and live cricket scores, and understands everyday Roman Urdu phrases by meaning, not just fixed commands.',
    category: 'AI Agent · Voice',
    stack: 'Python · Speech Recognition · Edge TTS · Selenium',
    status: 'building',
    link: '',
  },
  {
    id: 2,
    title: 'Product Dashboard',
    description:
      'Product Inventory Management Dashboard from my public GitHub — a React dashboard for managing products and stock.',
    category: 'Web App · Dashboard',
    stack: 'React · TypeScript',
    status: 'done',
    link: 'https://github.com/asifcodes12',
  },
  {
    id: 3,
    title: 'Admin Dashboard',
    description:
      'Multi-page Admin Dashboard from my public GitHub — admin panels and pages built in React.',
    category: 'Web App · Dashboard',
    stack: 'React · TypeScript',
    status: 'done',
    link: 'https://github.com/asifcodes12',
  },
  {
    id: 4,
    title: 'AI Chatbot Template',
    description:
      'Chatbot template from my public GitHub — a starting point for chatbots, built with React and Vite.',
    category: 'AI Agent · Chatbot',
    stack: 'React · Vite · JavaScript',
    status: 'done',
    link: 'https://github.com/asifcodes12',
  },
  {
    id: 5,
    title: 'Expense Tracker',
    description:
      'Expense Tracker app from my public GitHub — track spending in a simple React app.',
    category: 'Web App',
    stack: 'React · JavaScript',
    status: 'done',
    link: 'https://github.com/asifcodes12',
  },
  {
    id: 6,
    title: 'Todo App',
    description:
      'Todo App from my public GitHub — a simple task app built in React.',
    category: 'Web App',
    stack: 'React · JavaScript',
    status: 'done',
    link: 'https://github.com/asifcodes12',
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    group: 'AI Systems',
    skills: ['AI Agents', 'Voice Assistants (STT + TTS)', 'Automation & Web Control'],
  },
  {
    group: 'Development',
    skills: ['Python', 'React', 'Websites & Web Apps'],
  },
  {
    group: 'Content',
    skills: ['YouTube Channel Management', 'Video Production', 'Blogging & SEO'],
  },
];

export const SERVICES = [
  {
    title: 'Business Website',
    icon: 'globe',
    text: 'Custom, responsive websites · SEO & performance optimized · CMS integrated',
  },
  {
    title: 'App',
    icon: 'phone',
    text: 'Web apps and dashboards · React frontend · Python backend',
  },
  {
    title: 'AI Agent',
    icon: 'bot',
    text: 'Voice assistants, chatbots and automation that do real work',
  },
];

export function buildCvText(): string {
  const lines = [
    PROFILE.name,
    PROFILE.role,
    'Founder & AI Engineer',
    `Location: ${PROFILE.location}`,
    `Availability: ${PROFILE.availability}`,
    `Experience: ${PROFILE.experience} building websites, apps and AI agents`,
    '',
    'ABOUT',
    PROFILE.about,
    '',
    'PROJECTS',
    ...PROJECTS.map(
      (p) => `- ${p.title} (${p.category})\n  ${p.description}\n  Stack: ${p.stack}`,
    ),
    '',
    'SKILLS',
    ...SKILL_GROUPS.map((g) => `- ${g.group}: ${g.skills.join(', ')}`),
    '',
    `GitHub: ${PROFILE.github}`,
  ];
  return lines.join('\n');
}
