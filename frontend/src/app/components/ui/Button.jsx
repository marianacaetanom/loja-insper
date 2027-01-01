import { forwardRef } from "react";

export const Button = forwardRef(function Button(
  { variant = "primary", size = "md", className = "", ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      data-variant={variant}
      data-size={size}
      className={`store-button ${className}`}
      {...props}
    />
  );
});
