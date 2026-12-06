import type { ComponentProps } from "react";
import Link from "next/link";
import classnames from "classnames";

import styles from "./link.module.css";

type InternalLinkProps = ComponentProps<typeof Link> & {
  cypressattr?: string;
};

export default function InternalLink({
  children,
  className,
  cypressattr,
  ...props
}: InternalLinkProps) {
  return (
    <Link
      className={classnames(styles.link, className)}
      data-cy={cypressattr}
      {...props}
    >
      {children}
    </Link>
  );
}
