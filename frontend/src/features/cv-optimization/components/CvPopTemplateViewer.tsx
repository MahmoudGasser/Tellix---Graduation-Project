import { useEffect, useRef, useState } from "react";
import type {
  CvTemplateLayout,
  CvTemplateRawTextItem,
  CvTemplateShape,
  CvTemplateTextBlock,
} from "../types";

type CvPreviewMode = "generated" | "overlay" | "image";
type CvTextDebugMode = "normal" | "force-black" | "force-black-heavy";

interface CvPopTemplateViewerProps {
  template: CvTemplateLayout;
  title: string;
  mode?: CvPreviewMode;
  textDebugMode?: CvTextDebugMode;
  editable?: boolean;
  showTextOverlay?: boolean;
  showReferenceBackground?: boolean;
  onUpdateBlock?: (blockId: string, nextText: string) => void;
}

function parseRgb(value: string | undefined): { r: number; g: number; b: number } | null {
  if (!value) return null;
  const match = value.match(/rgb\s*\(\s*(\d+),\s*(\d+),\s*(\d+)\s*\)/i);
  if (!match) return null;
  return {
    r: Number(match[1]),
    g: Number(match[2]),
    b: Number(match[3]),
  };
}

function isNearBlack(value: string | undefined): boolean {
  const parsed = parseRgb(value);
  if (!parsed) return false;
  const maxChannel = Math.max(parsed.r, parsed.g, parsed.b);
  const minChannel = Math.min(parsed.r, parsed.g, parsed.b);
  const luminance = 0.2126 * parsed.r + 0.7152 * parsed.g + 0.0722 * parsed.b;
  return luminance < 80 && maxChannel - minChannel < 24;
}

function RawTextFragment({
  item,
  textDebugMode,
  debugIndex,
}: {
  item: CvTemplateRawTextItem;
  textDebugMode: CvTextDebugMode;
  debugIndex: number;
}) {
  const fontStack = item.fontFamily && item.fontFamily !== "sans-serif"
    ? `"${item.fontName}", "${item.fontFamily}", sans-serif`
    : `"${item.fontName}", sans-serif`;
  const nearBlack = isNearBlack(item.textColor);
  const forceBlack = textDebugMode !== "normal" && nearBlack;
  const heavierSample =
    textDebugMode === "force-black-heavy" &&
    nearBlack &&
    debugIndex % 8 === 0;
  const resolvedColor = forceBlack ? "rgb(0, 0, 0)" : item.textColor ?? "rgb(0, 0, 0)";
  const resolvedFontWeight = heavierSample
    ? Math.min(900, Math.max(600, item.fontWeight + 200))
    : item.fontWeight;

  return (
    <div
      style={{
        position: "absolute",
        left: item.x,
        top: item.y,
        width: Math.max(item.width, item.isBulletMarker ? item.fontSize : 1),
        minHeight: Math.max(item.height, 1),
        fontSize: item.fontSize,
        fontFamily: fontStack,
        fontWeight: resolvedFontWeight,
        fontStyle: item.fontStyle,
        lineHeight: `${item.lineHeightPx}px`,
        whiteSpace: "pre",
        color: resolvedColor,
        overflow: "visible",
        pointerEvents: "none",
        display: "flex",
        alignItems: item.isBulletMarker ? "center" : "flex-start",
        justifyContent: item.isBulletMarker ? "center" : "flex-start",
        textRendering: "geometricPrecision",
        WebkitFontSmoothing: "antialiased",
      }}
      data-raw-item-id={item.id}
      data-bullet-marker={item.isBulletMarker ? "true" : "false"}
      data-font-stack={fontStack}
      data-debug-mode={textDebugMode}
    >
      {item.renderText ?? item.str}
    </div>
  );
}

function BulletMarkerFragment({ item }: { item: CvTemplateRawTextItem }) {
  const bulletGlyph = item.renderText ?? "•";
  return (
    <div
      style={{
        position: "absolute",
        left: item.x,
        top: item.y,
        width: Math.max(item.width, item.bulletFontSize ?? item.fontSize),
        height: Math.max(item.height, item.lineHeightPx),
        fontSize: item.bulletFontSize ?? item.fontSize,
        lineHeight: `${item.lineHeightPx}px`,
        fontFamily: `"Segoe UI Symbol", "Arial Unicode MS", "Noto Sans Symbols", sans-serif`,
        fontWeight: item.bulletFontWeight ?? item.fontWeight,
        fontStyle: "normal",
        whiteSpace: "pre",
        color: item.bulletColor ?? item.textColor ?? "rgb(0, 0, 0)",
        overflow: "visible",
        pointerEvents: "none",
        textRendering: "geometricPrecision",
        WebkitFontSmoothing: "antialiased",
      }}
      data-raw-item-id={item.id}
      data-bullet-marker="true"
    >
      {bulletGlyph}
    </div>
  );
}

function ShapeFragment({ shape }: { shape: CvTemplateShape }) {
  return (
    <div
      style={{
        position: "absolute",
        left: shape.x,
        top: shape.y,
        width: Math.max(shape.width, 1),
        height: Math.max(shape.height, 1),
        backgroundColor: shape.color,
        opacity: shape.opacity,
        pointerEvents: "none",
      }}
      data-shape-id={shape.id}
    />
  );
}

function BlockFallback({ block }: { block: CvTemplateTextBlock }) {
  return (
    <div
      style={{
        position: "absolute",
        left: block.originalX,
        top: block.originalY,
        width: Math.max(block.originalWidth, 1),
        minHeight: Math.max(block.originalHeight, 1),
        fontSize: block.fontSize,
        fontFamily: block.fontFamily,
        fontWeight: block.fontWeight,
        fontStyle: block.fontStyle,
        lineHeight: `${Math.max(block.originalHeight, block.fontSize)}px`,
        letterSpacing: block.letterSpacing,
        whiteSpace: "pre-wrap",
        overflowWrap: "break-word",
        color: block.textColor ?? "rgb(17, 24, 39)",
        overflow: "visible",
        pointerEvents: "none",
        textAlign: block.textAlign,
      }}
      data-block-id={block.id}
    >
      {block.text}
    </div>
  );
}

function GeneratedPageLayer({
  page,
  textDebugMode,
}: {
  page: CvTemplateLayout["pages"][number];
  textDebugMode: CvTextDebugMode;
}) {
  const hasRawItems = Boolean(page.rawTextItems?.length);

  return (
    <>
      {page.shapes?.map((shape) => <ShapeFragment key={shape.id} shape={shape} />)}
      {hasRawItems
        ? page.rawTextItems?.map((item, index) => (
          item.isBulletMarker ? (
            <BulletMarkerFragment key={item.id} item={item} />
          ) : (
            <RawTextFragment
              key={item.id}
              item={item}
              textDebugMode={textDebugMode}
              debugIndex={index}
            />
          )
        ))
        : page.blocks.map((block) => <BlockFallback key={block.id} block={block} />)}
    </>
  );
}

export default function CvPopTemplateViewer({
  template,
  title,
  mode = "generated",
  textDebugMode = "normal",
}: CvPopTemplateViewerProps) {
  const showHeader = title.trim().length > 0;

  return (
    <div className="space-y-2">
      {showHeader && (
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-gray-900">{title}</h3>
          <span className="text-xs text-gray-500">
            {template.pages.length} page{template.pages.length > 1 ? "s" : ""}
          </span>
        </div>
      )}

      <div className="space-y-3 overflow-x-hidden">
        {template.pages.map((page) => (
          <PagePreview
            key={page.index}
            page={page}
            mode={mode}
            textDebugMode={textDebugMode}
          />
        ))}
      </div>
    </div>
  );
}

function PagePreview({
  page,
  mode,
  textDebugMode,
}: {
  page: CvTemplateLayout["pages"][number];
  mode: CvPreviewMode;
  textDebugMode: CvTextDebugMode;
}) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const pageRef = useRef<HTMLDivElement | null>(null);
  const [viewportWidth, setViewportWidth] = useState(0);

  useEffect(() => {
    const node = viewportRef.current;
    if (!node) return;

    const update = () => setViewportWidth(node.clientWidth);
    update();

    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (mode === "image") return;
    const node = pageRef.current;
    if (!node) return;

    const samples = Array.from(node.querySelectorAll<HTMLElement>("[data-raw-item-id]"))
      .slice(0, 12)
      .map((element) => {
        const computed = window.getComputedStyle(element);
        return {
          itemId: element.dataset.rawItemId,
          requested: element.dataset.fontStack,
          computed: computed.fontFamily,
          weight: computed.fontWeight,
          color: computed.color,
          text: (element.textContent ?? "").trim(),
        };
      });

    if (samples.length > 0) {
      console.groupCollapsed(`CV font diagnostics page ${page.index + 1} (${textDebugMode})`);
      console.table(samples);
      console.groupEnd();
    }
  }, [mode, page.index, textDebugMode]);

  const availableWidth = Math.max(1, viewportWidth - 2);
  const scale = Math.min(1, availableWidth / page.width);
  const scaledWidth = page.width * scale;
  const scaledHeight = page.height * scale;
  const showGenerated = mode !== "image";
  const showBackground = mode === "overlay" || mode === "image";

  return (
    <div className="w-full overflow-hidden">
      <div ref={viewportRef} className="w-full overflow-hidden">
        <div
          className="mx-auto"
          style={{
            width: scaledWidth,
            height: scaledHeight,
            overflow: "hidden",
          }}
        >
          <div
            ref={pageRef}
            className="relative bg-white shadow-sm"
            style={{
              width: page.width,
              height: page.height,
              transform: `scale(${scale})`,
              transformOrigin: "top left",
              overflow: "hidden",
            }}
          >
            {showGenerated && <GeneratedPageLayer page={page} textDebugMode={textDebugMode} />}
            {showBackground && page.backgroundImageUrl && (
              <img
                src={page.backgroundImageUrl}
                alt={`CV page ${page.index + 1}`}
                draggable={false}
                style={{
                  position: "absolute",
                  inset: 0,
                  width: page.width,
                  height: page.height,
                  objectFit: "fill",
                  pointerEvents: "none",
                  userSelect: "none",
                  opacity: mode === "overlay" ? 0.3 : 1,
                }}
              />
            )}
          </div>
        </div>
        <div className="mx-auto mt-2 overflow-hidden rounded-b-sm" style={{ width: scaledWidth }}>
          <div className="h-px bg-slate-300/90" />
          <div className="h-6 bg-slate-100/90" />
        </div>
      </div>
    </div>
  );
}
