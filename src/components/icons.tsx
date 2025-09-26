import type { SVGProps } from "react";

export function SmartOpsIcon(props: SVGProps<SVGSVGElement>) {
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
      <path d="M12 20V12" />
      <path d="M12 12V4" />
      <path d="M12 12H4" />
      <path d="M12 12H20" />
      <path d="M12 12l6.34-6.34" />
      <path d="M12 12l-6.34 6.34" />
      <path d="M12 12l-6.34-6.34" />
      <path d="M12 12l6.34 6.34" />
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
