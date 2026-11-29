import { useEffect, useLayoutEffect } from 'react';

/**
 * Applies a theme to <html>, not to a wrapper div, so portals (sheets, menus, toasts) that
 * render into <body> pick up the same tokens.
 */
export function useDocumentTheme(theme: 'barra') {
  // Layout effect: the theme is in place before the first paint, so there is no crema flash.
  useLayoutEffect(() => {
    const root = document.documentElement;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const previousColor = meta?.content;
    root.dataset.theme = theme;
    if (meta) meta.content = getComputedStyle(root).getPropertyValue('--color-bg').trim();
    return () => {
      delete root.dataset.theme;
      if (meta && previousColor) meta.content = previousColor;
    };
  }, [theme]);
}

/** document.title, e.g. "(4) Barra · Grano" so the count shows on the browser tab. */
export function useDocumentTitle(title: string) {
  useEffect(() => {
    const previous = document.title;
    document.title = title;
    return () => {
      document.title = previous;
    };
  }, [title]);
}
