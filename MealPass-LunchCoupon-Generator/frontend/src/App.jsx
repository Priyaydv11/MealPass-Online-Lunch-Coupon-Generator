import { useEffect, useState } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChefHat,
  Clock3,
  Download,
  Leaf,
  Plus,
  ScanLine,
  Search,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
  Utensils,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import Layout from './components/Layout';
import { AuthProvider, useAuth } from './context/AuthContext';
import api from './services/api';

function extractErrorMessage(err, fallback) {
  if (!err?.response) {
    return 'Cannot connect to the backend server. Please make sure Django is running on http://127.0.0.1:8000.';
  }
  const data = err.response.data;
  if (typeof data === 'object' && data !== null) {
    if (typeof data.detail === 'string' && data.detail) return data.detail;
    const flat = Object.values(data).flat().filter((v) => typeof v === 'string');
    if (flat.length) return flat.join(' ');
  }
  return fallback;
}

function Home() {
  return (
    <div className="landing">
      <nav className="landing-nav">
        <Link to="/" className="brand dark">
          <span className="brand-icon">
            <Utensils size={20} />
          </span>
          mealpass<span className="brand-dot">.</span>
        </Link>
        <div>
          <Link className="nav-text" to="/login">
            Log in
          </Link>
          <Link className="btn btn-primary" to="/register">
            Get started <ArrowRight size={16} />
          </Link>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">
            <Sparkles size={14} /> THE SMARTER WAY TO DINE ON CAMPUS
          </div>
          <h1>
            Your campus meal.
            <br />
            <em>One simple pass.</em>
          </h1>
          <p>
            Skip the queues, leave paper coupons behind. Generate a secure digital meal pass and enjoy
            a smoother campus dining experience.
          </p>
          <div className="hero-actions">
            <Link className="btn btn-primary btn-lg" to="/register">
              Create your MealPass <ArrowRight size={17} />
            </Link>
            <Link className="btn btn-light btn-lg" to="/login">
              Sign in
            </Link>
          </div>
          <div className="hero-proof">
            <span>
              <CheckCircle2 size={15} /> Instant digital coupons
            </span>
            <span>
              <ShieldCheck size={15} /> Secure QR verification
            </span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="blob" />
          <div className="food-card">
            <div className="food-art">
              <span>🥗</span>
              <span>🥑</span>
              <span>🍅</span>
              <span>🥙</span>
            </div>
            <div className="food-caption">
              <div>
                <small>TODAY&apos;S CAMPUS MEAL</small>
                <h3>Fresh. Balanced. Ready.</h3>
              </div>
              <span className="fresh-tag">FRESH DAILY</span>
            </div>
            <div className="mini-pass">
              <div className="mini-pass-top">
                <span>
                  <Utensils size={15} /> MEALPASS
                </span>
                <span className="valid">● ACTIVE</span>
              </div>
              <div className="mini-pass-code">
                <div>
                  <small>YOUR DIGITAL PASS</small>
                  <b>MP-2048-81</b>
                </div>
                <div className="fake-qr">▦</div>
              </div>
            </div>
          </div>

          <div className="floating-note note-one">
            <span className="note-icon green">
              <CheckCircle2 size={18} />
            </span>
            <div>
              <b>Pass generated!</b>
              <small>Ready to scan at the counter</small>
            </div>
          </div>
          <div className="floating-note note-two">
            <span className="note-icon orange">
              <Clock3 size={18} />
            </span>
            <div>
              <b>Fast &amp; contactless</b>
              <small>Less waiting, more enjoying</small>
            </div>
          </div>
        </div>
      </section>

      <section className="feature-strip">
        <div>
          <Ticket />
          <b>Digital coupons</b>
          <small>Paperless and convenient</small>
        </div>
        <div>
          <ShieldCheck />
          <b>QR-secured</b>
          <small>Quick, reliable verification</small>
        </div>
        <div>
          <Clock3 />
          <b>Session validity</b>
          <small>Time-bound meal passes</small>
        </div>
        <div>
          <Leaf />
          <b>Less waste</b>
          <small>A smarter campus routine</small>
        </div>
      </section>

      <footer>© {new Date().getFullYear()} MealPass. Made for better campus days.</footer>
    </div>
  );
}

function AuthPage({ mode }) {
  const { login, register } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    roll_number: '',
    department: '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        await register(form);
      }
      nav('/app');
    } catch (err) {
      setError(extractErrorMessage(err, 'Something went wrong. Please try again.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-screen">
      <Link to="/" className="brand dark">
        <span className="brand-icon">
          <Utensils size={20} />
        </span>
        mealpass<span className="brand-dot">.</span>
      </Link>

      <div className="auth-card">
        <div className="auth-icon">
          <Utensils />
        </div>
        <div className="eyebrow centered">WELCOME {mode === 'login' ? 'BACK' : 'ABOARD'}</div>
        <h2>{mode === 'login' ? 'Sign in to MealPass' : 'Create your account'}</h2>
        <p className="muted">
          {mode === 'login'
            ? 'Your next campus meal is just a pass away.'
            : 'Join your campus dining community.'}
        </p>

        <form onSubmit={submit}>
          {mode === 'register' && (
            <>
              <label>
                Full name
                <input
                  name="name"
                  value={form.name}
                  onChange={change}
                  placeholder="e.g. Aanya Sharma"
                  autoComplete="name"
                  required
                />
              </label>
              <div className="form-row">
                <label>
                  Roll number
                  <input
                    name="roll_number"
                    value={form.roll_number}
                    onChange={change}
                    placeholder="CS2024001"
                    required
                  />
                </label>
                <label>
                  Department
                  <input
                    name="department"
                    value={form.department}
                    onChange={change}
                    placeholder="Computer Science"
                    required
                  />
                </label>
              </div>
            </>
          )}
          <label>
            Email address
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={change}
              placeholder="you@college.edu"
              autoComplete="email"
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={change}
              placeholder={mode === 'register' ? 'At least 8 characters' : 'Enter your password'}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              minLength={mode === 'register' ? 8 : undefined}
              required
            />
          </label>

          {error && <div className="error-box">{error}</div>}

          <button disabled={busy} className="btn btn-primary full">
            {busy ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create account'}{' '}
            <ArrowRight size={17} />
          </button>
        </form>

        <div className="auth-switch">
          {mode === 'login' ? (
            <>
              New to MealPass? <Link to="/register">Create an account</Link>
            </>
          ) : (
            <>
              Already have an account? <Link to="/login">Sign in</Link>
            </>
          )}
        </div>
      </div>

      <small className="auth-foot">Secure campus dining, made simple.</small>
    </div>
  );
}

function PublicOnly({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Navigate to="/app" replace /> : children;
}

function Protected({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function RoleGate({ role, children }) {
  const { isAdmin } = useAuth();
  return (role === 'admin') === isAdmin ? children : <Navigate to="/app" replace />;
}

function PageTitle({ eyebrow, title, sub, action }) {
  return (
    <div className="page-title">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{sub}</p>
      </div>
      {action}
    </div>
  );
}

function HistoryIcon() {
  return <CalendarDays size={17} />;
}

function CouponRow({ coupon: c }) {
  return (
    <div className="coupon-row">
      <div className="coupon-symbol">
        <Ticket size={18} />
      </div>
      <div className="coupon-info">
        <b>{c.code}</b>
        <small>
          {c.student_name ? `${c.student_name} · ` : ''}
          {new Date(c.created_at).toLocaleString()}
        </small>
      </div>
      <span className={`status ${c.status}`}>{c.status}</span>
    </div>
  );
}

function Dashboard() {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    if (isAdmin) {
      Promise.all([api.get('/admin/dashboard/'), api.get('/admin/records/')])
        .then(([dashRes, recRes]) => {
          if (!active) return;
          setStats(dashRes.data);
          setCoupons(recRes.data.results || recRes.data);
        })
        .catch((err) => {
          if (!active) return;
          setError(extractErrorMessage(err, 'Unable to load dashboard data right now.'));
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    } else {
      api
        .get('/coupons/')
        .then((r) => {
          if (!active) return;
          setCoupons(r.data.results || r.data);
        })
        .catch((err) => {
          if (!active) return;
          setError(extractErrorMessage(err, 'Unable to load your coupons right now.'));
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }

    return () => {
      active = false;
    };
  }, [isAdmin]);

  const greeting =
    new Date().getHours() < 12
      ? 'morning'
      : new Date().getHours() < 17
        ? 'afternoon'
        : 'evening';

  const statCards = isAdmin
    ? [
        ['Total students', stats?.total_students ?? '—', Users],
        ['Coupons today', stats?.coupons_today ?? '—', Ticket],
        ['Redeemed today', stats?.redeemed_today ?? '—', CheckCircle2],
        ['Active passes', stats?.active_coupons ?? '—', Activity],
      ]
    : [
        ['Coupons generated', loading ? '—' : coupons.length, Ticket],
        ['Active passes', loading ? '—' : coupons.filter((c) => c.status === 'active').length, CheckCircle2],
        ['Meals redeemed', loading ? '—' : coupons.filter((c) => c.status === 'redeemed').length, ChefHat],
        ['Pass validity', '4 hours', Clock3],
      ];

  return (
    <>
      <PageTitle
        eyebrow="YOUR MEALPASS"
        title={`Good ${greeting}, ${(user?.name || 'there').split(' ')[0]}!`}
        sub={
          isAdmin
            ? 'Here is what is happening across your dining programme.'
            : 'A fresh day, a simpler way to enjoy your meal.'
        }
        action={
          !isAdmin && (
            <Link className="btn btn-primary" to="/app/generate">
              <Plus size={17} /> Generate pass
            </Link>
          )
        }
      />

      {error && <div className="error-box">{error}</div>}

      <div className="welcome-banner">
        <div>
          <div className="banner-label">
            {isAdmin ? 'ADMIN CONTROL CENTER' : 'YOUR DAILY DINING COMPANION'}
          </div>
          <h2>{isAdmin ? 'Everything dining, in one place.' : 'Your next meal is on us.'}</h2>
          <p>
            {isAdmin
              ? 'Manage student access, verify coupons and keep dining operations moving.'
              : 'Generate your digital meal coupon in seconds and scan it at the dining counter.'}
          </p>
          {!isAdmin && (
            <Link to="/app/generate" className="banner-link">
              Get your meal pass <ArrowRight size={16} />
            </Link>
          )}
        </div>
        <div className="banner-graphic">
          <div className="plate">🥙</div>
          <span className="sparkle s1">✳</span>
          <span className="sparkle s2">✦</span>
        </div>
      </div>

      <div className="stats-grid">
        {statCards.map(([label, value, Icon]) => (
          <div className="stat-card" key={label}>
            <div className="stat-icon">
              <Icon size={19} />
            </div>
            <div>
              <small>{label}</small>
              <b>{value}</b>
              <span>{isAdmin ? 'Live programme data' : 'Your account activity'}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="content-grid">
        <div className="panel">
          <div className="panel-head">
            <div>
              <h3>{isAdmin ? 'Recent coupon activity' : 'Recent coupons'}</h3>
              <p>
                {isAdmin
                  ? 'Latest activity from campus dining'
                  : 'Your latest generated meal passes'}
              </p>
            </div>
            <Link to={isAdmin ? '/app/records' : '/app/coupons'}>
              View all <ArrowRight size={14} />
            </Link>
          </div>
          {loading ? (
            <p className="muted pad">Loading activity...</p>
          ) : coupons.length ? (
            coupons.slice(0, 5).map((c) => <CouponRow key={c.id} coupon={c} />)
          ) : (
            <div className="empty-state">
              <div className="empty-icon">
                <Ticket />
              </div>
              <b>No coupons yet</b>
              <p>Your generated meal passes will appear here.</p>
              {!isAdmin && (
                <Link to="/app/generate" className="btn btn-outline">
                  Generate your first pass
                </Link>
              )}
            </div>
          )}
        </div>

        <div className="panel quick-panel">
          <h3>Quick actions</h3>
          <p>Everything you need, one click away.</p>
          {(isAdmin
            ? [
                ['Manage students', '/app/students', Users],
                ['Verify a coupon', '/app/verify', ScanLine],
                ['View reports', '/app/reports', Activity],
              ]
            : [
                ['Generate a coupon', '/app/generate', Plus],
                ['View all coupons', '/app/coupons', Ticket],
                ['Meal history', '/app/history', HistoryIcon],
              ]
          ).map(([t, p, I]) => (
            <Link className="quick-action" to={p} key={p}>
              <span>
                <I size={17} />
              </span>
              {t}
              <ArrowRight size={15} />
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}

function Generate() {
  const [coupon, setCoupon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .get('/coupons/')
      .then((r) => {
        if (!active) return;
        const list = r.data.results || r.data;
        const current = list.find(
          (c) => c.status === 'active' && new Date(c.expires_at) > new Date()
        );
        if (current) setCoupon(current);
      })
      .catch((err) => {
        if (!active) return;
        setError(extractErrorMessage(err, 'Unable to load active pass status.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!coupon) return undefined;
    const msLeft = new Date(coupon.expires_at).getTime() - Date.now();
    if (msLeft <= 0) {
      setCoupon(null);
      return undefined;
    }
    const timer = setTimeout(() => setCoupon(null), msLeft);
    return () => clearTimeout(timer);
  }, [coupon]);

  async function generate() {
    setBusy(true);
    setError('');
    try {
      const { data } = await api.post('/coupons/generate/');
      setCoupon(data);
    } catch (e) {
      setError(extractErrorMessage(e, 'Unable to generate a pass right now.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageTitle
        eyebrow="FRESHLY GENERATED FOR YOU"
        title="Get your meal pass"
        sub="Generate a secure, time-limited QR coupon for your campus meal."
      />
      <div className="generate-layout">
        <div className="panel generate-panel">
          <div className="generate-illustration">🥗</div>
          <h2>Ready for something delicious?</h2>
          <p>
            Your MealPass is unique to you and valid for a limited session. Show the QR code at the
            dining counter to redeem your meal.
          </p>
          <div className="pass-facts">
            <div>
              <Clock3 />
              <span>
                <b>4-hour validity</b>
                <small>Pass expires automatically</small>
              </span>
            </div>
            <div>
              <ShieldCheck />
              <span>
                <b>One-time redemption</b>
                <small>Secure QR verification</small>
              </span>
            </div>
            <div>
              <Ticket />
              <span>
                <b>Unique pass ID</b>
                <small>Generated just for your account</small>
              </span>
            </div>
          </div>
          <button className="btn btn-primary full" onClick={generate} disabled={busy || loading}>
            {busy
              ? 'Generating your pass...'
              : coupon
                ? 'Refresh my pass'
                : 'Generate my meal pass'}{' '}
            <ArrowRight size={17} />
          </button>
          {error && <div className="error-box">{error}</div>}
        </div>

        {loading ? (
          <div className="panel pass-placeholder">
            <div className="placeholder-qr">▦</div>
            <h3>Checking your active pass...</h3>
            <p>Please wait a moment.</p>
          </div>
        ) : coupon ? (
          <div className="panel pass-result">
            <div className="pass-result-head">
              <span className="status active">● ACTIVE</span>
              <small>YOUR DIGITAL MEALPASS</small>
            </div>
            <div className="qr-wrap">
              <QRCodeSVG value={coupon.qr_token || coupon.code} size={190} level="H" marginSize={2} />
            </div>
            <h3>{coupon.code}</h3>
            <p>Present this QR code to the dining counter.</p>
            <div className="pass-meta">
              <span>Valid until</span>
              <b>
                {new Date(coupon.expires_at).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </b>
            </div>
            <div className="pass-meta">
              <span>Pass ID</span>
              <b>{coupon.code}</b>
            </div>
            <button type="button" className="btn btn-outline full" onClick={() => window.print()}>
              <Download size={16} /> Print / save pass
            </button>
          </div>
        ) : (
          <div className="panel pass-placeholder">
            <div className="placeholder-qr">▦</div>
            <h3>Your QR pass will appear here</h3>
            <p>Tap “Generate my meal pass” to create your secure coupon.</p>
          </div>
        )}
      </div>
    </>
  );
}

function CouponList({ history = false }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get('/coupons/')
      .then((r) => {
        if (!active) return;
        setItems(r.data.results || r.data);
      })
      .catch((err) => {
        if (!active) return;
        setError(extractErrorMessage(err, 'Unable to load coupons right now.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filtered = history
    ? items.filter((x) => x.status === 'redeemed' || x.status === 'expired')
    : items;

  return (
    <>
      <PageTitle
        eyebrow={history ? 'YOUR DINING JOURNEY' : 'ALL YOUR PASSES'}
        title={history ? 'Meal history' : 'My coupons'}
        sub={
          history
            ? 'A record of the meals you have enjoyed.'
            : 'Track your active, redeemed and expired meal passes.'
        }
        action={
          !history && (
            <Link to="/app/generate" className="btn btn-primary">
              <Plus size={17} /> New coupon
            </Link>
          )
        }
      />
      {error && <div className="error-box">{error}</div>}
      <div className="panel table-panel">
        {loading ? (
          <p className="muted pad">Loading coupons...</p>
        ) : filtered.length ? (
          <div className="coupon-list">
            {filtered.map((c) => (
              <CouponRow key={c.id} coupon={c} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">
              <Ticket />
            </div>
            <b>Nothing to show yet</b>
            <p>Your coupon activity will appear here once you generate a pass.</p>
            <Link to="/app/generate" className="btn btn-outline">
              Generate a coupon
            </Link>
          </div>
        )}
      </div>
    </>
  );
}

function Profile() {
  const { user } = useAuth();
  return (
    <>
      <PageTitle
        eyebrow="ACCOUNT DETAILS"
        title="My profile"
        sub="Your personal and campus information."
      />
      <div className="panel profile-panel">
        <div className="profile-avatar">{(user?.name || 'U').slice(0, 1).toUpperCase()}</div>
        <h2>{user?.name}</h2>
        <span className="status active">{user?.role}</span>
        <div className="profile-fields">
          {[
            ['Email address', user?.email],
            ['Roll number', user?.roll_number || '—'],
            ['Department', user?.department || '—'],
          ].map(([k, v]) => (
            <div key={k}>
              <small>{k}</small>
              <b>{v}</b>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/admin/students/')
      .then((r) => {
        if (!active) return;
        setStudents(r.data.results || r.data);
      })
      .catch((err) => {
        if (!active) return;
        setError(extractErrorMessage(err, 'Unable to load students right now.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filtered = students.filter((s) =>
    `${s.name || ''} ${s.email || ''} ${s.roll_number || ''} ${s.department || ''}`
      .toLowerCase()
      .includes(q.toLowerCase())
  );

  return (
    <>
      <PageTitle
        eyebrow="CAMPUS DIRECTORY"
        title="Manage students"
        sub="View registered students and their MealPass access."
      />
      {error && <div className="error-box">{error}</div>}
      <div className="panel table-panel">
        <div className="search-box">
          <Search size={17} />
          <input
            placeholder="Search by name, email, department or roll number"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        {loading ? (
          <p className="muted pad">Loading students...</p>
        ) : filtered.length ? (
          filtered.map((s) => (
            <div className="coupon-row" key={s.id}>
              <div className="avatar">{(s.name || s.email || 'S').slice(0, 1).toUpperCase()}</div>
              <div className="coupon-info">
                <b>{s.name}</b>
                <small>
                  {[s.roll_number, s.department, s.email].filter(Boolean).join(' · ')}
                </small>
              </div>
              <span className="status active">Active</span>
            </div>
          ))
        ) : (
          <div className="empty-state">
            <div className="empty-icon">
              <Users />
            </div>
            <b>{q ? 'No matching students' : 'No students registered yet'}</b>
            <p>
              {q
                ? 'Try searching with a different name, roll number or email.'
                : 'Registered student accounts will appear here.'}
            </p>
          </div>
        )}
      </div>
    </>
  );
}

function Verify() {
  const [code, setCode] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function verify(e) {
    e.preventDefault();
    const trimmed = code.trim();
    if (!trimmed) {
      setError('Please enter a coupon code or QR value.');
      return;
    }
    setBusy(true);
    setError('');
    setResult(null);
    try {
      const { data } = await api.post('/admin/coupons/verify/', { code: trimmed });
      setResult(data);
      setCode('');
    } catch (err) {
      setError(extractErrorMessage(err, 'Coupon could not be verified.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageTitle
        eyebrow="DINING COUNTER"
        title="Verify a meal pass"
        sub="Enter the coupon code from a student's digital pass to validate and redeem it."
      />
      <div className="panel verify-panel">
        <div className="verify-icon">
          <ScanLine />
        </div>
        <h2>Coupon verification</h2>
        <p>Scan the QR code with a QR scanner or enter the pass code below.</p>
        <form onSubmit={verify}>
          <label>
            Coupon code
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="MP-AB12CD34 or scanned QR value"
              required
            />
          </label>
          <button disabled={busy} className="btn btn-primary full">
            {busy ? 'Verifying...' : 'Verify & redeem'} <ArrowRight size={17} />
          </button>
        </form>
        {error && <div className="error-box">{error}</div>}
        {result && (
          <div className="success-box">
            <CheckCircle2 />
            <div>
              <b>Coupon redeemed successfully</b>
              <p>
                {result.student_name} · {result.code}
              </p>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function Records() {
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/admin/records/')
      .then((r) => {
        if (!active) return;
        setRows(r.data.results || r.data);
      })
      .catch((err) => {
        if (!active) return;
        setError(extractErrorMessage(err, 'Unable to load meal records right now.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filtered = rows.filter((r) =>
    `${r.code || ''} ${r.student_name || ''} ${r.status || ''}`
      .toLowerCase()
      .includes(q.toLowerCase())
  );

  return (
    <>
      <PageTitle
        eyebrow="DINING OPERATIONS"
        title="Meal records"
        sub="Recent coupons generated and redeemed across campus."
      />
      {error && <div className="error-box">{error}</div>}
      <div className="panel table-panel">
        <div className="search-box">
          <Search size={17} />
          <input
            placeholder="Filter by code, student name or status"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        {loading ? (
          <p className="muted pad">Loading records...</p>
        ) : filtered.length ? (
          filtered.map((r) => <CouponRow key={r.id} coupon={r} />)
        ) : (
          <div className="empty-state">
            <div className="empty-icon">
              <HistoryIcon />
            </div>
            <b>{q ? 'No matching records' : 'No meal records yet'}</b>
            <p>
              {q
                ? 'Try a different search term.'
                : 'Records will appear when students generate coupons.'}
            </p>
          </div>
        )}
      </div>
    </>
  );
}

function Reports() {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/admin/dashboard/')
      .then((r) => {
        if (!active) return;
        setData(r.data);
      })
      .catch((err) => {
        if (!active) return;
        setError(extractErrorMessage(err, 'Unable to load report metrics right now.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const cards = [
    ['Registered students', loading ? '—' : (data.total_students ?? '—'), Users],
    ['Coupons today', loading ? '—' : (data.coupons_today ?? '—'), Ticket],
    ['Redeemed today', loading ? '—' : (data.redeemed_today ?? '—'), CheckCircle2],
    [
      'Redemption rate',
      loading ? '—' : data.redemption_rate != null ? `${data.redemption_rate}%` : '—',
      Activity,
    ],
  ];

  return (
    <>
      <PageTitle
        eyebrow="PROGRAMME INSIGHTS"
        title="Reports & analytics"
        sub="A quick overview of campus dining activity."
      />
      {error && <div className="error-box">{error}</div>}
      <div className="stats-grid">
        {cards.map(([t, v, I]) => (
          <div className="stat-card" key={t}>
            <div className="stat-icon">
              <I size={19} />
            </div>
            <div>
              <small>{t}</small>
              <b>{v}</b>
              <span>Current programme totals</span>
            </div>
          </div>
        ))}
      </div>
      <div className="panel">
        <h3>Dining activity</h3>
        <p className="muted">
          Summary values are calculated from recorded coupon activity. Active passes currently valid:{' '}
          <b>{loading ? '—' : (data.active_coupons ?? 0)}</b>.
        </p>
      </div>
    </>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route
        path="/login"
        element={
          <PublicOnly>
            <AuthPage key="login" mode="login" />
          </PublicOnly>
        }
      />
      <Route
        path="/register"
        element={
          <PublicOnly>
            <AuthPage key="register" mode="register" />
          </PublicOnly>
        }
      />
      <Route
        path="/app"
        element={
          <Protected>
            <Layout />
          </Protected>
        }
      >
        <Route index element={<Dashboard />} />
        <Route
          path="generate"
          element={
            <RoleGate role="student">
              <Generate />
            </RoleGate>
          }
        />
        <Route
          path="coupons"
          element={
            <RoleGate role="student">
              <CouponList />
            </RoleGate>
          }
        />
        <Route
          path="history"
          element={
            <RoleGate role="student">
              <CouponList history />
            </RoleGate>
          }
        />
        <Route path="profile" element={<Profile />} />
        <Route
          path="students"
          element={
            <RoleGate role="admin">
              <AdminStudents />
            </RoleGate>
          }
        />
        <Route
          path="verify"
          element={
            <RoleGate role="admin">
              <Verify />
            </RoleGate>
          }
        />
        <Route
          path="records"
          element={
            <RoleGate role="admin">
              <Records />
            </RoleGate>
          }
        />
        <Route
          path="reports"
          element={
            <RoleGate role="admin">
              <Reports />
            </RoleGate>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
