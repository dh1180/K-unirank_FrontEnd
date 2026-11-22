type IndicatorStyle = {
  tone: string;
  path: string;
};

function resolveIndicator(key: string): IndicatorStyle {
  const k = key.toLowerCase();
  if (k.includes("employ") || k.includes("취업")) {
    return {
      tone: "emerald",
      path: "M3 17l6-6 4 4 8-8M15 7h6v6",
    };
  }
  if (k.includes("tuition") || k.includes("등록금")) {
    return {
      tone: "sky",
      path: "M4 6h16v12H4zM8 10h8M8 14h5",
    };
  }
  if (k.includes("scholar") || k.includes("장학")) {
    return {
      tone: "violet",
      path: "M12 3l8 4-8 4-8-4 8-4zM6 10v5c0 2 2.7 3.5 6 3.5s6-1.5 6-3.5v-5",
    };
  }
  if (k.includes("dorm") || k.includes("기숙사")) {
    return {
      tone: "amber",
      path: "M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z",
    };
  }
  if (k.includes("education") || k.includes("교육비")) {
    return {
      tone: "indigo",
      path: "M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5v-12zM8 7h8M8 11h6",
    };
  }
  if (k.includes("ratio") || k.includes("확보율")) {
    return {
      tone: "teal",
      path: "M12 3l7 3v5c0 4.5-3 8.2-7 9.5-4-1.3-7-5-7-9.5V6l7-3zM9 12l2 2 4-4",
    };
  }
  return {
    tone: "rose",
    path: "M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19M10 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM20 19v-1.5a3.5 3.5 0 0 0-2.5-3.35M15.5 3.2a3.5 3.5 0 0 1 0 6.6",
  };
}

export function IndicatorIcon({
  slug,
  label = "",
  size = 18,
}: {
  slug: string;
  label?: string;
  size?: number;
}) {
  const { tone, path } = resolveIndicator(`${slug} ${label}`);
  return (
    <span className={`indicator-icon-badge tone-${tone}`} aria-hidden="true">
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={path} />
      </svg>
    </span>
  );
}
