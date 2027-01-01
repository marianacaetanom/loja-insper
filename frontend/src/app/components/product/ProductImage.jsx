import { Package } from "lucide-react";
import { useState } from "react";

export function ProductImage({ src, alt, className }) {
  const [failed, setFailed] = useState(null);
  if (!src || src === failed)
    return (
      <div
        role="img"
        aria-label={alt}
        className={`grid place-items-center bg-muted text-muted-foreground ${className}`}
      >
        <Package size={32} strokeWidth={1.3} />
      </div>
    );
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailed(src)}
    />
  );
}
