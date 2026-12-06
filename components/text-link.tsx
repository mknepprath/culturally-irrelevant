import type { ComponentPropsWithoutRef } from "react";
import classnames from "classnames";

import styles from "./text-link.module.css";

/** Inline link within running text. External by default. */
export default function TextLink({
  children,
  className,
  ...props
}: ComponentPropsWithoutRef<"a">) {
  return (
    <a
      className={classnames(styles.textLink, className)}
      rel="noopener noreferrer"
      target="_blank"
      {...props}
    >
      {children}
    </a>
  );
}
