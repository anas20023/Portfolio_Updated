import Link from 'next/link';
import { Markdown } from '@/components/shared/Markdown';
import { siteConfig } from '@/lib/constants';

export function Footer({ name }: { name: string }) {
  return (
    <footer className="border-t border-border">
      <div className="wrap flex flex-wrap items-center justify-between gap-4 py-8 text-sm text-muted">
        <Link href="/" className="hover:text-foreground">&copy; {new Date().getFullYear()} <Markdown inline noLinks>{name}</Markdown></Link>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
          {siteConfig.navItems.map(item => <Link key={item.href} href={item.href} className="hover:text-foreground">{item.label}</Link>)}
        </nav>
      </div>
    </footer>
  );
}
