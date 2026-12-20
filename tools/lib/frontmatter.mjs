export function parseFrontMatter(text, source) {
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text.replace(/\r\n/g, "\n"));
  if (!match) throw new Error(`${source}: missing front matter block`);
  const meta = {};
  match[1].split("\n").forEach((line, index) => {
    if (!line.trim()) return;
    const pair = /^([A-Za-z][A-Za-z0-9]*):\s*(.*)$/.exec(line);
    if (!pair) throw new Error(`${source}: front matter line ${index + 2} is not "key: value"`);
    if (Object.hasOwn(meta, pair[1])) throw new Error(`${source}: duplicate front matter key ${pair[1]}`);
    meta[pair[1]] = parseValue(pair[2].trim());
  });
  return { meta, body: match[2].trim() };
}

function parseValue(value) {
  if (value.startsWith("[")) {
    if (!value.endsWith("]")) throw new Error(`unterminated list: ${value}`);
    return value.slice(1, -1).split(",").map((item) => unquote(item.trim())).filter(Boolean);
  }
  return unquote(value);
}

function unquote(value) {
  return /^".*"$/.test(value) ? value.slice(1, -1) : value;
}

export function sections(body) {
  const found = new Map();
  let current = null;
  for (const line of body.split("\n")) {
    const heading = /^## (.+)$/.exec(line);
    if (heading) {
      current = heading[1].trim();
      found.set(current, []);
    } else if (current) found.get(current).push(line);
  }
  return new Map([...found].map(([name, lines]) => [name, lines.join("\n").trim()]));
}
