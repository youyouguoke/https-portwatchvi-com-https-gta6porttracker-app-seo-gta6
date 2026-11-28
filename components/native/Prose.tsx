import type { ReactNode } from "react";

const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/;
const BOLD = /\*\*([^*]+)\*\*/;

/** Inline markdown from the approved copy: [labels](hrefs) and **bold**.
 * Everything else passes through untouched — the copy is rendered, never
 * rewritten. */
export function mdInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let rest = text;
  let i = 0;
  while (rest.length > 0) {
    const link = LINK.exec(rest);
    const bold = BOLD.exec(rest);
    const next = Math.min(link ? link.index : Infinity, bold ? bold.index : Infinity);
    if (!Number.isFinite(next)) {
      nodes.push(rest);
      break;
    }
    if (next > 0) {
      nodes.push(rest.slice(0, next));
      rest = rest.slice(next);
    }
    const linkHere = LINK.exec(rest);
    if (linkHere && linkHere.index === 0) {
      const href = linkHere[2];
      const safe = href.startsWith("/") || href.startsWith("https://") || href.startsWith("http://");
      nodes.push(
        safe ? (
          <a key={`l${i}`} href={href}>
            {linkHere[1]}
          </a>
        ) : (
          linkHere[1]
        ),
      );
      rest = rest.slice(linkHere[0].length);
    } else {
      const boldHere = BOLD.exec(rest);
      if (boldHere && boldHere.index === 0) {
        nodes.push(<strong key={`b${i}`}>{boldHere[1]}</strong>);
        rest = rest.slice(boldHere[0].length);
      } else {
        nodes.push(rest[0]);
        rest = rest.slice(1);
      }
    }
    i += 1;
  }
  return nodes;
}

/** Block paragraphs of approved copy. */
export function Prose({ text }: { text: string }) {
  const paragraphs = text.split(/\n\n+/);
  return (
    <>
      {paragraphs.map((paragraph, index) => (
        <p key={index}>{renderParagraph(paragraph, index)}</p>
      ))}
    </>
  );
}

function renderParagraph(text: string, index: number): ReactNode[] {
  const nodes: ReactNode[] = [];
  let rest = text;
  let i = 0;
  while (rest.length > 0) {
    const link = LINK.exec(rest);
    const bold = BOLD.exec(rest);
    const next = Math.min(link ? link.index : Infinity, bold ? bold.index : Infinity);
    if (!Number.isFinite(next)) {
      nodes.push(rest);
      break;
    }
    if (next > 0) {
      nodes.push(rest.slice(0, next));
      rest = rest.slice(next);
    }
    const linkHere = LINK.exec(rest);
    if (linkHere && linkHere.index === 0) {
      const href = linkHere[2];
      const safe = href.startsWith("/") || href.startsWith("https://") || href.startsWith("http://");
      nodes.push(
        safe ? (
          <a key={`p${index}l${i}`} href={href}>
            {linkHere[1]}
          </a>
        ) : (
          linkHere[1]
        ),
      );
      rest = rest.slice(linkHere[0].length);
    } else {
      const boldHere = BOLD.exec(rest);
      if (boldHere && boldHere.index === 0) {
        nodes.push(<strong key={`p${index}b${i}`}>{boldHere[1]}</strong>);
        rest = rest.slice(boldHere[0].length);
      } else {
        nodes.push(rest[0]);
        rest = rest.slice(1);
      }
    }
    i += 1;
  }
  return nodes;
}
