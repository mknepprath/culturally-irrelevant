import type { ComponentPropsWithoutRef } from "react";
import Link from "next/link";
import classnames from "classnames";

import styles from "./footer.module.css";

export default function Footer({
  className,
  ...props
}: ComponentPropsWithoutRef<"footer">) {
  return (
    <footer className={classnames(styles.footer, className)} {...props}>
      <p>
        <a
          href="https://mknepprath.com"
          rel="noopener noreferrer"
          target="_blank"
        >
          Built with ♥ by Michael Knepprath
        </a>
      </p>
      <p aria-hidden>&nbsp;&bull;&nbsp;</p>
      <p>
        <Link className={styles.link} href="/about">
          In Memory of Dane Christenson
        </Link>
      </p>
    </footer>
  );
}
