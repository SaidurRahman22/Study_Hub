/* The one place the React app talks to the Laravel API.
 *
 * The base URL is VITE_API_URL at build time, falling back to the local dev
 * API (php artisan serve on :8000). On the VPS, set VITE_API_URL to the real
 * API origin before building. */

const API_URL =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "") ||
  "http://localhost:8000/api";

/* A build with no VITE_API_URL points at this machine's dev API. That is right
 * locally and impossible anywhere else: a published HTTPS page is not allowed
 * to reach a loopback address, and the browser's own wording for that is
 * "Failed to fetch", which on a sign-in screen reads as a wrong password.
 * Say what actually happened instead. */
const API_IS_LOOPBACK = /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(API_URL);

function unreachable(): Error {
  const pageIsLocal =
    typeof location !== "undefined" &&
    /^(localhost|127\.0\.0\.1)$/i.test(location.hostname);
  if (API_IS_LOOPBACK && !pageIsLocal) {
    return new Error(
      "This published copy has no backend connected, so signing in cannot work here. Open the site on your own machine, or rebuild it with VITE_API_URL set to a public API."
    );
  }
  return new Error(
    `Could not reach the API at ${API_URL}. Check that it is running, then try again.`
  );
}

/* ---- auth token (kept per browser) ---- */

const TOKEN_KEY = "shb_token";

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* a session that cannot be remembered still works for this visit */
  }
}

/** fetch against the API with JSON headers and the bearer token attached. */
export async function apiFetch(path: string, opts: RequestInit = {}): Promise<Response> {
  const token = getToken();
  try {
    return await fetch(`${API_URL}${path}`, {
      ...opts,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(opts.headers ?? {}),
      },
    });
  } catch {
    /* fetch only rejects when the request never reached the server */
    throw unreachable();
  }
}

async function errorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const body = await res.json();
    if (body?.message) return body.message;
  } catch {
    /* non-JSON */
  }
  return fallback;
}

export type AuthUser = {
  id: number;
  name: string;
  email: string;
  role: string;
  studentId: string | null;
};

/** Sign in; stores the token on success. */
export async function login(
  email: string,
  password: string
): Promise<{ token: string; user: AuthUser }> {
  const res = await apiFetch("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    throw new Error(
      await errorMessage(res, "That email and password do not match an account.")
    );
  }
  const data = await res.json();
  setToken(data.token);
  return data;
}

/** Sign out; clears the token even if the server call fails. */
export async function logout(): Promise<void> {
  try {
    await apiFetch("/auth/logout", { method: "POST" });
  } catch {
    /* clear locally regardless */
  }
  setToken(null);
}

/** The signed-in student's own application (the tracker). */
export async function getMyApplication(): Promise<unknown> {
  const res = await apiFetch("/my/application");
  if (!res.ok) throw new Error(await errorMessage(res, "Could not load your application."));
  return res.json();
}

/* ---- the student's own documents ---- */

/** Send in a file for a document the office has asked for. The API checks the
 *  document belongs to the signed-in student and returns the updated row. */
export async function uploadMyDocument(
  documentId: string,
  file: File
): Promise<Record<string, unknown>> {
  const form = new FormData();
  form.append("file", file);

  const token = getToken();
  let res: Response;
  try {
    // No Content-Type: the browser sets the multipart boundary itself.
    res = await fetch(`${API_URL}/my/documents/${documentId}/upload`, {
      method: "POST",
      body: form,
      headers: {
        Accept: "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
  } catch {
    throw unreachable();
  }
  if (!res.ok) throw new Error(await errorMessage(res, "Could not send that file."));
  return res.json();
}

/** Download one of the student's own documents. The file is fetched through
 *  the authorised route and handed to the browser as a blob, so it is never on
 *  a public URL that could be shared or guessed. */
export async function downloadMyDocument(
  documentId: string,
  filename: string
): Promise<void> {
  const res = await apiFetch(`/my/documents/${documentId}/download`);
  if (!res.ok) throw new Error(await errorMessage(res, "Could not download that file."));
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  // The name comes from an uploaded file or a staff-typed document title,
  // so it decides what lands in someone's Downloads folder. Strip the path
  // separators and the characters Windows treats specially.
  a.download = (filename || "document").replace(/[\/:*?"<>|]+/g, "_").slice(0, 120);
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/* ---- the student's own thread with the office ---- */

/** Write to the office. Text only; the API carries no attachments, because a
 *  file belongs on the documents screen where it is checked and kept. */
export async function postMyMessage(body: string): Promise<unknown> {
  const res = await apiFetch("/my/messages", {
    method: "POST",
    body: JSON.stringify({ body }),
  });
  if (!res.ok) throw new Error(await errorMessage(res, "That message was not sent."));
  return res.json();
}

export { API_URL };

export type EnquiryInput = {
  name: string;
  email: string;
  phone?: string;
  destination?: string;
  need?: string;
  subject?: string;
  message?: string;
  source?: string;
};

/* Record an enquiry WITHOUT making the caller wait for it.
 *
 * The consultation dialog hands the visitor straight to WhatsApp or to their
 * mail client, and both of those are hostile to an awaited fetch: the popup
 * has to be opened inside the click's own call stack or the browser blocks
 * it, and the mailto navigates the page away, which cancels a request in
 * flight. `keepalive` is the part that makes this safe — the browser keeps
 * the request alive across that navigation.
 *
 * It never throws and never reports. Losing the office's copy of a lead is
 * bad; breaking the visitor's handoff to WhatsApp because our own API was
 * down would be worse.
 */
export function recordEnquiry(data: EnquiryInput): Promise<boolean> {
  try {
    return fetch(`${API_URL}/enquiries`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(data),
      keepalive: true,
    })
      .then((res) => res.ok)
      .catch(() => false); // the visitor is already on their way to WhatsApp
  } catch {
    return Promise.resolve(false);
  }
}

/** Submit a website enquiry (the contact form). Throws with a readable message
 *  on failure, including Laravel's 422 validation message. */
export async function submitEnquiry(
  data: EnquiryInput
): Promise<{ ok: boolean; id?: number }> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}/enquiries`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(data),
    });
  } catch {
    throw unreachable();
  }

  if (!res.ok) {
    let msg = "Something went wrong. Please try again.";
    try {
      const body = await res.json();
      if (body?.message) msg = body.message;
    } catch {
      /* non-JSON error */
    }
    throw new Error(msg);
  }

  return res.json();
}
