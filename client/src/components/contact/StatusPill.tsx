import type { OfficeStatus } from "./useOfficeStatus";

/**
 * "Open now, until 18:00" with a live dot; or the plain published hours
 * until the client has computed the real status. Announced politely, so a
 * screen reader hears the change when the office opens or closes while the
 * page is open, without being interrupted.
 */
export default function StatusPill({
  status,
  hours,
  tone = "dark",
  className = "",
}: {
  status: OfficeStatus | null;
  hours: string;
  tone?: "dark" | "light";
  className?: string;
}) {
  const state = status ? (status.open ? "open" : "closed") : "unknown";
  return (
    <p
      className={`ct2-status ct2-status-${tone} ${className}`}
      data-state={state}
      aria-live="polite"
    >
      <span className="ct2-status-dot" aria-hidden="true" />
      <span>
        {status ? status.label : hours}
        {status && <span className="ct2-status-tz"> (Bangladesh time)</span>}
      </span>
    </p>
  );
}
