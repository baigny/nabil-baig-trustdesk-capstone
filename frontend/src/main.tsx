import { Brand } from "./brand";
import { InviteAgent, Signup } from "./invitations";
import { TicketDetail } from "./ticket-detail";
import {
  BrowserRouter,
  NavLink,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { LayoutDashboard, Ticket as TicketIcon, LogOut } from "lucide-react";
import { Overview, Tickets } from "./tickets";
import { createRoot } from "react-dom/client";
import { useState, useEffect, type FormEvent } from "react";
import { UserPlus, ArrowRight, Eye, EyeOff } from "lucide-react";
import { frontendConfig } from "./config/env";
import { api, type Session } from "./api";
import "@fontsource-variable/inter";
import "./styles.css";

function Login({
  onLogin,
  expired,
}: {
  onLogin: (session: Session) => void;
  expired: boolean;
}) {
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(
    expired ? "Your session ended. Sign in again." : "",
  );
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const credentials = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    try {
      onLogin(await api<Session>("/auth/login", undefined, credentials));
    } catch (error) {
      setError(
        error instanceof TypeError
          ? "Cannot reach TrustDesk. Check your connection."
          : error instanceof Error
            ? error.message
            : "Sign-in failed",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="signin">
      <form onSubmit={submit}>
        <Brand />
        <h1>Agent sign in</h1>
        <p className="text-sm text-slate-600">
          Use your assigned TrustDesk agent account.
        </p>
        <label>
          Email address
          <input type="email" autoComplete="username" name="email" required />
        </label>
        <label>
          Password
          <span className="secret">
            <input
              type={visible ? "text" : "password"}
              name="password"
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              aria-label={visible ? "Hide password" : "Show password"}
              onClick={() => setVisible(!visible)}
            >
              {visible ? <EyeOff /> : <Eye />}
            </button>
          </span>
        </label>
        {error && <p role="alert">{error}</p>}
        <button className="primary" disabled={busy}>
          {busy ? "Signing in..." : "Sign in"} <ArrowRight />
        </button>
        <a href="/signup" className="auth-link">
          Have an invitation? Create account
        </a>
      </form>
    </main>
  );
}
function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [expired, setExpired] = useState(false);
  useEffect(() => {
    function expire() {
      setExpired(true);
      setSession(null);
    }
    window.addEventListener("session-expired", expire);
    return () => window.removeEventListener("session-expired", expire);
  }, []);
  if (location.pathname === "/signup") return <Signup />;
  if (!session) return <Login expired={expired} onLogin={setSession} />;
  return (
    <BrowserRouter>
      <div className="workspace">
        <aside>
          <Brand />
          <nav>
            <NavLink to="/">
              <LayoutDashboard />
              Overview
            </NavLink>
            <NavLink to="/tickets">
              <TicketIcon />
              Tickets
            </NavLink>
            {session.agent.canInvite && (
              <NavLink to="/invite">
                <UserPlus />
                Invite agent
              </NavLink>
            )}
          </nav>
          <div className="profile">
            <span className="avatar">
              {session.agent.email[0]?.toUpperCase()}
            </span>
            <div>
              {session.agent.displayName ||
                (session.agent.canInvite ? "Manager" : "Support agent")}
              <small>{session.agent.email}</small>
            </div>
            <button
              title="Sign out"
              aria-label="Sign out"
              onClick={() => {
                setExpired(false);
                setSession(null);
              }}
            >
              <LogOut />
            </button>
          </div>
        </aside>
        <main>
          <Routes>
            {session.agent.canInvite && (
              <Route
                path="/invite"
                element={<InviteAgent token={session.accessToken} />}
              />
            )}
            <Route
              path="/tickets/:ticketId"
              element={<TicketDetail token={session.accessToken} />}
            />
            <Route
              path="/"
              element={<Overview token={session.accessToken} />}
            />
            <Route
              path="/tickets"
              element={<Tickets token={session.accessToken} />}
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
document.title = frontendConfig.appName;
createRoot(document.getElementById("root")!).render(<App />);
