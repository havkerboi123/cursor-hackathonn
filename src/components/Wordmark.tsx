/** Brand lockup: Urdu پسند with a small Latin "Pasand" beneath. */
export default function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={"wordmark " + className} aria-label="Pasand">
      <span className="wm-ur" aria-hidden="true">
        پسند
      </span>
      <span className="wm-en" aria-hidden="true">
        Pasand
      </span>
    </span>
  );
}
