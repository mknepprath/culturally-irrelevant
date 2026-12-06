import classnames from "classnames";

import styles from "./divider.module.css";

export default function Divider({ className }: { className?: string }) {
  return <hr className={classnames(styles.divider, className)} />;
}
