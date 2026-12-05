import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  MapPin,
  ShieldCheck,
  Briefcase,
  UserCircle,
  Home,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Sidebar() {
  const { user } = useAuth();

  const items = [
    { to: '/', label: 'Public Portal', icon: Home, roles: ['citizen', 'officer', 'admin'] },
    { to: '/dashboard', label: 'My Dashboard', icon: LayoutDashboard, roles: ['citizen'] },
    { to: '/report', label: 'Report Issue', icon: PlusCircle, roles: ['citizen', 'admin'] },
    { to: '/officer', label: 'Officer Desk', icon: Briefcase, roles: ['officer', 'admin'] },
    { to: '/admin', label: 'Admin Command', icon: ShieldCheck, roles: ['admin'] },
    { to: '/map', label: 'Varanasi City Map', icon: MapPin, roles: ['citizen', 'officer', 'admin'] },
    { to: '/profile', label: 'My Profile', icon: UserCircle, roles: ['citizen', 'officer', 'admin'] },
  ].filter((item) => !user || item.roles.includes(user.role));

  return (
    <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-navy-900 text-slate-200 lg:block">
      <div className="p-5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Civic Workspace
        </p>
        <nav className="mt-4 space-y-1">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-civic-600 text-white shadow-sm'
                      : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {user && (
          <div className="mt-8 rounded-xl border border-navy-700 bg-navy-800/70 p-4 text-xs">
            <p className="font-semibold text-white">{user.name}</p>
            <p className="mt-0.5 text-slate-400">{user.email}</p>
            <span className="mt-2 inline-block rounded bg-civic-500/20 px-2 py-0.5 font-semibold uppercase text-sky-300">
              {user.role}
            </span>
          </div>
        )}
      </div>
    </aside>
  );
}
