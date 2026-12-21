'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

type Role = 'owner' | 'tenant';

type NavItem = { href: string; label: string; icon: (props: IconProps) => React.JSX.Element; exact?: boolean };

const ADMIN_NAV: NavItem[] = [
  { href: '/dashboard', label: 'Overview', icon: OverviewIcon, exact: true },
  { href: '/dashboard/tenants', label: 'Tenants & Branches', icon: TenantIcon },
  { href: '/dashboard/users', label: 'Users', icon: UsersIcon },
  { href: '/dashboard/cards', label: 'Stamp Cards', icon: CardIcon },
  { href: '/dashboard/gifts', label: 'Gifts', icon: GiftIcon },
  { href: '/dashboard/redemptions', label: 'Redemptions', icon: RedeemIcon },
  { href: '/dashboard/reports', label: 'Reports', icon: OverviewIcon },
  { href: '/dashboard/news-feed', label: 'News Feed', icon: NewsIcon },
  { href: '/dashboard/notifications', label: 'Notifications', icon: BellIcon },
];

const ADMIN_MASTER_NAV: NavItem[] = [
  { href: '/dashboard/audit', label: 'Audit trail', icon: OverviewIcon },
  { href: '/dashboard/settings/business-categories', label: 'Business Categories', icon: CategoryIcon },
  { href: '/dashboard/settings/card-templates', label: 'Card Templates', icon: TemplateIcon },
];

// Tenant-role staff get a deliberately smaller set: report-style views scoped
// to their own shop, no cross-tenant visibility, no master data, no mutation
// tools like News Feed / Notifications composers.
const TENANT_NAV: NavItem[] = [
  { href: '/dashboard', label: 'Overview', icon: OverviewIcon, exact: true },
  { href: '/dashboard/my-shop', label: 'My Shop', icon: TenantIcon },
  { href: '/dashboard/users', label: 'Customers', icon: UsersIcon },
  { href: '/dashboard/cards', label: 'Stamp Cards', icon: CardIcon },
  { href: '/dashboard/gifts', label: 'Gifts', icon: GiftIcon },
  { href: '/dashboard/redemptions', label: 'Redemptions', icon: RedeemIcon },
  { href: '/dashboard/reports', label: 'Reports', icon: OverviewIcon },
];

export default function Sidebar({ role }: { role: Role }) {
  const pathname = usePathname();
  const nav = role === 'owner' ? ADMIN_NAV : TENANT_NAV;
  const masterNav = role === 'owner' ? ADMIN_MASTER_NAV : [];

  return (
    <aside className="flex flex-col w-48 lg:w-64 shrink-0 bg-ink-950 text-ink-200 min-h-screen">
      <div className="px-6 py-6 flex items-center gap-2 text-stamp-400">
        <svg width="24" height="24" viewBox="0 0 28 28" fill="none">
          <circle cx="14" cy="14" r="12" stroke="currentColor" strokeWidth="2" strokeDasharray="3 3" />
          <circle cx="14" cy="14" r="4.5" fill="currentColor" />
        </svg>
        <span className="font-mono text-xs tracking-[0.25em] uppercase text-white">
          dcolar
        </span>
      </div>

      <div className="px-6 pb-3">
        <span className={`badge ${role === 'owner' ? 'bg-stamp-500/20 text-stamp-300' : 'bg-white/10 text-ink-200'}`}>
          {role === 'owner' ? 'Admin' : 'Tenant staff'}
        </span>
      </div>

      <nav className="flex-1 px-3 py-2 space-y-0.5">
        {nav.map((item) => {
          const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                active ? 'bg-white/10 text-white' : 'text-ink-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon active={active} />
              {item.label}
            </Link>
          );
        })}

        {masterNav.length > 0 && (
          <>
            <div className="pt-4 pb-1 px-3 text-[10px] uppercase tracking-wider text-ink-500 font-mono">
              Master data
            </div>
            {masterNav.map((item) => {
              const active = pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                    active ? 'bg-white/10 text-white' : 'text-ink-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon active={active} />
                  {item.label}
                </Link>
              );
            })}
          </>
        )}
      </nav>

      <div className="px-6 py-5 text-xs text-ink-500 font-mono border-t border-white/5">
        dcolar merchant console
      </div>
    </aside>
  );
}

type IconProps = { active?: boolean };
const strokeProps = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

function OverviewIcon({ }: IconProps) {
  return <svg width="18" height="18" viewBox="0 0 24 24" {...strokeProps}><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>;
}
function TenantIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" {...strokeProps}><path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 21v-6h6v6"/></svg>;
}
function UsersIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" {...strokeProps}><circle cx="9" cy="8" r="3.2"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><circle cx="17.5" cy="8.5" r="2.5"/><path d="M15 14.2c2.9.4 4.9 2.5 4.9 5.8"/></svg>;
}
function CardIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" {...strokeProps}><rect x="2.5" y="5.5" width="19" height="13" rx="2"/><path d="M2.5 10h19"/><circle cx="7" cy="14.5" r="1"/><circle cx="11" cy="14.5" r="1"/></svg>;
}
function GiftIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" {...strokeProps}><rect x="3" y="9" width="18" height="12" rx="1.5"/><path d="M3 13h18"/><path d="M12 9v12"/><path d="M12 9C9 9 8 7.5 8 6a2.5 2.5 0 0 1 4-2c1 1 1 3 0 5Z"/><path d="M12 9c3 0 4-1.5 4-3a2.5 2.5 0 0 0-4-2c-1 1-1 3 0 5Z"/></svg>;
}
function RedeemIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" {...strokeProps}><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7"/><path d="M2 7h20v5H2z"/><path d="M12 22V7"/></svg>;
}
function NewsIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" {...strokeProps}><rect x="3" y="4" width="14" height="17" rx="1.5"/><path d="M17 8h4v11a2 2 0 0 1-2 2h-2"/><path d="M6.5 8h8M6.5 11.5h8M6.5 15h5"/></svg>;
}
function BellIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" {...strokeProps}><path d="M18 8a6 6 0 0 0-12 0c0 5-2 6-2 6h16s-2-1-2-6"/><path d="M9.5 18a2.5 2.5 0 0 0 5 0"/></svg>;
}
function CategoryIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" {...strokeProps}><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/></svg>;
}
function TemplateIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" {...strokeProps}><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/><circle cx="7.5" cy="14" r="1.2"/><circle cx="12" cy="14" r="1.2"/><circle cx="16.5" cy="14" r="1.2"/></svg>;
}
