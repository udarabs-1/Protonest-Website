// The approved portfolio texts start with lines like "Project category: … / Client: … /
// Country: …". These helpers read them for the "Project facts" box and take them out of
// the body, so they are shown once. The words themselves are not changed.
// No imports, so tests can load it directly.

export type ProjectFacts = { category?: string; type?: string; client?: string; country?: string };

const LABELS: Record<string, keyof ProjectFacts> = {
  'project category': 'category',
  category: 'category',
  'project type': 'type',
  type: 'type',
  client: 'client',
  country: 'country',
};

const linesOf = (html: string): string[] =>
  html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|h[1-6]|li)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

const factOf = (line: string): [keyof ProjectFacts, string] | null => {
  const match = line.match(/^([A-Za-z ]{3,20}?)\s*:\s*(.+)$/);
  const key = match && LABELS[match[1].trim().toLowerCase()];
  return key ? [key, match[2].trim()] : null;
};

/** The leading "Label: value" lines, and the HTML without them. */
export const splitProjectFacts = (html: string): { facts: ProjectFacts; body: string } => {
  // The CMS wraps its HTML in <div class="payload-richtext">; look inside it
  const wrapper = html.match(/^(\s*<div\b[^>]*class="[^"]*payload-richtext[^"]*"[^>]*>)([\s\S]*)(<\/div>\s*)$/i);
  if (wrapper) {
    const inner = splitProjectFacts(wrapper[2]);
    return { facts: inner.facts, body: `${wrapper[1]}${inner.body}${wrapper[3]}` };
  }
  const facts: ProjectFacts = {};
  let body = html;
  const block = /^\s*<(p|div)\b[^>]*>([\s\S]*?)<\/\1>/i;
  let match: RegExpMatchArray | null;
  while ((match = body.match(block))) {
    const lines = linesOf(match[2]);
    const found = lines.map(factOf);
    // Stop at the first block that is not only facts (or empty)
    if (found.some((fact) => !fact)) break;
    for (const fact of found) if (fact && !facts[fact[0]]) facts[fact[0]] = fact[1];
    body = body.slice(match[0].length);
  }
  return { facts, body: body.trimStart() };
};
