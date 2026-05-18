export interface WindowState {
  id: string;
  title: string;
  icon: string;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  position: { x: number; y: number };
  size: { width: number; height: number };
  minSize: { width: number; height: number };
  zIndex: number;
  originRect?: { x: number; y: number; width: number; height: number };
}

export interface AppConfig {
  id: string;
  title: string;
  icon: string;
  dockIcon: string;
  defaultSize: { width: number; height: number };
  minSize: { width: number; height: number };
  component: string;
}

export interface Project {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  thumbnail: string;
  tags: string[];
  description: string;
  link?: string;
  github?: string;
}

export interface Skill {
  name: string;
  level: number;
  category: string;
  icon?: string;
}

export interface Experience {
  id: string;
  company: string;
  role: string;
  period: string;
  description: string;
  tags: string[];
}

export interface ProfileData {
  name: string;
  title: string;
  bio: string[];
  avatar: string;
  location: string;
  email: string;
  socials: {
    github?: string;
    linkedin?: string;
    twitter?: string;
    instagram?: string;
    dribbble?: string;
    website?: string;
  };
}

export interface TerminalLine {
  type: 'input' | 'output' | 'system';
  content: string;
  prompt?: string;
}
