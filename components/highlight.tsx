import type { ComponentPropsWithoutRef } from "react";
import classnames from "classnames";

import styles from "./highlight.module.css";

/** Inline brand chip, e.g. to call out the podcast-recommendation color. */
export default function Highlight({
  children,
  className,
  ...props
}: ComponentPropsWithoutRef<"span">) {
  return (
    <span className={classnames(styles.highlight, className)} {...props}>
      {children}
    </span>
  );
}
