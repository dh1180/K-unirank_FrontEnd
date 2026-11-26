"use client";

export type AdsterraVariant = "728x90" | "160x600" | "300x250";

const ADSTERRA_UNITS: Record<
  AdsterraVariant,
  { key: string; width: number; height: number; src: string }
> = {
  "728x90": {
    key: "0185c65bd7d5821c364a34d75068def5",
    width: 728,
    height: 90,
    src: "https://bicea.org/22/0185c65bd7d5821c364a34d75068def5",
  },
  "160x600": {
    key: "8f54c6215af1a38b57265774f84870e1",
    width: 160,
    height: 600,
    src: "https://bicea.org/22/8f54c6215af1a38b57265774f84870e1",
  },
  "300x250": {
    key: "9e0dbb9552b70b2ae5a6220fe9e6b312",
    width: 300,
    height: 250,
    src: "https://bicea.org/22/9e0dbb9552b70b2ae5a6220fe9e6b312",
  },
};

function buildSrcDoc(variant: AdsterraVariant): string {
  const unit = ADSTERRA_UNITS[variant];
  return [
    "<!doctype html>",
    "<html><head><meta charset='utf-8'>",
    "<style>html,body{margin:0;padding:0;overflow:hidden;background:transparent;display:flex;align-items:center;justify-content:center;}</style>",
    "</head><body>",
    `<script>atOptions={'key':'${unit.key}','format':'iframe','height':${unit.height},'width':${unit.width},'params':{}};</script>`,
    `<script data-cfasync="false" src="${unit.src}"></script>`,
    "</body></html>",
  ].join("");
}

export function AdsterraBanner({ variant }: { variant: AdsterraVariant }) {
  const unit = ADSTERRA_UNITS[variant];
  return (
    <iframe
      title={`Sponsored ${variant}`}
      srcDoc={buildSrcDoc(variant)}
      width={unit.width}
      height={unit.height}
      loading="lazy"
      scrolling="no"
      frameBorder={0}
      style={{
        border: 0,
        overflow: "hidden",
        display: "block",
        margin: "0 auto",
        maxWidth: "100%",
      }}
    />
  );
}
