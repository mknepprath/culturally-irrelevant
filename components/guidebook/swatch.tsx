import ComputedValue from "./computed-value";

import styles from "./guidebook.module.css";

export default function Swatch({ name }: { name: string }) {
  return (
    <span className={styles.swatch}>
      <span
        className={styles.chip}
        style={{ background: `var(${name})` }}
        aria-hidden
      />
      <ComputedValue color name={name} />
    </span>
  );
}
