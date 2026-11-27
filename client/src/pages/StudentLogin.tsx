import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useLocation } from "wouter";
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, Info } from "lucide-react";
import { useStudent } from "@/contexts/StudentContext";
import Picture from "@/components/Picture";
import { asset } from "@/lib/asset";
import "@/styles/auth.css";

/* ====================================================================== *
 *  SIGN IN                                                               *
 *                                                                        *
 *  Restyled 2026-11-27 in the house design: the navy brand panel with    *
 *  the same lit field the About, Contact and Services heroes stand on    *
 *  (aurora, survey weave), the headline and the three things the portal  *
 *  is for, and a white form side.                                        *
 *                                                                        *
 *  THE SIGN-IN ITSELF IS UNCHANGED. Same fields, same autocomplete       *
 *  hints, same call to `signIn(email, password)` from StudentContext,   *
 *  same redirect and the same error handling. Only the markup around it  *
 *  and its classes moved. No credentials, hints or "the password is not  *
 *  checked" notice are printed anywhere on this page.                    *
 * ====================================================================== */

const POINTS = [
  "Follow your application stage by stage.",
  "See which documents are accepted and which are still needed.",
  "Message your counsellor any time.",
];

const fade = (ms: number) => ({ animationDelay: `${ms}ms` });

export default function StudentLogin() {
  const [, navigate] = useLocation();
  const { signIn, signedIn, restoring } = useStudent();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!restoring && signedIn) navigate("/student", { replace: true });
  }, [restoring, signedIn, navigate]);

  /* Move focus to the error so it is announced, and so the keyboard
   * lands beside the thing that needs fixing. */
  useEffect(() => {
    if (error) errorRef.current?.focus();
  }, [error]);

  /* No "fill both fields" guard and no browser email validation while the
   * API runs with DEV_OPEN_LOGIN on: it accepts anything, so stopping the
   * submit here would be the only thing left blocking the way in. Put the
   * guard back when the real password check comes back. */
  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const result = await signIn(email, password);
    if (result.ok) navigate("/student", { replace: true });
    else setError(result.error);
  }

  return (
    <div className="sp">
      <div className="au">
        {/* ---- the brand panel ---- */}
        <section className="au-brand" aria-labelledby="au-title">
          <span className="ab-aurora" aria-hidden="true" />
          <span className="ab-weave" aria-hidden="true" />

          <div className="au-brand-in">
            <Link href="/" className="au-mark au-fade" style={fade(60)}>
              <img
                src={asset("/images/logo-mark.png")}
                alt=""
                width={40}
                height={40}
              />
              <span>Study Hub BD</span>
            </Link>

            <div className="au-copy">
              <p className="au-eyebrow au-fade" style={fade(140)}>
                <span className="ab-pip" aria-hidden="true" />
                Student portal
              </p>
              <h1 id="au-title" className="au-title au-fade" style={fade(220)}>
                Your application, <span className="au-gold">in one place</span>
              </h1>
              <ul className="au-points">
                {POINTS.map((p, i) => (
                  <li key={p} className="au-fade" style={fade(340 + i * 90)}>
                    <span className="au-tick" aria-hidden="true">
                      <Check size={14} strokeWidth={3} />
                    </span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>

            <figure className="au-photo au-fade" style={fade(620)}>
              <Picture
                src={asset("/images/slots/paperwork.jpg")}
                alt=""
                width={1400}
                height={812}
                decoding="async"
              />
            </figure>

            <p className="au-foot au-fade" style={fade(720)}>
              Study abroad applications, visa files and Speakeasy IELTS, from
              one team.
            </p>
          </div>
        </section>

        {/* ---- the form ---- */}
        <section className="au-form" aria-labelledby="au-signin">
          <div className="au-card sp-rise" style={{ "--sp-delay": "120ms" } as React.CSSProperties}>
            <Link href="/" className="au-back">
              <ArrowLeft size={15} aria-hidden="true" />
              Back to the website
            </Link>

            <h2 id="au-signin" className="au-card-title">
              Sign in
            </h2>
            <p className="au-card-sub">Use the email you gave the office.</p>

            <form onSubmit={onSubmit} noValidate>
              {error && (
                <p
                  className="sp-err au-err"
                  role="alert"
                  tabIndex={-1}
                  ref={errorRef}
                >
                  <Info
                    size={15}
                    aria-hidden="true"
                    style={{ flex: "none", marginTop: 2 }}
                  />
                  {error}
                </p>
              )}

              <div className="au-field">
                <label className="sp-label" htmlFor="sp-email">
                  Email
                </label>
                <input
                  id="sp-email"
                  className="sp-input"
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  aria-invalid={error ? true : undefined}
                />
              </div>

              <div className="au-field au-field-last">
                <label className="sp-label" htmlFor="sp-password">
                  Password
                </label>
                <div className="au-pass">
                  <input
                    id="sp-password"
                    className="sp-input"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    aria-invalid={error ? true : undefined}
                    style={{ paddingRight: 50 }}
                  />
                  <button
                    type="button"
                    className="sp-eye"
                    onClick={() => setShowPassword(v => !v)}
                    aria-pressed={showPassword}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <button type="submit" className="lp-btn au-submit">
                Sign in
                <ArrowRight size={17} aria-hidden="true" />
              </button>
            </form>

            {/* The "the password is not checked" notice that used to sit here
                is gone. It was rendered unconditionally, so it kept telling
                the public that authentication was disabled long after
                DEV_OPEN_LOGIN had been turned off: a false claim, and the
                worst possible one to make on a sign-in screen. If an open
                sign-in mode is ever wanted again, gate the notice on the
                flag the API actually reports (`openLogin` in the login
                response), never on a hardcoded block. */}

            <div className="au-help">
              <p>Not registered yet?</p>
              <Link href="/contact" className="au-help-link">
                Talk to the office
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
