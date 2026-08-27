import { useEffect, useState } from "react";

/** true on laptop/desktop widths — drives the full website layout. */
export function useIsDesktop(min = 960) {
  const query = `(min-width: ${min}px)`;
  const [match, setMatch] = useState(
    () => typeof window !== "undefined" && window.matchMedia(query).matches,
  );
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return match;
}
