import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Search, Users } from 'lucide-react';
import { useSelectors } from '../../hooks/useSelectors';
import { ClubLogo, RecruitmentBadge, VerifiedBadge } from '../ui/Display';
import { CampusScene } from './CampusScene';
import { cn, compactNumber } from '../../lib/utils';
import type { Club } from '../../types';

import campusPhoto from '../../assets/campus.jpg';

/** Hero background: the real MIU campus photo, with the illustrated scene underneath as a fallback. */
const CAMPUS_PHOTO = campusPhoto;

function HeroBackdrop() {
  const [ok, setOk] = useState(false);
  return (
    <div className="absolute inset-0 -z-10">
      <CampusScene className="absolute inset-0 h-full w-full" />
      <img src={CAMPUS_PHOTO} alt="" onLoad={() => setOk(true)} onError={() => setOk(false)} className={cn('absolute inset-0 h-full w-full object-cover object-[50%_45%] transition-opacity duration-700', ok ? 'opacity-100' : 'opacity-0')} />
      {/* deep-teal wash so white text always reads, strongest at the top */}
      <div className="absolute inset-0 bg-gradient-to-b from-navy-950/60 via-navy-900/25 to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_45%_at_50%_50%,rgba(10,26,51,.55),transparent_75%)]" />
    </div>
  );
}

/** A club card in the moving loop. */
function ClubTile({ club }: { club: Club }) {
  return (
    <Link
      to={`/clubs/${club.id}`}
      className="group flex w-[240px] shrink-0 flex-col rounded-2xl border border-line bg-white p-4 shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-royal-200 hover:shadow-lift sm:w-[260px]"
    >
      <div className="flex items-center gap-3">
        <ClubLogo club={club} size={52} className="ring-0 transition-transform duration-300 group-hover:scale-110" />
        <div className="min-w-0">
          <p className="flex items-center gap-1 font-display text-[15px] font-semibold text-navy-900">
            <span className="truncate">{club.name.replace(/^MIU /, '')}</span>
            {club.verified && <VerifiedBadge className="h-3.5 w-3.5" />}
          </p>
          <p className="truncate text-[12px] text-ink-faint">{club.category}</p>
        </div>
      </div>
      <p className="mt-3 line-clamp-2 min-h-[2.6em] text-[13px] leading-snug text-ink-muted">{club.tagline}</p>
      <div className="mt-3 flex items-center justify-between">
        <span className="inline-flex items-center gap-1 text-[12px] text-ink-faint">
          <Users className="h-3.5 w-3.5" /> {compactNumber(club.memberCount)} members
        </span>
        {club.recruitment.status === 'open' ? <RecruitmentBadge status="open" /> : <ArrowRight className="h-4 w-4 text-royal-600 transition-transform group-hover:translate-x-1" />}
      </div>
    </Link>
  );
}

/** One continuous loop of club cards. The list is drawn twice and slid by half, so it never ends. Pauses on hover. */
function ClubLoop({ clubs }: { clubs: Club[] }) {
  return (
    <div className="group/marquee relative overflow-hidden motion-reduce:overflow-x-auto [mask-image:linear-gradient(90deg,transparent,#000_5%,#000_95%,transparent)]">
      <div className="flex w-max gap-4 py-3 group-hover/marquee:[animation-play-state:paused] motion-safe:animate-marquee" style={{ animationDuration: `${clubs.length * 5}s` }}>
        {[...clubs, ...clubs].map((c, i) => (
          <div key={`${c.id}-${i}`} aria-hidden={i >= clubs.length || undefined} className="flex">
            <ClubTile club={c} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function HomeHero() {
  const { approvedClubs } = useSelectors();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => boxRef.current && !boxRef.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const matches = useMemo(() => {
    const n = q.trim().toLowerCase();
    if (!n) return [];
    return approvedClubs.filter((c) => [c.name, c.shortName, c.category, c.tagline].some((t) => t.toLowerCase().includes(n))).slice(0, 6);
  }, [q, approvedClubs]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (open && matches[active]) return nav(`/clubs/${matches[active].id}`);
    if (q.trim()) nav(`/search?q=${encodeURIComponent(q.trim())}`);
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!matches.length) return;
    if (e.key === 'ArrowDown') (e.preventDefault(), setActive((a) => (a + 1) % matches.length));
    if (e.key === 'ArrowUp') (e.preventDefault(), setActive((a) => (a - 1 + matches.length) % matches.length));
    if (e.key === 'Escape') setOpen(false);
  };

  return (
    <section aria-label="Find your community" className="relative -mt-6 mb-10 mx-[calc(50%-50vw)]">
      {/* full-width photo band */}
      <div className="relative isolate flex min-h-[540px] items-center overflow-hidden pb-24 pt-16 sm:min-h-[600px] sm:pb-28">
        <HeroBackdrop />
        <div className="mx-auto w-full max-w-4xl px-5 text-center text-white">
          <p className="text-[12px] font-semibold uppercase tracking-[0.35em] text-white/90 motion-safe:animate-rise sm:text-[13px]">Student Activities &amp; Clubs</p>
          <h1 className="mt-4 font-display text-[38px] font-bold leading-[1.05] tracking-tight drop-shadow-[0_2px_12px_rgba(10,26,51,0.5)] motion-safe:animate-rise sm:text-[60px] lg:text-[68px]" style={{ animationDelay: '80ms' }}>
            Find your community at
            <span className="relative mx-auto mt-1 block w-fit">
              <span className="font-script text-[64px] font-normal leading-none text-gold-500 sm:text-[96px] lg:text-[110px]" style={{ textShadow: '0 0 2px #fff, 0 0 18px rgba(255,255,255,.55)' }}>
                MIU
              </span>
              {/* brush swoosh under MIU */}
              <svg viewBox="0 0 220 24" className="absolute -bottom-2 left-1/2 h-4 w-[115%] -translate-x-1/2 sm:-bottom-3 sm:h-6" aria-hidden>
                <path d="M4 18 C 60 6, 150 4, 216 10" fill="none" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" className="motion-safe:animate-draw" style={{ strokeDasharray: 240 }} />
              </svg>
            </span>
          </h1>
          <p className="mx-auto mt-8 max-w-xl text-[16px] leading-relaxed text-white/90 drop-shadow motion-safe:animate-rise sm:text-[18px]" style={{ animationDelay: '160ms' }}>
            Explore student clubs, organizations, and communities on campus, built by students, for students.
          </p>

          <div ref={boxRef} className="relative mx-auto mt-8 max-w-2xl text-left motion-safe:animate-rise" style={{ animationDelay: '240ms' }}>
            <form onSubmit={submit} role="search">
              <label htmlFor="hero-search" className="sr-only">
                Which club are you interested in?
              </label>
              <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-royal-600" />
              <input
                id="hero-search"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setOpen(true);
                  setActive(0);
                }}
                onFocus={() => setOpen(true)}
                onKeyDown={onKey}
                autoComplete="off"
                placeholder="Which club are you interested in?"
                role="combobox"
                aria-expanded={open && matches.length > 0}
                aria-controls="hero-search-list"
                className="h-14 w-full rounded-full border border-transparent bg-white pl-14 pr-5 text-[16px] text-ink shadow-[0_10px_30px_rgba(10,26,51,0.25)] placeholder:text-ink-faint focus:outline-none focus:ring-4 focus:ring-gold-100/60 sm:h-16"
              />
            </form>
            {open && q.trim() && (
              <ul id="hero-search-list" role="listbox" className="absolute inset-x-0 top-full z-30 mt-2 animate-fade-in overflow-hidden rounded-2xl border border-line bg-white py-1.5 text-ink shadow-lift">
                {matches.length === 0 ? (
                  <li className="px-4 py-3 text-sm text-ink-muted">No clubs match “{q.trim()}”. Press Enter to search posts and events.</li>
                ) : (
                  matches.map((c, i) => (
                    <li key={c.id} role="option" aria-selected={i === active}>
                      <Link to={`/clubs/${c.id}`} onMouseEnter={() => setActive(i)} className={cn('flex items-center gap-3 px-4 py-2.5', i === active && 'bg-royal-50')}>
                        <ClubLogo club={c} size={34} className="ring-0" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-ink">{c.name}</span>
                          <span className="block truncate text-[12px] text-ink-faint">{c.category}</span>
                        </span>
                        {c.recruitment.status === 'open' && <RecruitmentBadge status="open" />}
                      </Link>
                    </li>
                  ))
                )}
              </ul>
            )}
          </div>
        </div>

        {/* wave edge into the page */}
        <svg className="absolute inset-x-0 bottom-[-1px] h-16 w-full sm:h-24" viewBox="0 0 1440 100" preserveAspectRatio="none" aria-hidden>
          <path d="M0 60 C 240 10, 480 10, 720 45 C 960 80, 1200 85, 1440 35 L1440 100 L0 100 Z" fill="#FFFFFF" />
          <path d="M0 60 C 240 10, 480 10, 720 45 C 960 80, 1200 85, 1440 35" fill="none" stroke="#B51224" strokeOpacity=".6" strokeWidth="2" />
        </svg>
      </div>

      {/* Don't know which club? */}
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="flex items-center gap-3 font-display text-[24px] font-bold text-navy-900 sm:text-[28px]">
              <span className="h-[3px] w-8 rounded-full bg-royal-600" aria-hidden />
              Don’t know which club?
            </h2>
            <p className="mt-1 text-[15px] text-ink-muted">Take a short quiz and we’ll match you with a club, or browse them all below.</p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/quiz" className="inline-flex items-center gap-2 rounded-full bg-gold-500 px-4 py-2 text-[14px] font-semibold text-white transition-colors hover:bg-gold-700">
              Take the club quiz
            </Link>
            <Link to="/explore" className="group inline-flex items-center gap-2 text-[14px] font-semibold text-royal-700 hover:text-navy-900">
              View all clubs <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
        <div className="mt-3">
          <ClubLoop clubs={approvedClubs} />
        </div>
      </div>
    </section>
  );
}
