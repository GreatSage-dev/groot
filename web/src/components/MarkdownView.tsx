import React from "react";

interface MarkdownViewProps {
  content: string;
}

// Lightweight, XSS-safe Markdown renderer for live gnoweb Render() output (no dangerouslySetInnerHTML).
function renderInline(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const tokenRe = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > last) {
      nodes.push(text.slice(last, match.index));
    }
    const tok = match[0];
    if (tok.startsWith("**") && tok.endsWith("**")) {
      nodes.push(<strong key={key++}>{tok.slice(2, -2)}</strong>);
    } else if (tok.startsWith("`") && tok.endsWith("`")) {
      nodes.push(<code key={key++} className="md-code mono">{tok.slice(1, -1)}</code>);
    } else if (tok.startsWith("*") && tok.endsWith("*")) {
      nodes.push(<span key={key++} className="md-muted">{tok.slice(1, -1)}</span>);
    } else if (tok.startsWith("[")) {
      const lm = tok.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (lm) {
        nodes.push(<span key={key++} className="md-link-label">{lm[1]}</span>);
      }
    }
    last = match.index + tok.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

export const MarkdownView: React.FC<MarkdownViewProps> = ({ content }) => {
  const lines = content.split(/\r?\n/);
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) {
      i++;
      continue;
    }

    if (line === "---") {
      blocks.push(<hr key={`hr-${i}`} className="md-hr" />);
      i++;
      continue;
    }

    if (line.startsWith("# ")) {
      blocks.push(<h3 key={`h1-${i}`} className="md-h1">{renderInline(line.slice(2))}</h3>);
      i++;
      continue;
    }

    if (line.startsWith("## ")) {
      blocks.push(<h4 key={`h2-${i}`} className="md-h2">{renderInline(line.slice(3))}</h4>);
      i++;
      continue;
    }

    if (line.startsWith("- ")) {
      const items: React.ReactNode[] = [];
      const start = i;
      while (i < lines.length && lines[i].trim().startsWith("- ")) {
        items.push(<li key={`li-${i}`}>{renderInline(lines[i].trim().slice(2))}</li>);
        i++;
      }
      blocks.push(<ul key={`ul-${start}`} className="md-list">{items}</ul>);
      continue;
    }

    if (line.startsWith("|")) {
      const rows: string[][] = [];
      const start = i;
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        const cols = lines[i].trim().split("|").slice(1, -1).map((c) => c.trim());
        if (!cols.every((c) => /^:?-{2,}:?$/.test(c))) {
          rows.push(cols);
        }
        i++;
      }
      if (rows.length > 0) {
        const [head, ...body] = rows;
        blocks.push(
          <table key={`tbl-${start}`} className="diff-table mono md-table">
            <thead>
              <tr>{head.map((c, idx) => <th key={idx}>{renderInline(c)}</th>)}</tr>
            </thead>
            <tbody>
              {body.map((r, rIdx) => (
                <tr key={rIdx}>{r.map((c, cIdx) => <td key={cIdx}>{renderInline(c)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        );
      }
      continue;
    }

    blocks.push(<p key={`p-${i}`} className="md-p">{renderInline(line)}</p>);
    i++;
  }

  return <div className="md-view">{blocks}</div>;
};
