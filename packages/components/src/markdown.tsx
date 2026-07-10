import React from 'react';

type InlineToken =
  | { type: 'text'; value: string }
  | { type: 'bold'; value: string }
  | { type: 'link'; text: string; href: string };

const headingRegex = /^(#{1,6})\s+(.*)$/;

export function parseInline(text: string): React.ReactNode[] {
  const tokens: InlineToken[] = [];
  let i = 0;

  while (i < text.length) {
    if (text.startsWith('**', i)) {
      const end = text.indexOf('**', i + 2);
      if (end !== -1) {
        tokens.push({ type: 'bold', value: text.substring(i + 2, end) });
        i = end + 2;
        continue;
      }
    }

    if (text.startsWith('__', i)) {
      const end = text.indexOf('__', i + 2);
      if (end !== -1) {
        tokens.push({ type: 'bold', value: text.substring(i + 2, end) });
        i = end + 2;
        continue;
      }
    }

    if (text[i] === '[') {
      const closeBracket = text.indexOf(']', i);
      if (closeBracket !== -1 && text[closeBracket + 1] === '(') {
        const closeParen = text.indexOf(')', closeBracket + 2);
        if (closeParen !== -1) {
          const linkText = text.substring(i + 1, closeBracket);
          const href = text.substring(closeBracket + 2, closeParen);
          tokens.push({ type: 'link', text: linkText, href });
          i = closeParen + 1;
          continue;
        }
      }
    }

    const lastToken = tokens[tokens.length - 1];
    if (lastToken && lastToken.type === 'text') {
      lastToken.value += text.charAt(i);
    } else {
      tokens.push({ type: 'text', value: text.charAt(i) });
    }
    i++;
  }

  return tokens.map((t, idx) => {
    if (t.type === 'bold') {
      return (
        <strong
          key={`bold-${idx}`}
          className="font-semibold text-foreground"
        >
          {t.value}
        </strong>
      );
    }
    if (t.type === 'link') {
      return (
        <a
          key={`link-${idx}`}
          href={t.href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary font-medium underline underline-offset-4 hover:text-primary/80 transition-colors"
        >
          {t.text}
        </a>
      );
    }
    return <span key={`text-${idx}`}>{t.value}</span>;
  });
}

interface Block {
  type: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'ul' | 'p';
  items?: string[];
  text?: string;
}

export function parseMarkdown(markdown: string): React.ReactNode[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: Block[] = [];

  let currentList: Block | null = null;
  let currentParagraphLines: string[] = [];

  const flushParagraph = () => {
    if (currentParagraphLines.length > 0) {
      blocks.push({ type: 'p', text: currentParagraphLines.join(' ') });
      currentParagraphLines = [];
    }
  };

  const flushList = () => {
    if (currentList) {
      blocks.push(currentList);
      currentList = null;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = (lines[i] || '').trim();

    if (line === '') {
      flushParagraph();
      flushList();
      continue;
    }

    if (line.startsWith('#')) {
      flushParagraph();
      flushList();

      const match = line.match(headingRegex);
      if (match) {
        const level = match[1]?.length || 1;
        const text = match[2] || '';
        const type = `h${level}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
        blocks.push({ type, text });
      } else {
        currentParagraphLines.push(line);
      }
      continue;
    }

    if (line.startsWith('- ') || line.startsWith('* ')) {
      flushParagraph();
      const itemText = line.substring(2).trim();
      if (!currentList) {
        currentList = { type: 'ul', items: [itemText] };
      } else {
        if (currentList.items) {
          currentList.items.push(itemText);
        }
      }
      continue;
    }

    flushList();
    currentParagraphLines.push(line);
  }

  flushParagraph();
  flushList();

  return blocks.map((block, idx) => {
    switch (block.type) {
      case 'h1':
        return (
          <h1
            key={`h1-${idx}`}
            className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight mb-6 mt-8"
          >
            {parseInline(block.text || '')}
          </h1>
        );
      case 'h2':
        return (
          <h2
            key={`h2-${idx}`}
            className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight mb-4 mt-8"
          >
            {parseInline(block.text || '')}
          </h2>
        );
      case 'h3':
        return (
          <h3
            key={`h3-${idx}`}
            className="text-xl sm:text-2xl font-semibold text-foreground tracking-tight mb-3 mt-6"
          >
            {parseInline(block.text || '')}
          </h3>
        );
      case 'h4':
        return (
          <h4
            key={`h4-${idx}`}
            className="text-lg sm:text-xl font-semibold text-foreground tracking-tight mb-2 mt-4"
          >
            {parseInline(block.text || '')}
          </h4>
        );
      case 'h5':
        return (
          <h5
            key={`h5-${idx}`}
            className="text-base sm:text-lg font-medium text-foreground mb-2 mt-3"
          >
            {parseInline(block.text || '')}
          </h5>
        );
      case 'h6':
        return (
          <h6
            key={`h6-${idx}`}
            className="text-sm sm:text-base font-semibold text-foreground mb-2 mt-2 uppercase tracking-wider"
          >
            {parseInline(block.text || '')}
          </h6>
        );
      case 'ul':
        return (
          <ul
            key={`ul-${idx}`}
            className="list-disc pl-6 mb-4 space-y-2 text-muted-foreground text-sm sm:text-base"
          >
            {block.items?.map((item, itemIdx) => (
              <li key={`li-${itemIdx}`}>{parseInline(item)}</li>
            ))}
          </ul>
        );
      default:
        return (
          <p
            key={`p-${idx}`}
            className="mb-4 leading-relaxed text-muted-foreground text-sm sm:text-base"
          >
            {parseInline(block.text || '')}
          </p>
        );
    }
  });
}

interface MarkdownRendererProps {
  content: string;
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  return <article className="prose dark:prose-invert max-w-none">{parseMarkdown(content)}</article>;
}
