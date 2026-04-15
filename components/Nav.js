import Link from 'next/link';
import { useRouter } from 'next/router';

export default function Nav() {
  const router = useRouter();
  const links = [
    { href: '/', label: 'Match Jobs' },
    { href: '/dashboard', label: 'Dashboard' },
  ];

  return (
    <nav className="flex items-center justify-between px-6 py-4 sticky top-0 z-50"
      style={{
        background: 'rgba(8,12,16,0.85)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--color-border)',
      }}>
      <Link href="/" className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center text-sm"
          style={{ background: 'var(--color-accent)', color: '#080c10', fontFamily: 'var(--font-display)', fontWeight: 800 }}>
          J
        </div>
        <span className="font-display font-bold text-base">JobMatch AI</span>
      </Link>

      <div className="flex items-center gap-1">
        {links.map(link => (
          <Link key={link.href} href={link.href}
            className="px-3 py-1.5 rounded-lg text-sm font-medium transition-all"
            style={{
              background: router.pathname === link.href ? 'var(--color-surface-2)' : 'transparent',
              color: router.pathname === link.href ? 'var(--color-text)' : 'var(--color-muted)',
            }}>
            {link.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
