/** SymbioSim project emblem, shared with the project page. */
export function SymbioSimMark() {
  return <svg className="symbiosim-mark" viewBox="0 0 48 48" fill="none" aria-hidden="true" focusable="false">
    <path d="M26 5c-6-3-13-1-16 4S7 20 12 24l13 8c4 3 10 1 12-2" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
    <path d="M22 43c6 3 13 1 16-4s3-11-2-15l-13-8c-4-3-10-1-12 2" stroke="var(--mark-highlight)" strokeWidth="6" strokeLinecap="round" />
    <circle cx="36" cy="10" r="4.5" fill="var(--mark-highlight)" />
    <circle cx="12" cy="38" r="4.5" fill="currentColor" />
  </svg>;
}
