import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ChartNoAxesCombined,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  ScanLine,
  Ticket,
  UserRound,
  Users,
  Utensils,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout, isAdmin } = useAuth();
  const [open, setOpen] = useState(false);
  const nav = useNavigate();

  const student = [
    ['Overview', '/app', LayoutDashboard],
    ['Generate coupon', '/app/generate', PlusCircle],
    ['My coupons', '/app/coupons', Ticket],
    ['Meal history', '/app/history', History],
    ['My profile', '/app/profile', UserRound],
  ];

  const admin = [
    ['Overview', '/app', LayoutDashboard],
    ['Students', '/app/students', Users],
    ['Verify coupon', '/app/verify', ScanLine],
    ['Meal records', '/app/records', History],
    ['Reports', '/app/reports', ChartNoAxesCombined],
  ];

  return (
    <div className="app-shell">
      <aside className={open ? 'sidebar show' : 'sidebar'}>
        <div className="brand">
          <span className="brand-icon">
            <Utensils size={20} />
          </span>
          <span>
            mealpass<span className="brand-dot">.</span>
          </span>
          <button
            type="button"
            className="mobile-close"
            aria-label="Close navigation menu"
            onClick={() => setOpen(false)}
          >
            <X />
          </button>
        </div>

        <div className="side-label">WORKSPACE</div>
        <nav>
          {(isAdmin ? admin : student).map(([label, path, Icon]) => (
            <NavLink
              end={path === '/app'}
              onClick={() => setOpen(false)}
              className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}
              to={path}
              key={path}
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-bubble">?</div>
            <b>Need a hand?</b>
            <p>We&apos;re here to help with your MealPass.</p>
            <a href="mailto:support@mealpass.local">Contact support ↗</a>
          </div>
          <button
            type="button"
            className="nav-item logout"
            onClick={() => {
              logout();
              nav('/');
            }}
          >
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button
            type="button"
            className="menu-button"
            aria-label="Open navigation menu"
            onClick={() => setOpen(!open)}
          >
            <Menu />
          </button>
          <div className="crumb">
            Campus dining <span>/</span> {isAdmin ? 'Admin workspace' : 'Student workspace'}
          </div>
          <div className="top-user">
            <div className="avatar">{(user?.name || 'U').slice(0, 1).toUpperCase()}</div>
            <div>
              <b>{user?.name || 'User'}</b>
              <small>{isAdmin ? 'Administrator' : 'Student'}</small>
            </div>
          </div>
        </header>
        <section className="page-wrap">
          <Outlet />
        </section>
      </main>
    </div>
  );
}
