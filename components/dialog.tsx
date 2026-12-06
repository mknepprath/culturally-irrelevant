import type { ReactNode } from "react";

import {
  DialogContent as ReachDialogContent,
  DialogOverlay as ReachDialogOverlay,
} from "./reach-dialog";
import { VisuallyHidden } from "./reach-visually-hidden";

import styles from "./dialog.module.css";

interface DialogProps {
  children?: ReactNode;
  close: () => void;
  showDialog: boolean;
  /**
   * The dialog renders in a portal outside the page tree, so it can't inherit
   * a scoped theme. Pass one to pin it; omit it to follow the site theme.
   */
  theme?: "light" | "dark";
  [key: string]: any;
}

export default function Dialog({
  children,
  close,
  showDialog,
  theme,
  ...props
}: DialogProps) {
  return (
    <ReachDialogOverlay
      className={styles.dialogOverlay}
      data-theme={theme}
      isOpen={showDialog}
      onDismiss={close}
    >
      <ReachDialogContent className={styles.dialog} {...props}>
        {children}

        <button className={styles.closeDialogButton} onClick={close}>
          <VisuallyHidden>Close</VisuallyHidden>
          <span aria-hidden>×</span>
        </button>
      </ReachDialogContent>
    </ReachDialogOverlay>
  );
}
