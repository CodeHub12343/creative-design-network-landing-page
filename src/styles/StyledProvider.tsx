'use client';

import { useState, type ReactNode } from 'react';
import { useServerInsertedHTML } from 'next/navigation';
import { ServerStyleSheet, StyleSheetManager, ThemeProvider } from 'styled-components';

import { GlobalStyle } from './GlobalStyle';
import { theme } from './theme';

/**
 * Collects styled-components rules during SSR and injects them into the
 * streamed HTML, so the first paint is already styled.
 */
export function StyledProvider({ children }: { children: ReactNode }) {
  const [sheet] = useState(() => new ServerStyleSheet());

  useServerInsertedHTML(() => {
    const styles = sheet.getStyleElement();
    sheet.instance.clearTag();
    return <>{styles}</>;
  });

  const tree = (
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      {children}
    </ThemeProvider>
  );

  if (typeof window !== 'undefined') return tree;

  return (
    <StyleSheetManager sheet={sheet.instance}>{tree}</StyleSheetManager>
  );
}
