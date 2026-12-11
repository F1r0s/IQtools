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
}

export default function VasoGlassPill({
  children,
  className = '',
  radius = 999,
  depth = 1.15,
  blur = 1.4,
  dispersion = 0.45,
  specular = 0.65,
}: VasoGlassPillProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div
        className={`inline-flex items-center border border-white/45 bg-white/20 backdrop-blur-md ${className}`}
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
      className={`inline-flex items-center border border-white/50 bg-white/15 ${className}`}
    >
      {children}
    </Vaso>
  );
}