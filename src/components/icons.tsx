import type { SVGProps } from "react";

export function PharmaInsightLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 2L2 7l10 5 10-5-10-5z" />
      <path d="M2 17l10 5 10-5" />
      <path d="M2 12l10 5 10-5" />
      <path d="M15.5 8.5L18 10l-2.5 1.5" />
      <path d="M14 11.5L16.5 13l-2.5 1.5" />
      <path d="M12 14.5l2.5 1.5-2.5 1.5" />
    </svg>
  );
}
