import React from "react";

/** `rgb(1, 2, 3)` / `rgba(1, 2, 3, 0.5)` → `#010203` / `#01020380`. */
function toHex(rgb: string) {
  const parts = rgb.match(/[\d.]+/g)?.map(Number);
  if (!parts || parts.length < 3) return rgb;
  const [r, g, b, a = 1] = parts;
  const hex = [r, g, b, ...(a < 1 ? [Math.round(a * 255)] : [])]
    .map((n) => n.toString(16).padStart(2, "0"))
    .join("");
  return `#${hex}`;
}

/**
 * Prints the resolved value of a custom property at this point in the tree,
 * so the guidebook reports what the CSS actually does rather than a copy.
 *
 * Color tokens hold an unresolved `light-dark()`, so `getPropertyValue` would
 * return that expression. For colors, the token is applied to a probe and the
 * used color is read back instead.
 */
export default function ComputedValue({
  name,
  color,
}: {
  name: string;
  color?: boolean;
}) {
  const ref = React.useRef<HTMLElement>(null);
  const [value, setValue] = React.useState("");

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (color) {
      const probe = document.createElement("span");
      probe.style.color = `var(${name})`;
      el.appendChild(probe);
      setValue(toHex(getComputedStyle(probe).color));
      probe.remove();
    } else {
      setValue(getComputedStyle(el).getPropertyValue(name).trim());
    }
  }, [name, color]);

  return <code ref={ref}>{value || "…"}</code>;
}
