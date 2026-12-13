'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Wifi, Battery, Signal } from 'lucide-react';

export type PreviewDevice = 'desktop' | 'tablet' | 'mobile';

interface ViewportPreviewFrameProps {
  device: PreviewDevice;
  children: ReactNode;
}

const DEVICE_WIDTHS: Record<PreviewDevice, number> = {
  desktop: 1240,
  tablet: 768,
  mobile: 390,
};

export default function ViewportPreviewFrame({
  device,
  children,
}: ViewportPreviewFrameProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [stageWidth, setStageWidth] = useState<number>(1000);
  const [contentHeight, setContentHeight] = useState<number>(960);

  const targetWidth = DEVICE_WIDTHS[device];

  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const updateWidth = () => {
      setStageWidth(stageEl.clientWidth);
    };
    updateWidth();

    const observer = new ResizeObserver(updateWidth);
    observer.observe(stageEl);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const contentEl = contentRef.current;
    if (!contentEl) return;

    const updateHeight = () => {
      setContentHeight(contentEl.scrollHeight);
    };
    updateHeight();

    const observer = new ResizeObserver(updateHeight);
    observer.observe(contentEl);
    return () => observer.disconnect();
  }, [device, children]);

  const available = Math.max(300, stageWidth - 24);
  const effectiveTargetWidth =
    device === 'desktop'
      ? Math.max(targetWidth, Math.min(1440, available))
      : targetWidth;
  const scale = Math.min(1, available / effectiveTargetWidth);
  const scaledWidth = Math.round(effectiveTargetWidth * scale);
  const scaledHeight = Math.max(480, Math.round(contentHeight * scale));
  const zoomPercent = Math.round(scale * 100);

  return (
    <div ref={stageRef} className="w-full overflow-x-hidden bg-[#E9F0F7] p-3">
      {/* Device Readout Bar */}
      <div className="mb-2.5 flex items-center justify-between font-mono text-[11px] text-ink-muted">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2 w-2 rounded-full bg-sky-jersey" />
          <span className="font-semibold uppercase text-ink">{device}</span>
          <span>·</span>
          <span>{effectiveTargetWidth}px viewport</span>
        </div>
        <span>{zoomPercent}% zoom</span>
      </div>

      {/* Device Frame (Full Width on Desktop, Centered on Tablet & Mobile) */}
      <div className={device === 'desktop' ? 'flex justify-start' : 'flex justify-center'}>
        <div
          style={{ width: `${scaledWidth}px` }}
          className={`overflow-hidden border bg-white shadow-lg transition-[width] duration-200 ${
            device === 'mobile'
              ? 'rounded-[32px] border-[6px] border-[#1E293B]'
              : device === 'tablet'
                ? 'rounded-[20px] border-[5px] border-[#1E293B]'
                : 'rounded-[8px] border-stone-rule'
          }`}
        >
          {/* Realistic Device Chrome Top Bar */}
          {device === 'desktop' && (
            <div className="flex items-center justify-between border-b border-stone-rule bg-[#F8FAFC] px-3 py-2">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
              </div>
              <div className="rounded bg-white px-6 py-0.5 font-mono text-[10px] text-ink-muted ring-1 ring-stone-rule">
                https://iqtools.com
              </div>
              <div className="w-10" />
            </div>
          )}

          {device === 'tablet' && (
            <div className="flex items-center justify-between border-b border-stone-rule bg-[#0F172A] px-4 py-1.5 text-[10px] font-medium text-white">
              <span>9:41</span>
              <span className="font-mono text-slate-300">iqtools.com</span>
              <div className="flex items-center gap-1.5">
                <Wifi className="h-3 w-3" aria-hidden="true" />
                <Battery className="h-3.5 w-3.5" aria-hidden="true" />
              </div>
            </div>
          )}

          {device === 'mobile' && (
            <div className="flex items-center justify-between bg-[#0F172A] px-5 py-2 text-[10px] font-semibold text-white">
              <span>9:41</span>
              <span className="h-3.5 w-20 rounded-full bg-black" />
              <div className="flex items-center gap-1">
                <Signal className="h-3 w-3" aria-hidden="true" />
                <Wifi className="h-3 w-3" aria-hidden="true" />
                <Battery className="h-3.5 w-3.5" aria-hidden="true" />
              </div>
            </div>
          )}

          {/* Scaled True-Width Content Viewport */}
          <div
            style={{
              width: `${scaledWidth}px`,
              height: `${scaledHeight}px`,
            }}
            className="relative overflow-hidden bg-white"
          >
            <div
              ref={contentRef}
              style={{
                width: `${effectiveTargetWidth}px`,
                transform: `scale(${scale})`,
                transformOrigin: 'top left',
              }}
            >
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}