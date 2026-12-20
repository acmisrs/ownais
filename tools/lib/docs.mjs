import { posix } from "node:path";

export function stripCode(text) {
  return text.replace(/^```[\s\S]*?^```/gm, "").replace(/`[^`\n]*`/g, "");
}

export function linksOf(text) {
  const links = [];
  const pattern = /\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  for (const match of stripCode(text).matchAll(pattern)) links.push(match[1]);
  return links;
}

export function isExternal(target) {
  return /^[a-z][a-z0-9+.-]*:/i.test(target);
}

export function resolveLink(from, target) {
  const [path, anchor = null] = target.split("#");
  if (!path) return { path: from, anchor };
  return { path: posix.normalize(posix.join(posix.dirname(from), decodeURI(path))), anchor };
}

export function slug(text) {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-");
}

export function outline(text) {
  const headings = [];
  for (const match of stripFences(text).matchAll(/^(#{1,4}) (.+)$/gm)) headings.push({ level: match[1].length, text: match[2].trim(), anchor: slug(match[2].trim()) });
  return headings;
}

function stripFences(text) {
  return text.replace(/^```[\s\S]*?^```/gm, "");
}

export function describeDoc(path) {
  const parts = path.split("/");
  if (parts[0] === "apps") return { application: parts[1], section: parts.length > 4 ? parts[3] : "general" };
  return { application: null, section: parts.length > 2 ? parts[1] : "general" };
}

export function indexDocs(docs, errors) {
  const known = new Set(docs.map((doc) => doc.path));
  const index = docs.map((doc) => {
    const headings = outline(doc.text);
    const title = headings.find((heading) => heading.level === 1)?.text;
    if (!title) errors.push(`${doc.path}: missing "# " title`);
    const anchors = new Set(headings.map((heading) => heading.anchor));
    return { doc, title: title ?? doc.path, headings, anchors };
  });
  const byPath = new Map(index.map((entry) => [entry.doc.path, entry]));
  for (const entry of index) {
    for (const target of linksOf(entry.doc.text)) {
      if (isExternal(target)) continue;
      const resolved = resolveLink(entry.doc.path, target);
      if (!resolved.path.endsWith(".md")) continue;
      if (!known.has(resolved.path)) { errors.push(`${entry.doc.path}: broken link ${target}`); continue; }
      if (resolved.anchor && !byPath.get(resolved.path).anchors.has(resolved.anchor)) errors.push(`${entry.doc.path}: broken anchor ${target}`);
    }
  }
  return index.map(({ doc, title, headings }) => ({
    id: doc.path.replace(/\.md$/, ""),
    path: doc.path,
    title,
    ...describeDoc(doc.path),
    headings: headings.filter((heading) => heading.level > 1),
    content: doc.text,
  }));
}
