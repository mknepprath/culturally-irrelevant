import type { ComponentPropsWithoutRef } from "react";
import classnames from "classnames";

import styles from "./message.module.css";

interface MessageProps extends ComponentPropsWithoutRef<"div"> {
  /** `loading` shakes, `error` uses the danger surface, `info` is static. */
  variant?: "info" | "loading" | "error";
}

export default function Message({
  children,
  className,
  variant = "info",
  ...props
}: MessageProps) {
  return (
    <div
      className={classnames(styles.message, styles[variant], className)}
      role={variant === "error" ? "alert" : "status"}
      {...props}
    >
      {children}
    </div>
  );
}
