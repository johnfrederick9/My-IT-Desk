import Link from "next/link";

/** Placeholder for pages that later phases build. */
export function ComingSoon({
  title,
  phase,
  children,
}: {
  title: React.ReactNode;
  phase: string;
  children: React.ReactNode;
}) {
  return (
    <div className="soon">
      <div className="pagehead">
        <span className="badge phase" style={{ background: "var(--brand-soft)", color: "var(--brand-ink)" }}>
          Coming in {phase}
        </span>
        <h1>{title}</h1>
        <p className="lead">{children}</p>
      </div>
      <Link className="btn" href="/">
        ← Back to dashboard
      </Link>
    </div>
  );
}
