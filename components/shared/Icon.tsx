import { Markdown } from './Markdown';
import { stripMarkdown } from '@/lib/markdown';
import { createElement, type ComponentType, type SVGProps } from 'react';
import {
  Layout,
  Server,
  Database,
  Cloud,
  Wrench,
  Quote,
  Search,
  FileText,
  FolderOpen,
  Palette,
  Eye,
  LayoutTemplate,
  Globe,
  Users,
  CalendarDays,
  Megaphone,
  Bell,
  PlayCircle,
  Shuffle,
  SlidersHorizontal,
  Trophy,
  Award,
  Medal,
  Star,
  GitPullRequest,
  Mic,
  Code2,
  HeartHandshake,
  Presentation,
  GraduationCap,
  Briefcase,
  Rocket,
  Terminal,
  Cpu,
  Layers,
  Sparkles,
  ExternalLink,
  Mail,
  Webhook,
} from 'lucide-react';
import {
  GithubIcon,
  LinkedinIcon,
  CodeforcesIcon,
  RestApiIcon,
  ImageKitIcon,
} from './BrandIcons';

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

// Resolve aliases once so all badges share the same local SVG sprite.
function logo(id: string): IconComponent {
  return function TechnologyLogo(props) {
    return (
      <svg width="16" height="16" data-logo={id} aria-hidden="true" {...props}>
        <use href={`/technologies.svg#${id}`} />
      </svg>
    );
  };
}

const brandIcons: Record<string, IconComponent> = {
  github: GithubIcon,
  linkedin: LinkedinIcon,
  codeforces: CodeforcesIcon,
  restapi: RestApiIcon,
  imagekit: ImageKitIcon,
  webhook: Webhook,
  react: logo('react'),
  nextjs: logo('nextjs'),
  nodejs: logo('nodejs'),
  mongodb: logo('mongodb'),
  mysql: logo('mysql'),
  typescript: logo('typescript'),
  javascript: logo('javascript'),
  tailwind: logo('tailwind'),
  c: logo('c'),
  cpp: logo('cpp'),
  java: logo('java'),
  python: logo('python'),
  git: logo('git'),
  linux: logo('linux'),
  firebase: logo('firebase'),
  figma: logo('figma'),
  jwt: logo('jwt'),
  chartjs: logo('chartjs'),
  cloudinary: logo('cloudinary'),
  telegram: logo('telegram'),
  vite: logo('vite'),
  express: logo('express'),
  betterauth: logo('betterauth'),
  heroui: logo('heroui'),
  prisma: logo('prisma'),
  openai: logo('openai'),
  axios: logo('axios'),
  stripe: logo('stripe'),
};

const aliases: Record<string, string> = {
  code: 'code2',
  reactjs: 'react',
  next: 'nextjs',
  node: 'nodejs',
  expressjs: 'express',
  mongo: 'mongodb',
  ts: 'typescript',
  js: 'javascript',
  tailwindcss: 'tailwind',
  cplusplus: 'cpp',
  api: 'restapi',
  firebaseauth: 'firebase',
  telegrambotapi: 'telegram',
};

const lucideIcons: Record<string, IconComponent> = {
  layout: Layout,
  server: Server,
  database: Database,
  cloud: Cloud,
  wrench: Wrench,
  quote: Quote,
  search: Search,
  filetext: FileText,
  folderopen: FolderOpen,
  palette: Palette,
  eye: Eye,
  layouttemplate: LayoutTemplate,
  globe: Globe,
  users: Users,
  calendardays: CalendarDays,
  megaphone: Megaphone,
  bell: Bell,
  playcircle: PlayCircle,
  shuffle: Shuffle,
  slidershorizontal: SlidersHorizontal,
  trophy: Trophy,
  award: Award,
  medal: Medal,
  star: Star,
  gitpullrequest: GitPullRequest,
  mic: Mic,
  code2: Code2,
  hearthandshake: HeartHandshake,
  presentation: Presentation,
  graduationcap: GraduationCap,
  briefcase: Briefcase,
  rocket: Rocket,
  terminal: Terminal,
  cpu: Cpu,
  layers: Layers,
  sparkles: Sparkles,
  externallink: ExternalLink,
  mail: Mail,
};

export const iconNames = Object.values(lucideIcons).map(icon => icon.displayName).filter((name): name is string => Boolean(name)).sort();

function normalizeKey(str: string): string {
  return str.toLowerCase().replace('++', 'pp').replace(/[^a-z0-9]/g, '');
}

export function resolveIcon(name?: string): IconComponent | null {
  if (!name) return null;
  const key = normalizeKey(name);
  return brandIcons[aliases[key] ?? key] ?? lucideIcons[aliases[key] ?? key] ?? null;
}

export function Icon({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  return createElement(resolveIcon(name) ?? Star, { className, 'aria-hidden': true });
}

/**
 * Renders an authentic brand or technology icon if matched,
 * or returns null if no specific brand icon exists.
 */
export function TechIcon({
  name,
  className = 'h-3.5 w-3.5',
}: {
  name: string;
  className?: string;
}) {
  const component = resolveIcon(name);
  if (!component) return null;
  return createElement(component, { className: 'tech-icon ' + className, 'aria-hidden': true });
}

export function TechBadge({ name }: { name: string }) {
  return (
    <span className="chip gap-1.5">
      <TechIcon name={stripMarkdown(name)} className="size-4 shrink-0" />
      <Markdown inline>{name}</Markdown>
    </span>
  );
}
