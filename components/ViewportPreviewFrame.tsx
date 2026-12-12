'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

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
  const [contentHeight, setContentHeight] = useState<number>(900);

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

  const available = Math.max(300, stageWidth - 32);
  const scale = Math.min(1, available / targetWidth);
  const scaledWidth = Math.round(targetWidth * scale);
  const scaledHeight = Math.max(420, Math.round(contentHeight * scale));
  const zoomPercent = Math.round(scale * 100);

  return (
    <div ref={stageRef} className="w-full overflow-x-hidden bg-[#EEF3F8] p-4">
      {/* Device Readout Bar */}
      <div className="mb-3 flex items-center justify-between text-[11px] font-mono text-ink-muted">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2 w-2 rounded-full bg-sky-jersey" />
          <span className="uppercase font-semibold text-ink">{device}</span>
          <span>·</span>
          <span>{targetWidth}px canvas</span>
        </div>
        <span>{zoomPercent}% scale</span>
      </div>

      {/* Centered Scaled Device Viewport */}
      <div className="flex justify-center">
        <div
          style={{
            width: `${scaledWidth}px`,
            height: `${scaledHeight}px`,
          }}
          className={`relative overflow-hidden border border-stone-rule bg-white shadow-md transition-[width] duration-200 ${
            device === 'mobile'
              ? 'rounded-[24px] ring-4 ring-slate-800/10'
              : device === 'tablet'
                ? 'rounded-[14px] ring-2 ring-slate-800/10'
                : 'rounded-[4px]'
          }`}
        >
          <div
            ref={contentRef}
            style={{
              width: `${targetWidth}px`,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}