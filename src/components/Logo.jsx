/** Text-only FleetMind AI wordmark. `short` is used in the collapsed sidebar. */
export default function Logo({ short = false, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-[0.3em] leading-none font-bold tracking-tight whitespace-nowrap ${className}`}>
      {short ? (
        <span aria-hidden="true">F</span>
      ) : (
        <span>FleetMind</span>
      )}
      <span className="rounded-[0.22em] bg-accent px-[0.26em] py-[0.14em] text-[0.72em] text-accent-ink">
        {short ? 'M' : 'AI'}
      </span>
    </span>
  );
}
