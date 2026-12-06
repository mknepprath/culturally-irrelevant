import Button from "./button";
import FloatingActionButton from "./fab";

import styles from "./theme-toggle.module.css";

interface ThemeToggleProps {
  isDarkMode: boolean;
  onToggle: () => void;
}

export default function ThemeToggle({ isDarkMode, onToggle }: ThemeToggleProps) {
  return (
    <FloatingActionButton className={styles.themeToggle} top>
      <Button onClick={onToggle}>
        {isDarkMode ? "Light Mode" : "Dark Mode"}
      </Button>
    </FloatingActionButton>
  );
}
