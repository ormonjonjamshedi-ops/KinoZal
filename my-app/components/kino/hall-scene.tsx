"use client";

import { Box, Minus, Plus, RotateCcw, RotateCw } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLocale } from "@/components/kino/locale-provider";
import { t } from "@/lib/kino/i18n";
import type { Hall, Tier } from "@/lib/kino/types";

const palettes = {
  vip: { light: "#b4bce3", upholstery: "#4d557a", shaded: "#242a46", seatWidth: 30, spacing: 42 },
  pro: { light: "#a2c8c2", upholstery: "#3d655f", shaded: "#203a3d", seatWidth: 26, spacing: 37 },
  standard: { light: "#acc9e0", upholstery: "#426582", shaded: "#233d55", seatWidth: 24, spacing: 34 },
} satisfies Record<Tier, { light: string; upholstery: string; shaded: string; seatWidth: number; spacing: number }>;

const defaultView = { angle: -18, pitch: 51, zoom: 1 };
const minimumZoom = 0.72;
const maximumZoom = 1.56;
const aisleWidth = 34;
const sideWidth = 29;
const rowStart = 94;
const rowSpacing = 34;

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export function HallScene({ hall }: { hall: Hall }) {
  const locale = useLocale();
  const viewport = useRef<HTMLDivElement>(null);
  const drag = useRef<{ pointer: number; x: number; y: number; angle: number; pitch: number } | null>(null);
  const currentZoom = useRef(defaultView.zoom);
  const helpId = useId();
  const [viewportSize, setViewportSize] = useState({ width: 360, height: 336 });
  const [view, setView] = useState(defaultView);

  const palette = palettes[hall.tier];
  const leftSeats = Math.ceil(hall.seatsPerRow / 2);
  const width = hall.seatsPerRow * palette.spacing + aisleWidth + sideWidth * 2;
  const depth = rowStart + hall.rows * rowSpacing + 16;
  const fitWidth = Math.max(viewportSize.width - 24, 1) / (width + depth * 0.48);
  const fitHeight = Math.max(viewportSize.height - 38, 1) / (depth * 0.68 + width * 0.24 + 65);
  const scale = Math.min(fitWidth, fitHeight, 1.36) * view.zoom;
  const centreAisle = sideWidth + leftSeats * palette.spacing;
  const fabric = `repeating-linear-gradient(94deg, #ffffff13 0 1px, transparent 1px 3px), linear-gradient(135deg, ${palette.upholstery}, ${palette.shaded})`;

  const zoom = useCallback((amount: number) => {
    const next = clamp(currentZoom.current + amount, minimumZoom, maximumZoom);
    if (next === currentZoom.current) return false;
    currentZoom.current = next;
    setView((current) => ({ ...current, zoom: next }));
    return true;
  }, []);

  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setViewportSize({ width, height });
    });
    observer.observe(element);

    function handleWheel(event: WheelEvent) {
      if (event.ctrlKey || event.metaKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 320 : 1;
      if (zoom(clamp(-event.deltaY * unit * 0.0018, -0.16, 0.16))) event.preventDefault();
    }

    element.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      observer.disconnect();
      element.removeEventListener("wheel", handleWheel);
    };
  }, [zoom]);

  function rotate(degrees: number) {
    setView((current) => ({ ...current, angle: current.angle + degrees }));
  }

  function tilt(degrees: number) {
    setView((current) => ({ ...current, pitch: clamp(current.pitch + degrees, 31, 72) }));
  }

  function resetView() {
    currentZoom.current = defaultView.zoom;
    setView(defaultView);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    switch (event.key) {
      case "ArrowLeft": rotate(-14); break;
      case "ArrowRight": rotate(14); break;
      case "ArrowUp": tilt(-6); break;
      case "ArrowDown": tilt(6); break;
      case "+":
      case "=": zoom(0.14); break;
      case "-": zoom(-0.14); break;
      case "Home": resetView(); break;
      default: return;
    }
    event.preventDefault();
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || drag.current) return;
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { pointer: event.pointerId, x: event.clientX, y: event.clientY, angle: view.angle, pitch: view.pitch };
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (!start || start.pointer !== event.pointerId) return;
    setView((current) => ({
      ...current,
      angle: start.angle + (event.clientX - start.x) * 0.42,
      pitch: clamp(start.pitch + (event.clientY - start.y) * 0.21, 31, 72),
    }));
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.pointer === event.pointerId) drag.current = null;
  }

  const viewLabel = t(locale, "Нақшаи 3D-и зал", "Трёхмерная схема зала", "Interactive 3D hall view");

  return (
    <Card className="gap-0 overflow-hidden rounded-[1.65rem] border border-white/12 bg-[#101620] py-0 ring-0">
      <CardContent className="px-0">
        <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2.5 border-b border-white/10 bg-background/55 p-3 sm:p-4">
          <div className="flex items-start gap-2.5">
            <Box aria-hidden="true" className="mt-0.5 size-4 shrink-0" style={{ color: palette.light }} />
            <p id={helpId} className="text-sm text-muted-foreground">
              {t(locale, "Кашед, то гардонед. Бо чархак наздик ё дур кунед.", "Перетащите, чтобы повернуть. Колесо меняет масштаб.", "Drag to turn. Scroll to zoom.")}
              <span className="sr-only"> {t(locale, "Тирчаҳо, + ва − низ кор мекунанд.", "Также работают стрелки, + и −.", "Arrow keys, + and − also work.")}</span>
            </p>
          </div>
          <div role="group" aria-label={t(locale, "Идораи нақшаи 3D", "Управление 3D-схемой", "3D view controls")} className="flex flex-wrap items-center gap-1.5">
            <Button type="button" variant="outline" size="icon-lg" onClick={() => rotate(-18)} aria-label={t(locale, "Ба чап гардондан", "Повернуть влево", "Rotate left")}>
              <RotateCcw aria-hidden="true" />
            </Button>
            <Button type="button" variant="outline" size="icon-lg" onClick={() => rotate(18)} aria-label={t(locale, "Ба рост гардондан", "Повернуть вправо", "Rotate right")}>
              <RotateCw aria-hidden="true" />
            </Button>
            <Button type="button" variant="outline" size="icon-lg" onClick={() => zoom(-0.14)} disabled={view.zoom <= minimumZoom} aria-label={t(locale, "Дур кардан", "Уменьшить", "Zoom out")}>
              <Minus aria-hidden="true" />
            </Button>
            <Button type="button" variant="outline" size="icon-lg" onClick={() => zoom(0.14)} disabled={view.zoom >= maximumZoom} aria-label={t(locale, "Наздик кардан", "Увеличить", "Zoom in")}>
              <Plus aria-hidden="true" />
            </Button>
            <Button type="button" variant="ghost" size="lg" onClick={resetView} className="px-3 text-sm text-muted-foreground">
              {t(locale, "Намуди аввал", "Исходный вид", "Reset view")}
            </Button>
          </div>
        </div>

        <div
          ref={viewport}
          tabIndex={0}
          role="group"
          aria-label={viewLabel}
          aria-describedby={helpId}
          onKeyDown={handleKeyDown}
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onLostPointerCapture={endDrag}
          className="relative isolate min-h-[21rem] touch-pan-y cursor-grab overflow-hidden outline-none select-none [perspective:1100px] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset active:cursor-grabbing sm:min-h-[25rem] lg:min-h-[28rem]"
          style={{ background: `radial-gradient(ellipse at 47% 34%, ${palette.light}23, transparent 60%), radial-gradient(ellipse at 50% 115%, #313d52, #111723 74%)` }}
        >
          <div
            aria-hidden="true"
            data-hall-model={hall.id}
            className="pointer-events-none absolute top-[55%] left-1/2 [transform-style:preserve-3d]"
            style={{ width, height: depth, transform: `translate(-50%, -50%) scale(${scale}) rotateX(${view.pitch}deg) rotateZ(${view.angle}deg)` }}
          >
            <div className="absolute inset-0 rounded-[10px] border border-white/20 [background:repeating-linear-gradient(94deg,#bac7d510_0_1px,transparent_1px_4px),linear-gradient(145deg,#323b4d,#1b2534)] shadow-[0_24px_44px_#0009]" />
            <div className="absolute inset-x-0 bottom-0 h-4 origin-bottom rounded-b-md bg-linear-to-t from-[#18202d] to-[#30394a]" style={{ transform: "rotateX(90deg)" }} />
            <div className="absolute inset-y-0 left-0 w-5 origin-left border-y border-white/12 bg-linear-to-r from-[#354053] to-[#1a2432]" style={{ transform: "rotateY(-90deg)" }} />
            <div className="absolute inset-y-0 right-0 w-5 origin-right border-y border-white/12 bg-linear-to-l from-[#354053] to-[#1a2432]" style={{ transform: "rotateY(90deg)" }} />
            <div className="absolute inset-x-5 top-3 h-[58px] rounded-md border border-white/15 [background:repeating-linear-gradient(0deg,#b7c5d11c_0_1px,transparent_1px_6px),linear-gradient(145deg,#475467,#232d3c)] shadow-[inset_0_-5px_#19222e]" />
            <div className="absolute top-[-68px] left-1/2 h-[91px] w-[86%] -translate-x-1/2 origin-bottom rounded-t-lg border border-white/20 p-[7px] shadow-lg [background:repeating-linear-gradient(90deg,#647082_0_2px,#242e3e_2px_8px)]" style={{ transform: "rotateX(-90deg)" }}>
              <div className="absolute inset-x-[11%] inset-y-2 rounded-[2px] border-[4px] border-[#131d29] bg-[radial-gradient(ellipse_at_48%_42%,#d4e0ed,#99adbf_73%,#8295a8)] shadow-[0_0_17px_#becfe055,inset_0_0_10px_#42566d80]" />
              <div className="absolute top-[35%] bottom-[16%] left-[3%] w-[5%] rounded-sm border border-white/10 bg-[#19232e] shadow-[inset_0_0_7px_#0008]" />
              <div className="absolute top-[35%] right-[3%] bottom-[16%] w-[5%] rounded-sm border border-white/10 bg-[#19232e] shadow-[inset_0_0_7px_#0008]" />
            </div>
            <div className="absolute inset-x-7 top-[76px] h-px bg-white/25" />

            {Array.from({ length: hall.rows }, (_, row) => (
              <div key={row} className="absolute inset-x-0 h-8 [transform-style:preserve-3d]" style={{ top: rowStart + row * rowSpacing, transform: `translateZ(${row * 4}px)` }}>
                <div className="absolute inset-x-2 top-0 h-full rounded-[3px] border-t border-white/14 [background:repeating-linear-gradient(87deg,#bccbda0d_0_1px,transparent_1px_3px),linear-gradient(#363e50,#293144)]" />
                <div className="absolute inset-x-2 top-0 h-[5px] origin-top bg-[#151c29]" style={{ transform: "rotateX(-90deg)" }} />
                <div className="absolute inset-y-px border-x border-white/11 bg-[#252e3a]" style={{ left: centreAisle + 3, width: aisleWidth - 6 }} />
                <span className="absolute top-1 h-0.5 w-3 bg-[#c2b9a5]/60" style={{ left: centreAisle + (aisleWidth - 12) / 2 }} />
                <span className="absolute top-3 left-4 size-1 rounded-full bg-[#dcd2ba]/60" />
                <span className="absolute top-3 right-4 size-1 rounded-full bg-[#dcd2ba]/60" />
                {Array.from({ length: hall.seatsPerRow }, (_, seat) => (
                  <div
                    key={seat}
                    data-hall-seat=""
                    className="absolute top-[3px] h-[23px] [transform-style:preserve-3d]"
                    style={{ width: palette.seatWidth, left: sideWidth + (palette.spacing - palette.seatWidth) / 2 + seat * palette.spacing + (seat >= leftSeats ? aisleWidth : 0) }}
                  >
                    <div className="absolute inset-x-[4px] bottom-0 h-[19px] rounded-[5px] bg-black/45 shadow-sm" />
                    <div className="absolute inset-x-[3px] bottom-0 h-[18px] rounded-[5px] border border-white/19 shadow-[inset_0_1px_#ffffff23]" style={{ background: fabric, transform: "translateZ(6px)" }} />
                    <div className="absolute inset-x-[2px] bottom-0 h-[19px] origin-bottom rounded-t-[5px] shadow-sm" style={{ background: palette.shaded, transform: "translate3d(0, 2.5px, 6px) rotateX(-96deg)" }} />
                    <div className="absolute inset-x-[2px] bottom-0 h-[19px] origin-bottom rounded-t-[5px] border border-white/22 shadow-sm" style={{ background: fabric, transform: "translateZ(6px) rotateX(-96deg)" }}>
                      <span className="absolute inset-x-[2px] top-[6px] border-t border-white/18" />
                    </div>
                    <div className="absolute bottom-0 left-0 h-[17px] w-[4px] rounded-sm border border-white/12" style={{ background: palette.shaded, transform: "translateZ(9px)" }} />
                    <div className="absolute right-0 bottom-0 h-[17px] w-[4px] rounded-sm border border-white/12" style={{ background: palette.shaded, transform: "translateZ(9px)" }} />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
