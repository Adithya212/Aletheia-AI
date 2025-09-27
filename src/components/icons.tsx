
import type { SVGProps } from "react";

export function AletheiaAIIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {/* Outer triangle (right edge missing) */}
      <path d="M4 20 L12 2 L4 2 L4 20 Z" />

      {/* Inner triangle (scaled down, fully inside outer, right edge missing) */}
      <path d="M7 17 L12 5 L7 5 L7 17 Z" />
    </svg>

  );
}

