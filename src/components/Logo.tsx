import type { SVGProps } from "react";

/** The DO mark: a half moon and a full moon, both asleep. Decorative, so show the name next to it. */
export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 356 200" aria-hidden="true" {...props}>
      <path className="fill-lavender" d="M0 0h40a100 100 0 0 1 0 200H0z" />
      <circle className="fill-sun" cx="256" cy="100" r="100" />
      <path
        className="fill-none stroke-night"
        strokeWidth="13"
        strokeLinecap="round"
        d="M42 100q24 28 48 0M206 100q24 28 48 0"
      />
    </svg>
  );
}
