import { Link, Outlet } from 'react-router-dom';
import { FiMapPin, FiShoppingBag, FiX } from 'react-icons/fi';
import { useApp } from '../context/AppContext.jsx';

function Header() {
  const { itemCount, token, username, logout, setAuthOpen } = useApp();

  return (
    <header className="sticky top-0 z-20 border-b border-stone-200/80 bg-[#fffaf4]/95 backdrop-blur">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link className="flex items-center gap-2.5 text-lg font-bold tracking-tight" to="/">
          <span className="grid h-9 w-9 place-items-center rounded-xl rounded-bl-sm bg-forest font-serif text-2xl text-white">
            f<span className="text-orange">.</span>
          </span>
          foodfleet
        </Link>
        <div className="flex items-center gap-3 sm:gap-6">
          <span className="hidden items-center gap-1.5 text-xs text-stone-500 md:flex">
            <FiMapPin className="text-orange" /> Delivering locally
          </span>
          {token ? (
            <button className="text-xs font-semibold text-forest hover:text-orange" onClick={logout}>
              Hi, {username} · Sign out
            </button>
          ) : (
            <button className="text-xs font-semibold text-forest hover:text-orange" onClick={() => setAuthOpen(true)}>
              Sign in
            </button>
          )}
          <Link className="flex items-center gap-2 rounded-lg bg-forest px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-green-900" to="/cart">
            <FiShoppingBag /> <span className="hidden sm:inline">Your bag</span>
            <span className="grid h-5 min-w-5 place-items-center rounded-full bg-orange px-1 text-[10px] text-stone-900">{itemCount}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="border-t border-stone-200 px-5 py-6 text-xs text-stone-500 sm:px-8">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
        <Link className="font-bold text-stone-800" to="/">foodfleet</Link>
        <span>Good food brings us together.</span>
        <span>© {new Date().getFullYear()} FoodFleet</span>
      </div>
    </footer>
  );
}

function Feedback() {
  const { notice, setNotice, error, setError } = useApp();
  if (!notice && !error) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex max-w-[calc(100vw-2.5rem)] flex-col gap-2">
      {notice && (
        <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-white px-4 py-3 text-sm text-forest shadow-lg" role="status">
          <span>{notice}</span>
          <button aria-label="Dismiss notification" onClick={() => setNotice('')}><FiX /></button>
        </div>
      )}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-white px-4 py-3 text-sm text-red-700 shadow-lg" role="alert">
          <span>{error}</span>
          <button aria-label="Dismiss error" onClick={() => setError('')}><FiX /></button>
        </div>
      )}
    </div>
  );
}

function AuthDialog() {
  const {
    authOpen, setAuthOpen, registerMode, setRegisterMode,
    submitAuth, busy, error, setError,
  } = useApp();

  if (!authOpen) return null;
  return (
    <div
      className="fixed inset-0 z-40 grid place-items-center bg-stone-950/60 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) setAuthOpen(false);
      }}
    >
      <section aria-labelledby="auth-title" aria-modal="true" className="relative w-full max-w-md rounded-2xl bg-paper p-7 shadow-2xl sm:p-9" role="dialog">
        <button aria-label="Close" className="absolute right-5 top-5 text-2xl text-stone-400 hover:text-stone-800" onClick={() => setAuthOpen(false)}>×</button>
        <span className="mb-5 grid h-10 w-10 place-items-center rounded-xl rounded-bl-sm bg-forest font-serif text-2xl text-white">f.</span>
        <p className="text-[11px] font-bold tracking-[0.18em] text-orange">{registerMode ? 'A SEAT AT THE TABLE' : 'WELCOME BACK'}</p>
        <h2 className="mt-2 font-serif text-3xl text-stone-900" id="auth-title">{registerMode ? 'Let’s get you started.' : 'Good to have you back.'}</h2>
        <p className="mt-2 text-sm leading-6 text-stone-500">{registerMode ? 'Create an account to place your first order.' : 'Sign in to pick up where your appetite left off.'}</p>
        <form className="mt-6 space-y-4" onSubmit={submitAuth}>
          <label className="block text-xs font-semibold text-stone-600">
            Username
            <input autoComplete="username" className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3 py-2.5 font-normal outline-none focus:border-forest" name="username" required />
          </label>
          {registerMode && (
            <label className="block text-xs font-semibold text-stone-600">
              Email
              <input autoComplete="email" className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3 py-2.5 font-normal outline-none focus:border-forest" name="email" required type="email" />
            </label>
          )}
          <label className="block text-xs font-semibold text-stone-600">
            Password
            <input autoComplete={registerMode ? 'new-password' : 'current-password'} className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3 py-2.5 font-normal outline-none focus:border-forest" name="password" required type="password" />
          </label>
          {error && <p className="text-xs text-red-700" role="alert">{error}</p>}
          <button className="flex w-full items-center justify-between rounded-lg bg-forest px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-900 disabled:opacity-50" disabled={busy} type="submit">
            {busy ? 'One moment…' : registerMode ? 'Create your account' : 'Sign in'} <span className="text-orange">→</span>
          </button>
        </form>
        <button
          className="mt-5 w-full text-center text-xs font-semibold text-stone-500 hover:text-forest"
          onClick={() => {
            setRegisterMode((current) => !current);
            setError('');
          }}
          type="button"
        >
          {registerMode ? 'Already have an account? Sign in' : 'New to FoodFleet? Create an account'}
        </button>
      </section>
    </div>
  );
}

export function AppLayout() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <Header />
      <main className="min-h-[calc(100vh-150px)]">
        <Outlet />
      </main>
      <Footer />
      <AuthDialog />
      <Feedback />
    </div>
  );
}
