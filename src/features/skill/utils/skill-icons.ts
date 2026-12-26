import {
  siAngular,
  siAstro,
  siBootstrap,
  siCss,
  siDart,
  siDjango,
  siDocker,
  siExpress,
  siFastapi,
  siFigma,
  siFirebase,
  siFlutter,
  siGit,
  siGithub,
  siGo,
  siGraphql,
  siHtml5,
  siJavascript,
  siKotlin,
  siLaravel,
  siLinux,
  siMongodb,
  siMysql,
  siNestjs,
  siNextdotjs,
  siNodedotjs,
  siPhp,
  siPostgresql,
  siPostman,
  siPrisma,
  siPython,
  siReact,
  siRedis,
  siRedux,
  siRust,
  siSupabase,
  siSvelte,
  siSwift,
  siTailwindcss,
  siTypescript,
  siVercel,
  siVite,
  siVuedotjs,
  type SimpleIcon,
} from 'simple-icons';

export interface SkillIconOption {
  key: string;
  label: string;
  icon: SimpleIcon;
}

export const SKILL_ICON_OPTIONS: SkillIconOption[] = [
  { key: 'react', label: 'React', icon: siReact },
  { key: 'nextdotjs', label: 'Next.js', icon: siNextdotjs },
  { key: 'typescript', label: 'TypeScript', icon: siTypescript },
  { key: 'javascript', label: 'JavaScript', icon: siJavascript },
  { key: 'tailwindcss', label: 'Tailwind CSS', icon: siTailwindcss },
  { key: 'html5', label: 'HTML5', icon: siHtml5 },
  { key: 'css', label: 'CSS', icon: siCss },
  { key: 'vuedotjs', label: 'Vue.js', icon: siVuedotjs },
  { key: 'angular', label: 'Angular', icon: siAngular },
  { key: 'svelte', label: 'Svelte', icon: siSvelte },
  { key: 'astro', label: 'Astro', icon: siAstro },
  { key: 'redux', label: 'Redux', icon: siRedux },
  { key: 'bootstrap', label: 'Bootstrap', icon: siBootstrap },
  { key: 'vite', label: 'Vite', icon: siVite },
  { key: 'nodedotjs', label: 'Node.js', icon: siNodedotjs },
  { key: 'express', label: 'Express', icon: siExpress },
  { key: 'nestjs', label: 'NestJS', icon: siNestjs },
  { key: 'python', label: 'Python', icon: siPython },
  { key: 'django', label: 'Django', icon: siDjango },
  { key: 'fastapi', label: 'FastAPI', icon: siFastapi },
  { key: 'php', label: 'PHP', icon: siPhp },
  { key: 'laravel', label: 'Laravel', icon: siLaravel },
  { key: 'go', label: 'Go', icon: siGo },
  { key: 'rust', label: 'Rust', icon: siRust },
  { key: 'flutter', label: 'Flutter', icon: siFlutter },
  { key: 'dart', label: 'Dart', icon: siDart },
  { key: 'kotlin', label: 'Kotlin', icon: siKotlin },
  { key: 'swift', label: 'Swift', icon: siSwift },
  { key: 'postgresql', label: 'PostgreSQL', icon: siPostgresql },
  { key: 'mysql', label: 'MySQL', icon: siMysql },
  { key: 'mongodb', label: 'MongoDB', icon: siMongodb },
  { key: 'redis', label: 'Redis', icon: siRedis },
  { key: 'prisma', label: 'Prisma', icon: siPrisma },
  { key: 'supabase', label: 'Supabase', icon: siSupabase },
  { key: 'firebase', label: 'Firebase', icon: siFirebase },
  { key: 'graphql', label: 'GraphQL', icon: siGraphql },
  { key: 'docker', label: 'Docker', icon: siDocker },
  { key: 'git', label: 'Git', icon: siGit },
  { key: 'github', label: 'GitHub', icon: siGithub },
  { key: 'linux', label: 'Linux', icon: siLinux },
  { key: 'vercel', label: 'Vercel', icon: siVercel },
  { key: 'figma', label: 'Figma', icon: siFigma },
  { key: 'postman', label: 'Postman', icon: siPostman },
];

const aliasToKey: Record<string, string> = {
  nextjs: 'nextdotjs',
  nodejs: 'nodedotjs',
  vue: 'vuedotjs',
  vuejs: 'vuedotjs',
  tailwind: 'tailwindcss',
  postgres: 'postgresql',
  css3: 'css',
  html: 'html5',
  golang: 'go',
};

const iconLookup = new Map<string, SimpleIcon>(
  SKILL_ICON_OPTIONS.map((item) => [item.key, item.icon]),
);

export function resolveSimpleIcon(iconName?: string | null): SimpleIcon | null {
  if (!iconName) return null;
  const normalized = iconName
    .trim()
    .toLowerCase()
    .replace(/\.(svg|png|ico)$/i, '')
    .replace(/^si/, '');
  const resolvedKey = aliasToKey[normalized] ?? normalized;
  return iconLookup.get(resolvedKey) ?? null;
}

export function getContrastSafeHex(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#DCCEFF';
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance < 0.18 ? '#F8FAFC' : `#${clean}`;
}
