import type { CSSProperties } from 'react';

interface MaterialIconProps {
  name: string;
  className?: string;
  size?: number;
  filled?: boolean;
  style?: CSSProperties;
}

export default function MaterialIcon({
  name,
  className = '',
  size = 18,
  filled = false,
  style,
}: MaterialIconProps) {
  return (
    <span
      aria-hidden="true"
      className={`material-symbols-rounded select-none align-middle leading-none ${className}`}
      style={{
        fontSize: `${size}px`,
        fontVariationSettings: `'FILL' ${filled ? 1 : 0}, 'wght' 500, 'GRAD' 0, 'opsz' 24`,
        ...style,
      }}
    >
      {name}
    </span>
  );
}