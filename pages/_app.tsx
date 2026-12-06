import React from "react";
import type { AppProps } from "next/app";

import "../css/global.css";

import ThemeToggle from "../components/theme-toggle";
import { THEME } from "../libs/constants";
import { getStoredItem, setStoredItem } from "../libs/storage";

function MyApp({ Component, pageProps }: AppProps) {
  // `null` until the stored theme is read, so the first effect run doesn't
  // overwrite the stored choice or the attribute set in `_document`.
  const [isDarkMode, setIsDarkMode] = React.useState<boolean | null>(null);

  React.useEffect(() => {
    setIsDarkMode(Boolean(getStoredItem(THEME)?.isDarkMode));
  }, []);

  React.useEffect(() => {
    if (isDarkMode === null) return;
    // Without the attribute, the system color scheme decides.
    if (isDarkMode) document.documentElement.dataset.theme = "dark";
    else delete document.documentElement.dataset.theme;
    setStoredItem(THEME, { isDarkMode });
  }, [isDarkMode]);

  return (
    <>
      <Component {...pageProps} />
      <ThemeToggle
        isDarkMode={Boolean(isDarkMode)}
        onToggle={() => setIsDarkMode((isDarkMode) => !isDarkMode)}
      />
    </>
  );
}

export default MyApp;
