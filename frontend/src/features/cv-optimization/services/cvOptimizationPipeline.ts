import mammoth from "mammoth";
import * as pdfjsLib from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import type {
  CvTemplateBlockKind,
  CvTemplateColumn,
  CvTemplateRawTextItem,
  CvTemplateShape,
  CvTemplateTextBlock,
  NormalizedCvData,
  ParsedCvDocument,
} from "../types";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

const SECTION_HEADINGS = [
  "summary",
  "profile",
  "experience",
  "work experience",
  "education",
  "skills",
  "projects",
  "certifications",
  "awards",
  "contact",
];

interface PdfTextItem {
  str: string;
  transform: number[];
  width?: number;
  height?: number;
  fontName?: string;
  hasEOL?: boolean;
  dir?: string;
  ascent?: number;
  descent?: number;
  vertical?: boolean;
}

function normalizeSectionHeading(value: string): string {
  const trimmed = value.trim().replace(/[:|]+$/g, "").toLowerCase();
  return SECTION_HEADINGS.find((item) => item === trimmed) ?? "general";
}

function maybeSectionHeading(text: string): string | null {
  const trimmed = text.trim();
  if (!trimmed) return null;
  const compact = trimmed.replace(/\s+/g, " ");
  if (compact.length > 40) return null;
  if (!/^[\w\s&/().,-]+$/.test(compact)) return null;
  const normalized = normalizeSectionHeading(compact);
  return normalized === "general" ? null : normalized;
}

function sortPdfItems(items: PdfTextItem[]): PdfTextItem[] {
  return [...items].sort((a, b) => {
    const ay = a.transform[5];
    const by = b.transform[5];
    if (Math.abs(by - ay) > 2) return by - ay;
    return a.transform[4] - b.transform[4];
  });
}

function toViewportRect(
  viewport: { transform: number[]; width: number; height: number },
  item: PdfTextItem,
): {
  x: number;
  y: number;
  baselineY: number;
  width: number;
  height: number;
  fontSize: number;
  lineHeightPx: number;
} {
  const util = pdfjsLib.Util;
  const transformed = util.transform(viewport.transform, item.transform);

  const x = Number(transformed[4] ?? 0);
  const yBaseline = Number(transformed[5] ?? 0);
  const fontSize = Math.max(
    8,
    Math.round(Math.sqrt((Number(transformed[0] ?? 0) ** 2) + (Number(transformed[1] ?? 0) ** 2))),
  );
  const width = Math.max(10, Math.round(Number(item.width ?? 0)));
  const ascentRatio = Number.isFinite(item.ascent) ? Math.max(0.5, Number(item.ascent)) : 0.82;
  const descentRatio = Number.isFinite(item.descent) ? Math.max(0.12, Math.abs(Number(item.descent))) : 0.22;
  const lineHeightPx = Math.max(10, Math.round(fontSize * (ascentRatio + descentRatio)));
  const glyphHeight = Math.max(
    10,
    Math.round(Number(item.height ?? fontSize * Math.max(1, ascentRatio + descentRatio))),
  );
  const topOffset = Math.max(6, Math.round(fontSize * ascentRatio));
  const y = Math.max(0, Math.round(yBaseline - topOffset));

  return {
    x: Math.round(x),
    y,
    baselineY: Math.round(yBaseline),
    width,
    height: glyphHeight,
    fontSize,
    lineHeightPx,
  };
}

interface LineGroup {
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize: number;
  fontFamily: string;
  fontName: string;
  fontWeight: number;
  fontStyle: "normal" | "italic";
  text: string;
}

interface ColumnCluster {
  id: string;
  index: number;
  x: number;
  width: number;
}

function inferFontTraits(
  fontName: string,
  fontFamily: string,
): { fontWeight: number; fontStyle: "normal" | "italic" } {
  const combined = `${fontName} ${fontFamily}`.toLowerCase();
  const boldLike = /(bold|black|heavy|semibold|demi)/i.test(combined);
  const italicLike = /(italic|oblique)/i.test(combined);

  return {
    fontWeight: boldLike ? 700 : 400,
    fontStyle: italicLike ? "italic" : "normal",
  };
}

function normalizeTextForDedup(text: string): string {
  return text.toLowerCase().replace(/[^\w]+/g, "");
}

function dedupeNearDuplicateLines(lines: LineGroup[]): LineGroup[] {
  const sorted = [...lines].sort((a, b) => {
    if (Math.abs(a.y - b.y) > 1) return a.y - b.y;
    return a.x - b.x;
  });

  const deduped: LineGroup[] = [];
  sorted.forEach((line) => {
    const prev = deduped[deduped.length - 1];
    if (!prev) {
      deduped.push(line);
      return;
    }

    const closeY = Math.abs(prev.y - line.y) <= 1;
    const closeX = Math.abs(prev.x - line.x) <= 2;
    if (!closeY || !closeX) {
      deduped.push(line);
      return;
    }

    const a = normalizeTextForDedup(prev.text);
    const b = normalizeTextForDedup(line.text);
    if (!a || !b) {
      deduped.push(line);
      return;
    }

    if (a === b || a.includes(b) || b.includes(a)) {
      const keepPrev = prev.text.length >= line.text.length;
      if (!keepPrev) {
        deduped[deduped.length - 1] = line;
      }
      return;
    }

    deduped.push(line);
  });

  return deduped;
}

function resolveLineCollisions(lines: LineGroup[]): LineGroup[] {
  const sorted = [...lines].sort((a, b) => {
    if (Math.abs(a.y - b.y) > 1) return a.y - b.y;
    return a.x - b.x;
  });

  const placed: LineGroup[] = [];
  const minGap = 2;

  sorted.forEach((line) => {
    let adjustedY = line.y;

    placed.forEach((existing) => {
      const horizontalOverlap =
        line.x < existing.x + existing.width && line.x + line.width > existing.x;
      if (!horizontalOverlap) return;

      const requiredTop = existing.y + existing.height + minGap;
      if (adjustedY < requiredTop && adjustedY >= existing.y - 1) {
        adjustedY = requiredTop;
      }
    });

    placed.push({ ...line, y: adjustedY });
  });

  return placed;
}

async function renderPdfPageBackground(
  page: {
    getViewport: (params: { scale: number }) => { width: number; height: number };
    render: (params: {
      canvas: HTMLCanvasElement;
      canvasContext: CanvasRenderingContext2D;
      viewport: { width: number; height: number };
    }) => { promise: Promise<void> };
  },
): Promise<{ dataUrl?: string; canvas?: HTMLCanvasElement; scale: number }> {
  try {
    const renderScale = 2;
    const renderViewport = page.getViewport({ scale: renderScale });
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) return { scale: renderScale };

    canvas.width = Math.ceil(renderViewport.width);
    canvas.height = Math.ceil(renderViewport.height);

    await page.render({
      canvas,
      canvasContext: context,
      viewport: renderViewport,
    }).promise;

    return {
      dataUrl: canvas.toDataURL("image/png"),
      canvas,
      scale: renderScale,
    };
  } catch {
    return { scale: 1 };
  }
}

function estimateTextColorFromCanvas(
  canvas: HTMLCanvasElement | undefined,
  block: Pick<CvTemplateTextBlock, "x" | "y" | "width" | "height">,
  scale: number,
): string | undefined {
  if (!canvas) return undefined;

  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return undefined;

  const sampleX = Math.max(0, Math.floor(block.x * scale));
  const sampleY = Math.max(0, Math.floor(block.y * scale));
  const insetX = Math.max(0, Math.floor(Math.min(2, block.width * scale * 0.08)));
  const insetY = Math.max(0, Math.floor(Math.min(2, block.height * scale * 0.12)));
  const boundedX = Math.min(canvas.width - 1, sampleX + insetX);
  const boundedY = Math.min(canvas.height - 1, sampleY + insetY);
  const sampleWidth = Math.max(
    1,
    Math.min(canvas.width - boundedX, Math.ceil(block.width * scale) - insetX * 2),
  );
  const sampleHeight = Math.max(
    1,
    Math.min(canvas.height - boundedY, Math.ceil(block.height * scale) - insetY * 2),
  );

  if (sampleWidth <= 0 || sampleHeight <= 0) return undefined;

  const { data } = context.getImageData(boundedX, boundedY, sampleWidth, sampleHeight);
  const candidates: Array<{
    r: number;
    g: number;
    b: number;
    alpha: number;
    darkness: number;
  }> = [];

  for (let index = 0; index < data.length; index += 4) {
    const alpha = data[index + 3] / 255;
    if (alpha <= 0.15) continue;

    const r = data[index];
    const g = data[index + 1];
    const b = data[index + 2];
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const darkness = Math.max(0, 255 - luminance);

    if (darkness < 55) continue;
    candidates.push({ r, g, b, alpha, darkness });
  }

  if (candidates.length === 0) return undefined;

  candidates.sort((a, b) => {
    const aScore = a.darkness * (1 + a.alpha);
    const bScore = b.darkness * (1 + b.alpha);
    return bScore - aScore;
  });

  const strongestCount = Math.max(1, Math.min(candidates.length, Math.ceil(candidates.length * 0.12)));
  const strongest = candidates.slice(0, strongestCount);
  let red = 0;
  let green = 0;
  let blue = 0;
  let weightTotal = 0;

  strongest.forEach((candidate) => {
    const weight = candidate.darkness * candidate.darkness * candidate.alpha;
    red += candidate.r * weight;
    green += candidate.g * weight;
    blue += candidate.b * weight;
    weightTotal += weight;
  });

  if (weightTotal === 0) return undefined;

  const avgR = red / weightTotal;
  const avgG = green / weightTotal;
  const avgB = blue / weightTotal;
  const maxChannel = Math.max(avgR, avgG, avgB);
  const minChannel = Math.min(avgR, avgG, avgB);
  const channelSpread = maxChannel - minChannel;
  const luminance = 0.2126 * avgR + 0.7152 * avgG + 0.0722 * avgB;

  if (luminance < 70 && channelSpread < 18) {
    return "rgb(0, 0, 0)";
  }

  return `rgb(${Math.round(avgR)}, ${Math.round(avgG)}, ${Math.round(avgB)})`;
}

function isSupportedBulletGlyph(value: string): boolean {
  return /^[•●▪◦◉]$/.test(value.trim());
}

function isBulletLikeSymbol(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length !== 1) return false;

  if (/^[•●▪◦◉■□▪▫◘·∙‣◾◽◆◇]$/.test(trimmed)) {
    return true;
  }

  const codePoint = trimmed.codePointAt(0) ?? 0;
  const isPrivateUse = codePoint >= 0xe000 && codePoint <= 0xf8ff;
  return isPrivateUse;
}

function isLikelyBulletFont(fontName: string, fontFamily: string): boolean {
  const combined = `${fontName} ${fontFamily}`.toLowerCase();
  return /(symbol|dingbat|wingding|zapf|awesome|icon|bullet)/.test(combined);
}

function getSafeBulletGlyph(value: string): string {
  const trimmed = value.trim();
  if (trimmed === "●" || trimmed === "◉") return "●";
  if (trimmed === "■" || trimmed === "◾" || trimmed === "◆") return "▪";
  if (trimmed === "▪") return "▪";
  if (trimmed === "◦") return "◦";
  return "•";
}

function normalizeBulletColor(value: string | undefined): string {
  if (!value) return "rgb(0, 0, 0)";
  const match = value.match(/rgb\s*\(\s*(\d+),\s*(\d+),\s*(\d+)\s*\)/i);
  if (!match) return "rgb(0, 0, 0)";
  const r = Number(match[1]);
  const g = Number(match[2]);
  const b = Number(match[3]);
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const maxChannel = Math.max(r, g, b);
  const minChannel = Math.min(r, g, b);
  if (luminance < 110 && maxChannel - minChannel < 28) {
    return "rgb(0, 0, 0)";
  }
  return value;
}

function groupItemsIntoLines(
  viewport: { transform: number[]; width: number; height: number },
  items: PdfTextItem[],
  styles: Record<string, { fontFamily?: string }>,
): LineGroup[] {
  const sorted = sortPdfItems(items).filter((item) => String(item.str ?? "").trim().length > 0);
  const lines: Array<{
    y: number;
    fragments: Array<{
      x: number;
      y: number;
      width: number;
      height: number;
      text: string;
      fontSize: number;
      fontFamily: string;
      fontName: string;
      fontWeight: number;
      fontStyle: "normal" | "italic";
    }>;
  }> = [];

  sorted.forEach((item) => {
    const text = String(item.str ?? "").replace(/\s+/g, " ").trim();
    if (!text) return;

    const rect = toViewportRect(viewport, item);
    const style = styles[item.fontName ?? ""];
    const traits = inferFontTraits(String(item.fontName ?? "unknown"), style?.fontFamily ?? "sans-serif");
    const fragment: LineGroup = {
      ...rect,
      text,
      fontName: String(item.fontName ?? "unknown"),
      fontFamily: style?.fontFamily ?? "sans-serif",
      fontWeight: traits.fontWeight,
      fontStyle: traits.fontStyle,
    };

    const line = lines.find((candidate) => Math.abs(candidate.y - fragment.y) <= Math.max(6, fragment.fontSize * 0.45));
    if (line) {
      line.fragments.push(fragment);
    } else {
      lines.push({ y: fragment.y, fragments: [fragment] });
    }
  });

  return lines
    .map((line) => {
      const fragments = line.fragments.sort((a, b) => a.x - b.x);
      const first = fragments[0];
      const last = fragments[fragments.length - 1];
      const minX = Math.min(...fragments.map((frag) => frag.x));
      const minY = Math.min(...fragments.map((frag) => frag.y));
      const maxX = Math.max(...fragments.map((frag) => frag.x + frag.width), last.x + last.width);
      const maxY = Math.max(...fragments.map((frag) => frag.y + frag.height));

      return {
        x: minX,
        y: minY,
        width: maxX - minX,
        height: maxY - minY,
        fontSize: Math.round(fragments.reduce((sum, frag) => sum + frag.fontSize, 0) / fragments.length),
        fontFamily: first.fontFamily,
        fontName: first.fontName,
        fontWeight: fragments.some((frag) => frag.fontWeight >= 600) ? 700 : 400,
        fontStyle: fragments.some((frag) => frag.fontStyle === "italic") ? "italic" : "normal",
        text: fragments.map((frag) => frag.text).join(" ").replace(/\s{2,}/g, " ").trim(),
      } satisfies LineGroup;
    })
    .filter((line) => line.text.length > 0)
    .sort((a, b) => {
      if (Math.abs(a.y - b.y) > 2) return a.y - b.y;
      return a.x - b.x;
    });
}

function buildRawTextItems(
  pageIndex: number,
  viewport: { transform: number[]; width: number; height: number },
  items: PdfTextItem[],
  styles: Record<string, { fontFamily?: string }>,
  canvas: HTMLCanvasElement | undefined,
  scale: number,
): CvTemplateRawTextItem[] {
  const sortedItems = sortPdfItems(items)
    .filter((item) => String(item.str ?? "").length > 0)
    .map((item, itemIndex) => {
      const rect = toViewportRect(viewport, item);
      const fontName = String(item.fontName ?? "unknown");
      const style = styles[fontName];
      const fontFamily = style?.fontFamily ?? "sans-serif";
      const traits = inferFontTraits(fontName, fontFamily);
      const rawText = String(item.str ?? "");
      const sampledColor =
        estimateTextColorFromCanvas(canvas, rect, scale) ?? "rgb(0, 0, 0)";

      return {
        id: `p${pageIndex + 1}-raw-${itemIndex + 1}`,
        pageIndex,
        str: rawText,
        renderText: rawText,
        originalStr: rawText,
        transform: [...item.transform],
        viewportTransform: [...viewport.transform],
        x: rect.x,
        y: rect.y,
        baselineY: rect.baselineY,
        width: rect.width,
        height: rect.height,
        fontSize: rect.fontSize,
        lineHeightPx: rect.lineHeightPx,
        fontFamily,
        fontName,
        fontWeight: traits.fontWeight,
        fontStyle: traits.fontStyle,
        dir: item.dir,
        hasEOL: item.hasEOL,
        ascent: item.ascent,
        descent: item.descent,
        vertical: item.vertical,
        textColor: sampledColor,
      } satisfies CvTemplateRawTextItem;
    });

  return sortedItems.map((item, index) => {
    const sameLineFollower = sortedItems.find((candidate, candidateIndex) => {
      if (candidateIndex <= index) return false;
      return (
        Math.abs(candidate.baselineY - item.baselineY) <= Math.max(3, item.fontSize * 0.2) &&
        candidate.x > item.x &&
        candidate.str.trim().length > 0
      );
    });

    const nearTextFollower =
      sameLineFollower &&
      sameLineFollower.x - item.x <= Math.max(item.fontSize * 5, 48);

    const isBulletMarker =
      nearTextFollower &&
      (
        isSupportedBulletGlyph(item.str) ||
        (
          isBulletLikeSymbol(item.str) &&
          (
            isLikelyBulletFont(item.fontName, item.fontFamily) ||
            item.width <= Math.max(item.fontSize * 1.6, 18)
          )
        )
      );

    if (!isBulletMarker) {
      return item;
    }

    const safeBulletGlyph = getSafeBulletGlyph(item.str);
    const bulletYOffset = Math.round(item.fontSize * 0.03);

    return {
      ...item,
      y: item.y + bulletYOffset,
      renderText: safeBulletGlyph,
      isBulletMarker: true,
      bulletColor: normalizeBulletColor(item.textColor),
      bulletFontSize: Math.max(item.fontSize, Math.round(item.fontSize * 1.02)),
      bulletFontWeight: Math.max(400, item.fontWeight),
      bulletTextX: sameLineFollower?.x,
    };
  });
}

function rgbFromAverages(red: number, green: number, blue: number, count: number): string {
  return `rgb(${Math.round(red / Math.max(count, 1))}, ${Math.round(green / Math.max(count, 1))}, ${Math.round(blue / Math.max(count, 1))})`;
}

function detectPageShapes(
  canvas: HTMLCanvasElement | undefined,
  scale: number,
  pageIndex: number,
  rawTextItems: CvTemplateRawTextItem[],
): CvTemplateShape[] {
  if (!canvas) return [];

  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return [];

  const { data, width, height } = context.getImageData(0, 0, canvas.width, canvas.height);
  const darkness = new Float32Array(width * height);
  const alpha = new Float32Array(width * height);

  for (let index = 0, pixel = 0; index < data.length; index += 4, pixel += 1) {
    const a = data[index + 3] / 255;
    const luminance =
      0.2126 * data[index] +
      0.7152 * data[index + 1] +
      0.0722 * data[index + 2];
    darkness[pixel] = 255 - luminance;
    alpha[pixel] = a;
  }

  const minHorizontalLength = Math.max(24, Math.floor(width * 0.08));
  const minVerticalLength = Math.max(48, Math.floor(height * 0.08));
  const maxThickness = Math.max(2, Math.ceil(8 * scale));
  const darkThreshold = 75;
  const shapes: CvTemplateShape[] = [];
  const textMask = new Uint8Array(width * height);

  rawTextItems.forEach((item) => {
    const x0 = Math.max(0, Math.floor(item.x * scale) - 1);
    const y0 = Math.max(0, Math.floor(item.y * scale) - 1);
    const x1 = Math.min(width, Math.ceil((item.x + item.width) * scale) + 1);
    const y1 = Math.min(height, Math.ceil((item.y + item.height) * scale) + 1);
    const underlineAllowance = Math.max(1, Math.min(3, Math.round(item.height * scale * 0.18)));
    const maskBottom = Math.max(y0, y1 - underlineAllowance);

    for (let y = y0; y < maskBottom; y += 1) {
      for (let x = x0; x < x1; x += 1) {
        textMask[y * width + x] = 1;
      }
    }
  });

  const sampleColor = (x0: number, y0: number, w: number, h: number) => {
    let red = 0;
    let green = 0;
    let blue = 0;
    let count = 0;

    for (let y = y0; y < y0 + h; y += 1) {
      for (let x = x0; x < x0 + w; x += 1) {
        const pixelIndex = (y * width + x) * 4;
        if ((data[pixelIndex + 3] ?? 0) < 80) continue;
        red += data[pixelIndex] ?? 0;
        green += data[pixelIndex + 1] ?? 0;
        blue += data[pixelIndex + 2] ?? 0;
        count += 1;
      }
    }

    return rgbFromAverages(red, green, blue, count);
  };

  const isDarkPixel = (x: number, y: number, ignoreMask = false): boolean => {
    if (x < 0 || x >= width || y < 0 || y >= height) return false;
    const pixelIndex = y * width + x;
    if (!ignoreMask && textMask[pixelIndex] !== 0) return false;
    return alpha[pixelIndex] > 0.55 && darkness[pixelIndex] >= darkThreshold;
  };

  for (let y = 0; y < height; y += 1) {
    let segmentStart = -1;
    let darkPixels = 0;

    for (let x = 0; x <= width; x += 1) {
      const pixelIndex = y * width + x;
      const active =
        x < width &&
        textMask[pixelIndex] === 0 &&
        alpha[pixelIndex] > 0.55 &&
        darkness[pixelIndex] >= darkThreshold;

      if (active) {
        if (segmentStart === -1) {
          segmentStart = x;
          darkPixels = 0;
        }
        darkPixels += 1;
        continue;
      }

      if (segmentStart !== -1) {
        const segmentWidth = x - segmentStart;
        if (segmentWidth >= minHorizontalLength && darkPixels / segmentWidth >= 0.58) {
          let thickness = 1;
          while (
            y + thickness < height &&
            thickness < maxThickness
          ) {
            let rowDarkPixels = 0;
            for (let sampleX = segmentStart; sampleX < x; sampleX += 1) {
              const rowPixelIndex = (y + thickness) * width + sampleX;
              if (
                textMask[rowPixelIndex] === 0 &&
                alpha[rowPixelIndex] > 0.55 &&
                darkness[rowPixelIndex] >= darkThreshold
              ) {
                rowDarkPixels += 1;
              }
            }
            if (rowDarkPixels / segmentWidth < 0.4) break;
            thickness += 1;
          }

          shapes.push({
            id: `p${pageIndex + 1}-shape-h-${shapes.length + 1}`,
            pageIndex,
            kind: thickness > Math.ceil(3 * scale) ? "rect" : "line",
            x: segmentStart / scale,
            y: y / scale,
            width: segmentWidth / scale,
            height: thickness / scale,
            color: sampleColor(segmentStart, y, segmentWidth, thickness),
            opacity: 1,
          });
          y += Math.max(0, thickness - 1);
          break;
        }

        segmentStart = -1;
        darkPixels = 0;
      }
    }
  }

  rawTextItems.forEach((item) => {
    if (item.isBulletMarker) return;
    if (item.width * scale < 18) return;

    const x0 = Math.max(0, Math.floor(item.x * scale));
    const x1 = Math.min(width, Math.ceil((item.x + item.width) * scale));
    const baseline = Math.max(0, Math.min(height - 1, Math.round(item.baselineY * scale)));
    const searchStart = Math.max(0, baseline);
    const searchEnd = Math.min(height - 1, baseline + Math.max(2, Math.round(item.fontSize * scale * 0.32)));
    let bestRow = -1;
    let bestCoverage = 0;

    for (let y = searchStart; y <= searchEnd; y += 1) {
      let darkPixels = 0;
      for (let x = x0; x < x1; x += 1) {
        if (isDarkPixel(x, y, true)) {
          darkPixels += 1;
        }
      }

      const coverage = darkPixels / Math.max(1, x1 - x0);
      if (coverage > bestCoverage) {
        bestCoverage = coverage;
        bestRow = y;
      }
    }

    if (bestRow === -1 || bestCoverage < 0.32) return;

    let bestStart = -1;
    let bestEnd = -1;
    let segmentStart = -1;

    for (let x = x0; x <= x1; x += 1) {
      const active = x < x1 && isDarkPixel(x, bestRow, true);
      if (active) {
        if (segmentStart === -1) segmentStart = x;
        continue;
      }

      if (segmentStart !== -1) {
        if (x - segmentStart > bestEnd - bestStart) {
          bestStart = segmentStart;
          bestEnd = x;
        }
        segmentStart = -1;
      }
    }

    const underlineWidth = bestEnd - bestStart;
    if (bestStart === -1 || underlineWidth < Math.max(12, Math.round((x1 - x0) * 0.45))) return;

    let thickness = 1;
    while (bestRow + thickness < height && thickness < Math.max(2, Math.ceil(3 * scale))) {
      let rowDarkPixels = 0;
      for (let x = bestStart; x < bestEnd; x += 1) {
        if (isDarkPixel(x, bestRow + thickness, true)) {
          rowDarkPixels += 1;
        }
      }
      if (rowDarkPixels / Math.max(1, underlineWidth) < 0.28) break;
      thickness += 1;
    }

    shapes.push({
      id: `p${pageIndex + 1}-shape-u-${shapes.length + 1}`,
      pageIndex,
      kind: "line",
      x: bestStart / scale,
      y: bestRow / scale,
      width: underlineWidth / scale,
      height: Math.max(1 / scale, thickness / scale),
      color: sampleColor(bestStart, bestRow, underlineWidth, thickness),
      opacity: 1,
    });
  });

  for (let x = 0; x < width; x += 1) {
    let segmentStart = -1;
    let darkPixels = 0;

    for (let y = 0; y <= height; y += 1) {
      const pixelIndex = y * width + x;
      const active =
        y < height &&
        textMask[pixelIndex] === 0 &&
        alpha[pixelIndex] > 0.6 &&
        darkness[pixelIndex] >= darkThreshold;

      if (active) {
        if (segmentStart === -1) {
          segmentStart = y;
          darkPixels = 0;
        }
        darkPixels += 1;
        continue;
      }

      if (segmentStart !== -1) {
        const segmentHeight = y - segmentStart;
        if (segmentHeight >= minVerticalLength && darkPixels / segmentHeight >= 0.8) {
          let trimmedStart = segmentStart;
          let trimmedEnd = y;

          while (trimmedStart < trimmedEnd) {
            let rowDarkPixels = 0;
            for (let sampleX = x; sampleX < Math.min(width, x + maxThickness); sampleX += 1) {
              const rowPixelIndex = trimmedStart * width + sampleX;
              if (
                textMask[rowPixelIndex] === 0 &&
                alpha[rowPixelIndex] > 0.6 &&
                darkness[rowPixelIndex] >= darkThreshold
              ) {
                rowDarkPixels += 1;
              }
            }
            if (rowDarkPixels > 0) break;
            trimmedStart += 1;
          }

          while (trimmedEnd > trimmedStart) {
            let rowDarkPixels = 0;
            for (let sampleX = x; sampleX < Math.min(width, x + maxThickness); sampleX += 1) {
              const rowPixelIndex = (trimmedEnd - 1) * width + sampleX;
              if (
                textMask[rowPixelIndex] === 0 &&
                alpha[rowPixelIndex] > 0.6 &&
                darkness[rowPixelIndex] >= darkThreshold
              ) {
                rowDarkPixels += 1;
              }
            }
            if (rowDarkPixels > 0) break;
            trimmedEnd -= 1;
          }

          const adjustedSegmentHeight = Math.max(1, trimmedEnd - trimmedStart);
          let thickness = 1;
          while (
            x + thickness < width &&
            thickness < maxThickness
          ) {
            let columnDarkPixels = 0;
            for (let sampleY = trimmedStart; sampleY < trimmedEnd; sampleY += 1) {
              const columnPixelIndex = sampleY * width + (x + thickness);
              if (
                textMask[columnPixelIndex] === 0 &&
                alpha[columnPixelIndex] > 0.6 &&
                darkness[columnPixelIndex] >= darkThreshold
              ) {
                columnDarkPixels += 1;
              }
            }
            if (columnDarkPixels / adjustedSegmentHeight < 0.58) break;
            thickness += 1;
          }

          shapes.push({
            id: `p${pageIndex + 1}-shape-v-${shapes.length + 1}`,
            pageIndex,
            kind: thickness > Math.ceil(3 * scale) ? "rect" : "line",
            x: x / scale,
            y: trimmedStart / scale,
            width: thickness / scale,
            height: adjustedSegmentHeight / scale,
            color: sampleColor(x, trimmedStart, thickness, adjustedSegmentHeight),
            opacity: 1,
          });
          x += Math.max(0, thickness - 1);
          break;
        }

        segmentStart = -1;
        darkPixels = 0;
      }
    }
  }

  return shapes.filter((shape, index) => {
    return !shapes.some((other, otherIndex) => {
      if (otherIndex === index) return false;
      const overlaps =
        Math.abs(other.x - shape.x) <= 1 &&
        Math.abs(other.y - shape.y) <= 1 &&
        Math.abs(other.width - shape.width) <= 1 &&
        Math.abs(other.height - shape.height) <= 1;
      return overlaps && otherIndex < index;
    });
  });
}

function groupBySection(blocks: CvTemplateTextBlock[]): Record<string, string> {
  const grouped: Record<string, string[]> = {};

  blocks.forEach((block) => {
    if (!grouped[block.sectionKey]) {
      grouped[block.sectionKey] = [];
    }
    grouped[block.sectionKey].push(block.text);
  });

  return Object.fromEntries(
    Object.entries(grouped).map(([key, values]) => [
      key,
      values
        .join("\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim(),
    ]),
  );
}

function inferBlockKind(text: string, fontWeight: number, fontSize: number): CvTemplateBlockKind {
  const trimmed = text.trim();
  if (!trimmed) return "paragraph";

  if (/^[•▪◦◉●\-–]\s+/.test(trimmed)) {
    return "bullet";
  }

  if (
    maybeSectionHeading(trimmed) ||
    (trimmed.length <= 40 && fontWeight >= 600 && /^[A-Z0-9\s/&().,-]+$/.test(trimmed))
  ) {
    return "heading";
  }

  if (/@|https?:\/\/|www\.|\+?\d[\d\s().-]{6,}/.test(trimmed) || fontSize <= 10) {
    return "meta";
  }

  return "paragraph";
}

function inferTextAlign(line: LineGroup, pageWidth: number): "left" | "center" | "right" {
  const rightEdge = line.x + line.width;
  const center = line.x + line.width / 2;
  const pageCenter = pageWidth / 2;

  if (Math.abs(center - pageCenter) <= Math.max(16, pageWidth * 0.04) && line.width < pageWidth * 0.7) {
    return "center";
  }

  if (rightEdge >= pageWidth * 0.92) {
    return "right";
  }

  return "left";
}

function inferColumns(pageIndex: number, lines: LineGroup[], pageWidth: number): ColumnCluster[] {
  const threshold = Math.max(42, Math.round(pageWidth * 0.08));
  const sorted = [...lines].sort((a, b) => a.x - b.x);
  const columns: ColumnCluster[] = [];

  sorted.forEach((line) => {
    const existing = columns.find((column) => Math.abs(column.x - line.x) <= threshold);
    if (!existing) {
      columns.push({
        id: `column-${pageIndex + 1}-${columns.length + 1}`,
        index: columns.length,
        x: line.x,
        width: line.width,
      });
      return;
    }

    existing.x = Math.min(existing.x, line.x);
    existing.width = Math.max(existing.width, line.x + line.width - existing.x);
  });

  return columns
    .sort((a, b) => a.x - b.x)
    .map((column, index) => ({
      ...column,
      index,
      id: `column-${index + 1}`,
    }));
}

function findColumnForLine(line: LineGroup, columns: ColumnCluster[]): ColumnCluster {
  return (
    columns.reduce<ColumnCluster | null>((best, column) => {
      if (!best) return column;
      return Math.abs(column.x - line.x) < Math.abs(best.x - line.x) ? column : best;
    }, null) ?? {
      id: "column-1",
      index: 0,
      x: line.x,
      width: line.width,
    }
  );
}

function inferBulletIndent(text: string, lineX: number, columnX: number): number | undefined {
  if (!/^[•▪◦◉●\-–]\s+/.test(text.trim())) {
    return undefined;
  }

  return Math.max(0, lineX - columnX);
}

function finalizeFlowMetrics(blocks: CvTemplateTextBlock[]): CvTemplateTextBlock[] {
  let flowOrder = 0;

  const groups = new Map<string, CvTemplateTextBlock[]>();
  blocks.forEach((block) => {
    const key = `${block.pageIndex}:${block.columnId}:${block.sectionKey}`;
    const existing = groups.get(key) ?? [];
    existing.push(block);
    groups.set(key, existing);
  });

  groups.forEach((group) => {
    group.sort((a, b) => {
      if (a.y !== b.y) return a.y - b.y;
      return a.x - b.x;
    });

    group.forEach((block, index) => {
      const next = group[index + 1];
      const rawGap = next ? next.originalY - (block.originalY + block.originalHeight) : 0;
      block.flowOrder = flowOrder;
      block.inferredGapAfter = Math.max(0, Math.min(48, Math.round(rawGap)));
      flowOrder += 1;
    });
  });

  return blocks.sort((a, b) => a.readingOrder - b.readingOrder);
}

function buildNormalizedCvData(content: {
  sections: Record<string, string>;
}): NormalizedCvData {
  const summary = content.sections.summary ?? content.sections.profile ?? "";
  const skills = (content.sections.skills ?? "")
    .split(/[\n,•]/)
    .map((item) => item.trim())
    .filter(Boolean);

  return {
    personalInfo: {
      fullName: "",
      headline: "",
      email: "",
      phone: "",
      location: "",
      links: [],
    },
    summary,
    skills,
    experience: [],
    education: [],
    projects: [],
    certifications: [],
  };
}

export async function extractPdfTemplateAndContent(file: File): Promise<ParsedCvDocument> {
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;

  const pages = [];
  const allBlocks: CvTemplateTextBlock[] = [];
  let readingOrder = 0;
  let activeSection = "general";

  for (let pageIndex = 0; pageIndex < pdf.numPages; pageIndex += 1) {
    const page = await pdf.getPage(pageIndex + 1);
    const viewport = page.getViewport({ scale: 1.0 });
    const textContent = await page.getTextContent();
    const renderedPage = await renderPdfPageBackground(page);
    const styles = textContent.styles as Record<string, { fontFamily?: string }>;
    const rawTextItems = buildRawTextItems(
      pageIndex,
      viewport,
      textContent.items as PdfTextItem[],
      styles,
      renderedPage.canvas,
      renderedPage.scale,
    );
    const shapes = detectPageShapes(
      renderedPage.canvas,
      renderedPage.scale,
      pageIndex,
      rawTextItems,
    );
    const groupedLines = groupItemsIntoLines(viewport, textContent.items as PdfTextItem[], styles);
    const lines = resolveLineCollisions(dedupeNearDuplicateLines(groupedLines));

    const columns = inferColumns(pageIndex, lines, viewport.width);
    const blocks: CvTemplateTextBlock[] = lines.map((line, blockIndex) => {
        const text = line.text;

        const detectedHeading = maybeSectionHeading(text);
        if (detectedHeading) {
          activeSection = detectedHeading;
        }

        const column = findColumnForLine(line, columns);
        const kind = inferBlockKind(text, line.fontWeight, line.fontSize);
        const lineHeight = 1.2;

        const block: CvTemplateTextBlock = {
          id: `p${pageIndex + 1}-b${blockIndex + 1}`,
          pageIndex,
          sectionKey: activeSection,
          columnId: column.id,
          columnIndex: column.index,
          columnKey: column.id,
          kind,
          text,
          x: line.x,
          y: line.y,
          width: line.width,
          height: line.height,
          originalX: line.x,
          originalY: line.y,
          originalWidth: line.width,
          originalHeight: line.height,
          fontSize: line.fontSize,
          lineHeight,
          letterSpacing: 0,
          fontFamily: line.fontFamily,
          fontName: line.fontName,
          fontWeight: line.fontWeight,
          fontStyle: line.fontStyle,
          textColor: estimateTextColorFromCanvas(renderedPage.canvas, line, renderedPage.scale) ?? "rgb(17, 24, 39)",
          readingOrder,
          flowOrder: -1,
          inferredGapAfter: 0,
          bulletIndent: inferBulletIndent(text, line.x, column.x),
          textAlign: inferTextAlign(line, viewport.width),
          whiteSpace: "pre-wrap",
        };

        readingOrder += 1;
        return block;
      });

    finalizeFlowMetrics(blocks);

    pages.push({
      index: pageIndex,
      width: viewport.width,
      height: viewport.height,
      backgroundImageUrl: renderedPage.dataUrl,
      rawTextItems,
      shapes,
      columns: columns.map((column) => ({
        id: column.id,
        index: column.index,
        x: column.x,
        width: column.width,
      })) satisfies CvTemplateColumn[],
      blocks,
    });

    allBlocks.push(...blocks);
  }

  const fullText = allBlocks
    .sort((a, b) => a.readingOrder - b.readingOrder)
    .map((block) => block.text)
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
const content = {
  fullText,
  sections: groupBySection(allBlocks),
  blocks: allBlocks,
};

const result: ParsedCvDocument = {
  template: {
    sourceFileName: file.name,
    pages,
    extractedAtIso: new Date().toISOString(),
  },
  content,
  normalized: buildNormalizedCvData(content),
};

///// Save to localStorage
try {
  localStorage.setItem("cvTemplate", JSON.stringify(result.template));
} catch (e) {
  console.warn("Could not save CV template to localStorage", e);
}

return result;
}

export async function extractJobDescriptionText(file: File): Promise<string> {
  const lower = file.name.toLowerCase();
  let text: string;

  if (lower.endsWith(".pdf")) {
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;

    const chunks: string[] = [];
    for (let i = 1; i <= pdf.numPages; i += 1) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const text = sortPdfItems(textContent.items as PdfTextItem[])
        .map((item) => String(item.str ?? "").trim())
        .filter(Boolean)
        .join(" ");
      chunks.push(text);
    }

    text = chunks.join("\n").replace(/\s{2,}/g, " ").trim();
  } else if (lower.endsWith(".docx")) {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    text = result.value.trim();
  } else {
    text = (await file.text()).trim();
  }

  // ✅ Save to localStorage
  try {
    localStorage.setItem("jobDescription", text);
  } catch (e) {
    console.warn("Could not save JD to localStorage", e);
  }

  return text;
}
