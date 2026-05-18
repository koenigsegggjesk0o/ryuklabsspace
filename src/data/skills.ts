import { Skill, Experience } from '@/types';

export const skills: Skill[] = [
  { name: 'React / Next.js', level: 95, category: 'Frontend' },
  { name: 'TypeScript', level: 90, category: 'Frontend' },
  { name: 'CSS / Animations', level: 92, category: 'Frontend' },
  { name: 'Vue.js / Nuxt', level: 80, category: 'Frontend' },
  { name: 'Node.js', level: 85, category: 'Backend' },
  { name: 'Python', level: 78, category: 'Backend' },
  { name: 'PostgreSQL', level: 82, category: 'Backend' },
  { name: 'GraphQL', level: 75, category: 'Backend' },
  { name: 'Figma', level: 88, category: 'Design' },
  { name: 'UI/UX Design', level: 85, category: 'Design' },
  { name: 'Motion Design', level: 80, category: 'Design' },
  { name: 'Docker / CI/CD', level: 72, category: 'DevOps' },
];

export const experiences: Experience[] = [
  {
    id: 'exp-1',
    company: 'Tech Company',
    role: 'Senior Frontend Engineer',
    period: '2023 — Present',
    description: 'Leading frontend architecture and design system development. Building high-performance web applications with React and Next.js.',
    tags: ['React', 'Next.js', 'TypeScript', 'Design Systems'],
  },
  {
    id: 'exp-2',
    company: 'Digital Agency',
    role: 'UI Engineer',
    period: '2021 — 2023',
    description: 'Crafted interactive web experiences for major brands. Specialized in animations, 3D web, and accessibility.',
    tags: ['Vue.js', 'GSAP', 'Three.js', 'A11y'],
  },
  {
    id: 'exp-3',
    company: 'Startup Inc.',
    role: 'Full Stack Developer',
    period: '2019 — 2021',
    description: 'Built and maintained multiple web applications from scratch. Worked across the entire stack from database to UI.',
    tags: ['Node.js', 'React', 'PostgreSQL', 'AWS'],
  },
];

export const skillCategories = ['All', 'Frontend', 'Backend', 'Design', 'DevOps'];
