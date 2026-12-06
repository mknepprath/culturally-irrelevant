import type { ReactNode } from "react";
import classnames from "classnames";

import styles from "./guidebook.module.css";

export type ThemeName = "light" | "dark";

const THEMES: ThemeName[] = ["light", "dark"];

interface SpecimenProps {
  /** Rendered once per theme. Use the function form when a child needs to know which. */
  children: ReactNode | ((theme: ThemeName) => ReactNode);
  /** Stack the panes instead of placing them side by side. */
  wide?: boolean;
  /** Center content within each pane. */
  center?: boolean;
}

/**
 * Renders its children in a light pane and a dark pane. Each pane sets
 * `data-theme`, which re-scopes every theme token for its subtree, so the
 * result is independent of the page's own theme and the system preference.
 */
export default function Specimen({ children, wide, center }: SpecimenProps) {
  return (
    <div
      className={classnames(styles.specimen, { [styles.wide]: wide })}
      data-specimen
    >
      {THEMES.map((theme) => (
        <div
          className={classnames(styles.pane, { [styles.center]: center })}
          data-theme={theme}
          key={theme}
        >
          <span className={styles.paneLabel}>{theme}</span>
          {typeof children === "function" ? children(theme) : children}
        </div>
      ))}
    </div>
  );
}
