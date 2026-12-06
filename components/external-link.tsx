import type { ComponentPropsWithoutRef } from "react";
import classnames from "classnames";

import styles from "./link.module.css";

export default function ExternalLink({
  children,
  className,
  ...props
}: ComponentPropsWithoutRef<"a">) {
  return (
    <a className={classnames(styles.link, className)} {...props}>
      {children}
    </a>
  );
}
