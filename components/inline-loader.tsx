import classnames from "classnames";

import styles from "./inline-loader.module.css";

/** Dancing ellipsis for text that is still loading. */
export default function InlineLoader({ className }: { className?: string }) {
  return (
    <span
      aria-label="Loading"
      className={classnames(styles.loader, className)}
      role="status"
    >
      <span aria-hidden className={styles.dot1}>.</span>
      <span aria-hidden className={styles.dot2}>.</span>
      <span aria-hidden className={styles.dot3}>.</span>
    </span>
  );
}
