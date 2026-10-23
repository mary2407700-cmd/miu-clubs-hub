import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Bell, Menu, Search, X, CheckCheck } from 'lucide-react';
import { useStore } from '../../store/AppStore';
import { useSelectors } from '../../hooks/useSelectors';
import { Brand, MiuLogo } from './Brand';
import { NotificationRow } from '../notifications/NotificationItem';
import { navFor, type NavItem } from './nav';
import { UserMenu } from './Sidebar';
import { cn } from '../../lib/utils';

/** Icon button styled for the dark top bar. */
function BarIconButton({ label, className, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      aria-label={label}
      title={label}
      className={cn(
        'relative inline-flex h-10 w-10 items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-100',
        className,
      )}
      {...rest}
    />
  );
}

function NotificationDropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { markRead, markAllRead } = useStore();
  const { myNotifications, unreadCount } = useSelectors();
  const nav = useNavigate();
  const loc = useLocation();

  useEffect(() => setOpen(false), [loc.pathname]);
  useEffect(() => {
    const close = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  return (
    <div ref={ref} className="relative">
      <BarIconButton label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`} onClick={() => setOpen((o) => !o)}>
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && <span className="absolute right-1.5 top-1.5 min-w-[16px] rounded-full bg-gold-500 px-1 text-center text-[10px] font-bold leading-4 text-white">{unreadCount}</span>}
      </BarIconButton>
      {open && (
        <div className="fixed inset-x-3 top-16 z-50 animate-fade-in overflow-hidden rounded-2xl border border-line bg-white text-ink shadow-lift sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[380px]">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <p className="font-display text-[15px] font-semibold">Notifications</p>
            <button onClick={markAllRead} disabled={!unreadCount} className="inline-flex items-center gap-1 text-[13px] font-semibold text-royal-600 hover:text-royal-700 disabled:text-ink-faint">
              <CheckCheck className="h-4 w-4" /> Mark all as read
            </button>
          </div>
          <div className="max-h-[420px] divide-y divide-line overflow-y-auto">
            {myNotifications.length === 0 && <p className="px-4 py-10 text-center text-sm text-ink-muted">You’re all caught up.</p>}
            {myNotifications.slice(0, 6).map((n) => (
              <NotificationRow
                key={n.id}
                n={n}
                compact
                onOpen={() => {
                  markRead(n.id);
                  nav(n.link);
                }}
              />
            ))}
          </div>
          <Link to="/notifications" className="block border-t border-line px-4 py-3 text-center text-[13px] font-semibold text-royal-600 hover:bg-surface">
            View all notifications
          </Link>
        </div>
      )}
    </div>
  );
}

function TopNavLink({ item, count }: { item: NavItem; count?: number }) {
  return (
    <NavLink
      to={item.to}
      end={item.to === '/'}
      className={({ isActive }) =>
        cn(
          'relative inline-flex h-16 shrink-0 items-center gap-2 px-2.5 text-[14px] font-semibold transition-colors xl:px-3',
          isActive ? 'text-white after:absolute after:inset-x-2.5 after:bottom-0 after:h-[3px] after:rounded-t-full after:bg-gold-500' : 'text-white/70 hover:text-white',
        )
      }
    >
      {({ isActive }) => (
        <>
          <item.icon className={cn('hidden h-[17px] w-[17px] 2xl:block', isActive ? 'text-white' : 'text-white/55')} />
          {item.short ?? item.label}
          {!!count && <span className="min-w-[18px] rounded-md bg-gold-500 px-1 text-center text-[11px] font-bold leading-[18px] text-white tabular-nums">{count}</span>}
        </>
      )}
    </NavLink>
  );
}

function MobileDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user } = useStore();
  const { unreadCount } = useSelectors();
  if (!open || !user) return null;
  const { main, extra, admin } = navFor(user.role);
  return (
    <div className="fixed inset-0 z-[55] lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
      <div className="absolute inset-0 bg-navy-950/50" onClick={onClose} />
      <div className="absolute inset-y-0 left-0 flex w-[82%] max-w-[300px] animate-slide-in flex-col bg-navy-900 bg-sidebar px-3 pb-[max(12px,env(safe-area-inset-bottom))] pt-[max(16px,env(safe-area-inset-top))]">
        <div className="flex items-center justify-between px-2 pb-5">
          <Brand light />
          <button onClick={onClose} aria-label="Close menu" className="rounded-lg p-1.5 text-white/70 hover:bg-white/10">
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto">
          {[...main, ...extra, ...admin].map((i) => (
            <NavLink
              key={i.to}
              to={i.to}
              end={i.to === '/'}
              onClick={onClose}
              className={({ isActive }) => cn('flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] font-medium', isActive ? 'bg-white/15 text-white' : 'text-white/70')}
            >
              <i.icon className="h-[18px] w-[18px]" />
              <span className="flex-1">{i.label}</span>
              {i.badge === 'notifications' && unreadCount > 0 && <span className="rounded-md bg-gold-500 px-1.5 text-[11px] font-bold text-white">{unreadCount}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-white/10 pt-3">
          <UserMenu variant="full" />
        </div>
      </div>
    </div>
  );
}

export function TopBar() {
  const { user } = useStore();
  const { myApplications } = useSelectors();
  const nav = useNavigate();
  const loc = useLocation();
  const [q, setQ] = useState('');
  const [drawer, setDrawer] = useState(false);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    setDrawer(false);
    setSearching(false);
  }, [loc.pathname]);

  if (!user) return null;
  const { main, admin } = navFor(user.role);
  const interviews = myApplications.filter((a) => a.status === 'interview_scheduled').length;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    nav(`/search?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <header className="sticky top-0 z-40 bg-navy-900 bg-topbar pt-[env(safe-area-inset-top,0px)] text-white">
      <div className="mx-auto flex h-16 max-w-[1320px] items-center gap-2 px-4 sm:px-6">
        <BarIconButton label="Open menu" onClick={() => setDrawer(true)} className="lg:hidden">
          <Menu className="h-5 w-5" />
        </BarIconButton>

        <Link to="/" className="flex shrink-0 items-center gap-2.5 pr-2" aria-label="MIU Clubs Hub home">
          <MiuLogo height={34} />
          <span className="hidden leading-none sm:block lg:hidden xl:block">
            <span className="block font-display text-[17px] font-bold tracking-tight">Clubs Hub</span>
            <span className="mt-0.5 block text-[11px] font-medium text-white/65">Student Activities</span>
          </span>
        </Link>

        <nav aria-label="Primary" className="ml-2 hidden min-w-0 flex-1 items-center overflow-x-auto scrollbar-none lg:flex">
          {main.map((i) => (
            <TopNavLink key={i.to} item={i} count={i.badge === 'applications' ? interviews : undefined} />
          ))}
          {admin.length > 0 && <span className="mx-2 h-6 w-px shrink-0 bg-white/20" aria-hidden />}
          {admin.map((i) => (
            <TopNavLink key={i.to} item={i} />
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1">
          <BarIconButton label="Search" onClick={() => setSearching(true)}>
            <Search className="h-5 w-5" />
          </BarIconButton>
          <NotificationDropdown />
          <div className="ml-1 hidden lg:block">
            <UserMenu variant="bar" />
          </div>
        </div>
      </div>

      {searching && (
        <form onSubmit={submit} role="search" className="absolute inset-x-0 top-0 z-10 flex h-16 animate-fade-in items-center gap-2 bg-white px-4 text-ink shadow-card sm:px-6">
          <div className="relative mx-auto flex w-full max-w-2xl items-center gap-2">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-ink-faint" />
            <input
              id="global-search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === 'Escape' && setSearching(false)}
              placeholder="Search clubs, posts, and events"
              autoFocus
              className="h-10 w-full flex-1 rounded-lg border border-line bg-surface pl-9 pr-3 text-sm placeholder:text-ink-faint focus:border-royal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-royal-500/30"
            />
            <button type="button" onClick={() => setSearching(false)} className="px-2 text-sm font-semibold text-ink-muted hover:text-ink">
              Cancel
            </button>
          </div>
        </form>
      )}
      <MobileDrawer open={drawer} onClose={() => setDrawer(false)} />
    </header>
  );
}
