import type { ComponentPropsWithoutRef } from "react";
import classnames from "classnames";

import styles from "./button.module.css";

export default function Button({
  children,
  className,
  type = "button",
  ...props
}: ComponentPropsWithoutRef<"button">) {
  return (
    <button
      className={classnames(styles.button, className)}
      type={type}
      {...props}
    >
      {children}
    </button>
  );
}
