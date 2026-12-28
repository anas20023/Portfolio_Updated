'use client';

import { Menu } from '@base-ui/react/menu';
import { useTheme } from 'next-themes';
import { Monitor, Moon, Sun, Check } from 'lucide-react';

const options = [
  { key: 'light', label: 'Light', Icon: Sun },
  { key: 'dark', label: 'Dark', Icon: Moon },
  { key: 'system', label: 'System', Icon: Monitor },
];

export function ThemeSwitcher({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  return (
    <Menu.Root>
      <Menu.Trigger aria-label="Change theme" className={'control ' + (className ?? '')}>
        <Sun size={17} className="dark:hidden" /><Moon size={17} className="hidden dark:block" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner align="end" sideOffset={7} className="z-50">
          <Menu.Popup className="panel min-w-36 rounded-lg p-1">
            {options.map(({ key, label, Icon }) => (
              <Menu.Item key={key} onClick={() => setTheme(key)} className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm data-[highlighted]:bg-default">
                <Icon size={15} />{label}{key === theme && <Check className="ml-auto" size={14} />}
              </Menu.Item>
            ))}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
