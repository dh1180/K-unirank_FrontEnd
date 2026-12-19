"use client";

export type ReceiptRowInput = {
  slotLabel: string;
  universityName: string;
  unitName: string;
  selectionName: string;
  cutText: string;
  competitionText: string;
  fitTier: "SAFE" | "FIT" | "REACH" | "UPWARD" | "INFO";
  fitLabel: string;
  tuitionKrw: number | null;
};

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let s = text;
  while (s.length > 1 && ctx.measureText(`${s}…`).width > maxWidth) {
    s = s.slice(0, -1);
  }
  return `${s}…`;
}

function triggerDownload(canvas: HTMLCanvasElement, filename: string) {
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  }, "image/png");
}

const FIT_COLORS: Record<ReceiptRowInput["fitTier"], { bg: string; fg: string }> = {
  SAFE: { bg: "#ECFDF5", fg: "#047857" },
  FIT: { bg: "#EFF6FF", fg: "#1D4ED8" },
  REACH: { bg: "#FFF7ED", fg: "#C2410C" },
  UPWARD: { bg: "#FEF2F2", fg: "#B91C1C" },
  INFO: { bg: "#F1F5F9", fg: "#475569" },
};

export async function downloadPortfolioReceiptPng(opts: {
  modeLabel: string;
  scoreSummary: string;
  rows: ReceiptRowInput[];
}): Promise<void> {
  if (typeof document === "undefined") return;
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {}
  }
  const rows = opts.rows.slice(0, 6);
  const W = 1080;
  const rowH = 128;
  const H = Math.max(1180, 480 + rows.length * rowH + 220);

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const fontStack = '"Pretendard", -apple-system, BlinkMacSystemFont, "Malgun Gothic", sans-serif';

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#EEF4FF");
  bg.addColorStop(0.5, "#F8FAFF");
  bg.addColorStop(1, "#E6F0FF");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Receipt paper card
  const cardX = 64;
  const cardY = 60;
  const cardW = W - 128;
  const cardH = H - 120;

  ctx.save();
  ctx.shadowColor = "rgba(15, 23, 42, 0.12)";
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 16;
  roundRect(ctx, cardX, cardY, cardW, cardH, 34);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.restore();

  // Top accent bar inside card
  ctx.save();
  roundRect(ctx, cardX, cardY, cardW, 12, 6);
  const barGrad = ctx.createLinearGradient(cardX, 0, cardX + cardW, 0);
  barGrad.addColorStop(0, "#3182F6");
  barGrad.addColorStop(0.6, "#4F46E5");
  barGrad.addColorStop(1, "#06B6D4");
  ctx.fillStyle = barGrad;
  ctx.fill();
  ctx.restore();

  // Brand mark
  const padX = cardX + 54;
  let y = cardY + 58;
  roundRect(ctx, padX, y, 54, 54, 16);
  ctx.fillStyle = "#2563EB";
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `800 30px ${fontStack}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("K", padX + 27, y + 28);

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#0F172A";
  ctx.font = `800 28px ${fontStack}`;
  ctx.fillText("K-unirank", padX + 70, y + 30);
  ctx.fillStyle = "#64748B";
  ctx.font = `600 17px ${fontStack}`;
  ctx.fillText("2026 공식 입결 원서 조합 영수증", padX + 70, y + 52);

  // Mode pill on top right
  const pillText = opts.modeLabel;
  ctx.font = `700 18px ${fontStack}`;
  const pillW = ctx.measureText(pillText).width + 36;
  roundRect(ctx, cardX + cardW - 54 - pillW, y + 8, pillW, 40, 20);
  ctx.fillStyle = "#EFF6FF";
  ctx.fill();
  ctx.fillStyle = "#1D4ED8";
  ctx.fillText(pillText, cardX + cardW - 54 - pillW + 18, y + 34);

  // Title & Score summary
  y += 108;
  ctx.fillStyle = "#0F172A";
  ctx.font = `800 44px ${fontStack}`;
  ctx.fillText("나의 2026 지원 포트폴리오", padX, y);
  y += 38;
  ctx.fillStyle = "#475569";
  ctx.font = `600 21px ${fontStack}`;
  ctx.fillText(opts.scoreSummary, padX, y);

  // Dashed receipt line
  y += 32;
  ctx.save();
  ctx.setLineDash([8, 8]);
  ctx.strokeStyle = "#CBD5E1";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, y);
  ctx.lineTo(cardX + cardW - 54, y);
  ctx.stroke();
  ctx.restore();

  // Rows
  y += 28;
  const innerW = cardW - 108;
  for (const row of rows) {
    roundRect(ctx, padX, y, innerW, 110, 20);
    ctx.fillStyle = "#F8FAFC";
    ctx.fill();
    ctx.strokeStyle = "#E2E8F0";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Slot badge
    roundRect(ctx, padX + 20, y + 20, 88, 34, 10);
    ctx.fillStyle = "#1E293B";
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `800 17px ${fontStack}`;
    ctx.textAlign = "center";
    ctx.fillText(row.slotLabel, padX + 64, y + 43);

    // University + Unit
    ctx.textAlign = "left";
    ctx.fillStyle = "#0F172A";
    ctx.font = `800 25px ${fontStack}`;
    const mainTitle = fitText(ctx, `${row.universityName} ${row.unitName}`, innerW - 290);
    ctx.fillText(mainTitle, padX + 124, y + 45);

    ctx.fillStyle = "#64748B";
    ctx.font = `600 18px ${fontStack}`;
    const sub = fitText(ctx, `${row.selectionName}  ·  ${row.cutText}  ·  경쟁률 ${row.competitionText}`, innerW - 280);
    ctx.fillText(sub, padX + 124, y + 80);

    // Fit badge on right
    const palette = FIT_COLORS[row.fitTier] ?? FIT_COLORS.INFO;
    ctx.font = `800 20px ${fontStack}`;
    const fitW = Math.max(92, ctx.measureText(row.fitLabel).width + 36);
    const fitX = padX + innerW - 22 - fitW;
    roundRect(ctx, fitX, y + 32, fitW, 46, 14);
    ctx.fillStyle = palette.bg;
    ctx.fill();
    ctx.fillStyle = palette.fg;
    ctx.textAlign = "center";
    ctx.fillText(row.fitLabel, fitX + fitW / 2, y + 62);
    ctx.textAlign = "left";

    y += rowH;
  }

  // Bottom dashed divider
  y += 10;
  ctx.save();
  ctx.setLineDash([8, 8]);
  ctx.strokeStyle = "#CBD5E1";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, y);
  ctx.lineTo(cardX + cardW - 54, y);
  ctx.stroke();
  ctx.restore();

  // Summary + Lucky stamp + Watermark
  const tuitions = rows.map((r) => r.tuitionKrw).filter((v): v is number => v != null && v > 0);
  const avgTuition = tuitions.length
    ? `연 평균 등록금 약 ${Math.round(tuitions.reduce((a, b) => a + b, 0) / tuitions.length / 10000).toLocaleString("ko-KR")}만원`
    : "공식 입결 데이터 기준";

  y += 48;
  ctx.fillStyle = "#334155";
  ctx.font = `700 21px ${fontStack}`;
  ctx.fillText(`총 ${rows.length}개 지원 카드  ·  ${avgTuition}`, padX, y);

  // Lucky stamp
  roundRect(ctx, cardX + cardW - 270, y - 30, 216, 48, 24);
  ctx.fillStyle = "#EFF6FF";
  ctx.fill();
  ctx.fillStyle = "#2563EB";
  ctx.font = `800 20px ${fontStack}`;
  ctx.textAlign = "center";
  ctx.fillText("🍀 2026 최초합 기원", cardX + cardW - 162, y + 1);
  ctx.textAlign = "left";

  // Watermark bar
  const wmY = cardY + cardH - 54;
  ctx.fillStyle = "#64748B";
  ctx.font = `600 18px ${fontStack}`;
  ctx.fillText("무료 내 점수 매칭 · 원서 조합 시뮬레이션", padX, wmY);
  ctx.fillStyle = "#2563EB";
  ctx.font = `800 22px ${fontStack}`;
  ctx.textAlign = "right";
  ctx.fillText("k-unirank.com", cardX + cardW - 54, wmY);

  triggerDownload(canvas, "k-unirank-portfolio-receipt.png");
}
