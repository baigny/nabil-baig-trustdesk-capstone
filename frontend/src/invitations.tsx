import { useState, type FormEvent } from "react";
import { Copy, UserPlus, ArrowRight } from "lucide-react";
import { Brand } from "./brand";
import { api } from "./api";
type Invitation = { email: string; inviteUrl: string; expiresAt: string };
function errorMessage(error: unknown) {
  return error instanceof TypeError
    ? "Cannot reach TrustDesk. Check your connection."
    : error instanceof Error
      ? error.message
      : "Please try again.";
}
export function InviteAgent({ token }: { token: string }) {
  const [invite, setInvite] = useState<Invitation>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const email = new FormData(event.currentTarget).get("email");
    try {
      setInvite(await api<Invitation>("/auth/invitations", token, { email }));
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }
  async function copyLink() {
    if (!invite) return;
    try {
      await navigator.clipboard.writeText(invite.inviteUrl);
      setCopied(true);
      setError("");
    } catch {
      setError("Select the link and copy it manually.");
    }
  }
  return (
    <>
      <h1>Invite agent</h1>
      <section className="panel invite-panel">
        {invite ? (
          <>
            <h2>Invitation ready</h2>
            <p>
              Share this link privately with <strong>{invite.email}</strong>. It
              works once and expires{" "}
              {new Date(invite.expiresAt).toLocaleString()}.
            </p>
            <label>
              Invitation link
              <input
                readOnly
                value={invite.inviteUrl}
                onFocus={(event) => event.target.select()}
              />
            </label>
            <button className="primary" onClick={copyLink}>
              <Copy size={18} />
              {copied ? "Copied" : "Copy link"}
            </button>
            <button
              onClick={() => {
                setCopied(false);
                setError("");
                setInvite(undefined);
              }}
            >
              Invite another agent
            </button>
          </>
        ) : (
          <form onSubmit={submit}>
            <h2>New support agent</h2>
            <p>
              Agents can view tickets and customer details. Only the manager can
              invite team members.
            </p>
            <label>
              Work email
              <input
                name="email"
                type="email"
                placeholder="name@company.com"
                required
              />
            </label>
            <p>
              Creating a link replaces any earlier invitation for this address.
              No email is sent.
            </p>
            <button className="primary" disabled={busy}>
              <UserPlus size={18} />
              {busy ? "Creating..." : "Create invitation"}
            </button>
          </form>
        )}
        {error && <p role="alert">{error}</p>}
      </section>
    </>
  );
}
export function Signup() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [token, setToken] = useState(
    new URLSearchParams(location.hash.slice(1)).get("invite"),
  );
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { displayName, password, confirmation, link } = Object.fromEntries(
      new FormData(event.currentTarget),
    );
    if (!token) {
      try {
        const url = new URL(String(link).trim());
        if (
          url.origin === location.origin &&
          url.pathname === "/signup" &&
          new URLSearchParams(url.hash.slice(1)).get("invite")
        ) {
          history.replaceState(null, "", url.href);
          setToken(new URLSearchParams(url.hash.slice(1)).get("invite"));
          setError("");
          return;
        }
      } catch {
        /* Display one error for invalid or foreign links. */
      }
      setError("Paste the full invitation link from your manager.");
      return;
    }
    if (password !== confirmation) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const result = await api<{ email: string }>("/auth/signup", undefined, {
        token,
        displayName,
        password,
      });
      history.replaceState(null, "", "/signup");
      setEmail(result.email);
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="signin">
      <form onSubmit={submit}>
        <Brand />
        {email ? (
          <>
            <h1>Account created</h1>
            <p role="status">Sign in with {email} and your new password.</p>
            <a className="primary text-center" href="/">
              Sign in
            </a>
          </>
        ) : (
          <>
            <h1>{token ? "Create your account" : "Join TrustDesk"}</h1>
            {token ? (
              <>
                <label>
                  Full name
                  <input
                    autoComplete="name"
                    name="displayName"
                    maxLength={80}
                    required
                  />
                </label>
                <label>
                  Password
                  <input
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    minLength={12}
                    maxLength={72}
                    required
                  />
                  <span className="hint">
                    At least 12 characters, up to 72 bytes.
                  </span>
                </label>
                <label>
                  Confirm password
                  <input
                    name="confirmation"
                    type="password"
                    autoComplete="new-password"
                    required
                  />
                </label>
              </>
            ) : (
              <>
                <p>
                  Ask your manager for a private invitation link to join the
                  support team.
                </p>
                <label>
                  Invitation link
                  <input type="url" name="link" autoComplete="off" required />
                </label>
              </>
            )}
            {error && <p role="alert">{error}</p>}
            <button className="primary" disabled={busy}>
              {busy
                ? "Creating account..."
                : token
                  ? "Create account"
                  : "Continue"}
              <ArrowRight size={18} />
            </button>
            <a className="auth-link" href="/">
              Back to sign in
            </a>
          </>
        )}
      </form>
    </main>
  );
}
