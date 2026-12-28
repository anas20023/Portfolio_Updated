export const commands = [
  'help', 'whoami', 'skills', 'projects', 'experience', 'education', 'achievements',
  'github', 'resume', 'contact', 'lab', 'clear', 'theme',
] as const;

const themes = ['light', 'dark', 'system'] as const;
type Command = typeof commands[number];
type Theme = typeof themes[number];
export type Output = { text: string; href?: string; download?: boolean };
export type Portfolio = Record<Exclude<Command, 'clear' | 'theme' | 'help'>, Output[]>;

export function parseCommand(input: string): { command: Command; theme?: Theme } | null {
  const line = input.trim().toLowerCase();
  const command = commands.find(key => key === line);
  if (command) return { command };
  const theme = themes.find(name => line === 'theme ' + name);
  return theme ? { command: 'theme', theme } : null;
}

export function completions(input: string) {
  const prefix = input.trimStart().toLowerCase();
  const options = prefix.startsWith('theme ') ? themes.map(value => 'theme ' + value) : commands;
  return options.filter(value => value.startsWith(prefix));
}

