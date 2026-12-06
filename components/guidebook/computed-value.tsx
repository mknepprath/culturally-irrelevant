import React from "react";

/**
 * Prints the resolved value of a custom property at this point in the tree,
 * so the guidebook reports what the CSS actually does rather than a copy.
 */
export default function ComputedValue({ name }: { name: string }) {
  const ref = React.useRef<HTMLElement>(null);
  const [value, setValue] = React.useState("");

  React.useEffect(() => {
    if (ref.current) {
      setValue(getComputedStyle(ref.current).getPropertyValue(name).trim());
    }
  }, [name]);

  return <code ref={ref}>{value || "…"}</code>;
}
