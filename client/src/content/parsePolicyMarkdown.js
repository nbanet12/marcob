/**
 * Parse the customer-facing policy markdown in docs/policies.
 * Headings: # title, ## section. First "최종 업데이트:" line is the date.
 */
export function parsePolicyMarkdown(raw) {
  const lines = String(raw || '').replace(/\r\n/g, '\n').trim().split('\n');
  let title = '';
  let updated = '';
  const sections = [];
  let current = null;

  const push = () => {
    if (!current) return;
    current.body = current.body.trim();
    sections.push(current);
    current = null;
  };

  for (const line of lines) {
    if (line.startsWith('# ')) {
      title = line.slice(2).trim();
      continue;
    }
    if (line.startsWith('최종 업데이트:')) {
      updated = line.replace('최종 업데이트:', '').trim();
      continue;
    }
    if (line.startsWith('## ')) {
      push();
      current = { heading: line.slice(3).trim(), body: '' };
      continue;
    }
    if (!current) continue;
    current.body = current.body ? `${current.body}\n${line}` : line;
  }
  push();

  return { title, updated, sections };
}
