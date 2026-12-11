'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Vaso } from 'vaso';

interface VasoGlassPillProps {
  children: ReactNode;
  className?: string;
  radius?: number;
  depth?: number;
  blur?: number;
  dispersion?: number | false;
  specular?: number | false;
  pressable?: boolean;
  ripple?: boolean;
  light?: 'pointer' | 'top' | 'none';
  outset?: number | { x?: number; y?: number };
}

export default function VasoGlassPill({
  children,
  className = '',
  radius = 999,
  depth = 1.2,
  blur = 1.25,
  dispersion = 0.45,
  specular = 0.72,
  pressable = true,
  ripple = true,
  light = 'pointer',
  outset,
}: VasoGlassPillProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div
        className={`inline-flex items-center overflow-hidden bg-white/15 backdrop-blur-md ${className}`}
        style={{ borderRadius: radius }}
      >
        {children}
      </div>
    );
  }

  return (
    <Vaso
      radius={radius}
      depth={depth}
      blur={blur}
      dispersion={dispersion}
      specular={specular}
      pressable={pressable}
      ripple={ripple}
      light={light === 'pointer' ? 'pointer' : undefined}
      outset={outset}
      className={`inline-flex items-center ${className}`}
      style={{ borderRadius: radius }}
    >
      {children}
    </Vaso>
  );
}