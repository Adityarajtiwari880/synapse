import React, { useMemo } from 'react';
import katex from 'katex';

interface MathTextProps {
  text: string;
  className?: string;
}

/**
 * Renders plain text mixed with inline LaTeX (\(...\) or $...$)
 * and display LaTeX (\[...\] or $$...$$) using KaTeX.
 */
export const MathText: React.FC<MathTextProps> = ({ text, className = '' }) => {
  const renderedHtml = useMemo(() => {
    if (!text) return '';

    // Escape HTML entities first to stay safe against XSS
    const escapeHtml = (str: string) =>
      str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    // Match display math ($$...$$ or \[...\]) and inline math (\(...\) or $...$)
    const mathRegex = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|\$(?:\\.|[^$\n])+?\$)/g;

    let result = '';
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = mathRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        result += escapeHtml(text.slice(lastIndex, match.index));
      }

      const token = match[0];
      let expr = '';
      let displayMode = false;

      if (token.startsWith('$$') && token.endsWith('$$')) {
        expr = token.slice(2, -2).trim();
        displayMode = true;
      } else if (token.startsWith('\\[') && token.endsWith('\\]')) {
        expr = token.slice(2, -2).trim();
        displayMode = true;
      } else if (token.startsWith('\\(') && token.endsWith('\\)')) {
        expr = token.slice(2, -2).trim();
        displayMode = false;
      } else if (token.startsWith('$') && token.endsWith('$')) {
        expr = token.slice(1, -1).trim();
        displayMode = false;
      }

      try {
        result += katex.renderToString(expr, {
          displayMode,
          throwOnError: false,
          strict: false,
        });
      } catch {
        result += escapeHtml(token);
      }

      lastIndex = mathRegex.lastIndex;
    }

    if (lastIndex < text.length) {
      result += escapeHtml(text.slice(lastIndex));
    }

    return result;
  }, [text]);

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: renderedHtml }}
    />
  );
};
