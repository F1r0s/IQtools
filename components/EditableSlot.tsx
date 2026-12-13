'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import {
  PAGE_OVERRIDES_EVENT,
  loadPageOverrides,
  type PageOverridesMap,
} from '@/lib/page-overrides-schema';

interface EditableSlotProps {
  pageKey: string;
  slotKey: string;
  defaultText: string;
  defaultColor?: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  className?: string;
  overridesMap?: PageOverridesMap;
  isPreview?: boolean;
  isSelected?: boolean;
  onSelect?: (info: {
    pageKey: string;
    slotKey: string;
    label: string;
    text: string;
    color: string;
  }) => void;
  label?: string;
}

export default function EditableSlot({
  pageKey,
  slotKey,
  defaultText,
  defaultColor,
  as = 'p',
  className = '',
  overridesMap,
  isPreview = false,
  isSelected = false,
  onSelect,
  label,
}: EditableSlotProps) {
  const [storedMap, setStoredMap] = useState<PageOverridesMap>({});

  useEffect(() => {
    if (overridesMap) return;
    const sync = () => setStoredMap(loadPageOverrides());
    sync();
    window.addEventListener(PAGE_OVERRIDES_EVENT, sync);
    return () => window.removeEventListener(PAGE_OVERRIDES_EVENT, sync);
  }, [overridesMap]);

  const map = overridesMap ?? storedMap;
  const slot = map[pageKey]?.[slotKey];
  const displayText = slot?.text ?? defaultText;
  const displayColor = slot?.color ?? defaultColor;
  const isHeading = as === 'h1' || as === 'h2' || as === 'h3';
  const sizeMap: Record<'sm' | 'md' | 'lg' | 'xl', string | undefined> =
    isHeading
      ? { sm: '1.25rem', md: undefined, lg: '2.15rem', xl: '2.75rem' }
      : { sm: '0.82rem', md: undefined, lg: '1.12rem', xl: '1.3rem' };
  const resolvedFontSize = slot?.size ? sizeMap[slot.size] : undefined;

  const style: CSSProperties | undefined =
    displayColor || resolvedFontSize
      ? {
          ...(displayColor ? { color: displayColor } : {}),
          ...(resolvedFontSize ? { fontSize: resolvedFontSize } : {}),
        }
      : undefined;

  const previewClasses = isPreview
    ? `cursor-pointer rounded-[3px] transition-all hover:bg-sky-soft/70 hover:outline hover:outline-1 hover:outline-dashed hover:outline-sky-jersey ${
        isSelected
          ? 'bg-sky-soft/90 outline outline-2 outline-forest'
          : ''
      }`
    : '';

  const combinedClass = `${className} ${previewClasses}`.trim();

  const handleClick = isPreview
    ? (e: React.MouseEvent) => {
        e.stopPropagation();
        onSelect?.({
          pageKey,
          slotKey,
          label: label || slotKey,
          text: displayText,
          color: displayColor || '#0F172A',
        });
      }
    : undefined;

  if (as === 'h1') {
    return (
      <h1 className={combinedClass} style={style} onClick={handleClick}>
        {displayText}
      </h1>
    );
  }
  if (as === 'h2') {
    return (
      <h2 className={combinedClass} style={style} onClick={handleClick}>
        {displayText}
      </h2>
    );
  }
  if (as === 'h3') {
    return (
      <h3 className={combinedClass} style={style} onClick={handleClick}>
        {displayText}
      </h3>
    );
  }
  if (as === 'span') {
    return (
      <span className={combinedClass} style={style} onClick={handleClick}>
        {displayText}
      </span>
    );
  }

  return (
    <p className={combinedClass} style={style} onClick={handleClick}>
      {displayText}
    </p>
  );
}