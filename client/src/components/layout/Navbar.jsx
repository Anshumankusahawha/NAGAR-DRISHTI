import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, Bell, LogOut, User as UserIcon, PlusCircle } from 'lucide-react';
import Logo from '../common/Logo';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const { user, notifications, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const unreadCount = notifications.filter((n) => !n.read).length;

  const dashboardPath =
    user?.role === 'admin'
      ? '/admin'
      : user?.role === 'officer'
      ? '/officer'
      : '/dashboard';

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition ${
      isActive ? 'text-civic-600' : 'text-slate-600 hover:text-navy-900'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="shrink-0">
          <Logo />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-6 md:flex">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <a href="/#how-it-works" className="text-sm font-medium text-slate-600 hover:text-navy-900">
            How It Works
          </a>
          <a href="/#civic-issues" className="text-sm font-medium text-slate-600 hover:text-navy-900">
            Civic Issues
          </a>
          <NavLink to="/map" className={navLinkClass}>
            City Map
          </NavLink>
          {user && (
            <NavLink to={dashboardPath} className={navLinkClass}>
              Dashboard
            </NavLink>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              {user.role === 'citizen' && (
                <Link
                  to="/report"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-civic-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-civic-700"
                >
                  <PlusCircle className="h-4 w-4" />
                  Report Issue
                </Link>
              )}
              <Link
                to={dashboardPath}
                className="relative rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                title="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </Link>
              <Link
                to="/profile"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-medium text-navy-900 hover:bg-slate-100"
              >
                <UserIcon className="h-4 w-4 text-civic-600" />
                <span className="max-w-[130px] truncate">{user.name.split(' ')[0]}</span>
                <span className="rounded bg-navy-900 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-white">
                  {user.role}
                </span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-rose-50 hover:text-rose-600"
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-navy-800"
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="rounded-lg border border-slate-200 p-2 text-slate-700 md:hidden"
          aria-label="Toggle navigation menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <Link to="/" onClick={() => setOpen(false)} className="text-sm font-medium text-slate-700">
              Home
            </Link>
            <Link to="/map" onClick={() => setOpen(false)} className="text-sm font-medium text-slate-700">
              City Map
            </Link>
            {user ? (
              <>
                <Link to={dashboardPath} onClick={() => setOpen(false)} className="text-sm font-medium text-slate-700">
                  Dashboard ({user.role})
                </Link>
                {user.role === 'citizen' && (
                  <Link to="/report" onClick={() => setOpen(false)} className="text-sm font-semibold text-civic-600">
                    Report Civic Issue
                  </Link>
                )}
                <Link to="/profile" onClick={() => setOpen(false)} className="text-sm font-medium text-slate-700">
                  Profile
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    handleLogout();
                  }}
                  className="text-left text-sm font-medium text-rose-600"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="flex gap-2 pt-2">
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="flex-1 rounded-lg border border-slate-300 py-2 text-center text-sm font-medium text-slate-700"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setOpen(false)}
                  className="flex-1 rounded-lg bg-navy-900 py-2 text-center text-sm font-semibold text-white"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
