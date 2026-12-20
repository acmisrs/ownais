export const LANGUAGES = {
  ".js": "script",
  ".mjs": "script",
  ".cjs": "script",
  ".ts": "script",
  ".css": "css",
  ".html": "html",
  ".sh": "shell",
  ".swift": "c",
  ".metal": "c",
  ".c": "c",
  ".h": "c",
  ".m": "c",
  ".cpp": "c",
  ".hpp": "c",
  ".kt": "c",
  ".kts": "c",
  ".java": "c",
  ".rs": "c",
};

export function languageOf(path) {
  const match = /\.[a-z]+$/.exec(path);
  return match ? LANGUAGES[match[0]] ?? null : null;
}

export function findComments(text, language) {
  if (language === "script") return scanScript(text);
  if (language === "css") return scanC(text, { lineComments: false, charLiterals: false });
  if (language === "c") return scanC(text, { lineComments: true, charLiterals: true });
  if (language === "html") return scanHTML(text);
  if (language === "shell") return scanShell(text);
  return [];
}

function lineAt(text, index) {
  let line = 1;
  for (let position = 0; position < index; position += 1) if (text[position] === "\n") line += 1;
  return line;
}

function skipQuoted(text, start, quote) {
  let index = start + 1;
  while (index < text.length && text[index] !== quote) {
    if (text[index] === "\\") index += 1;
    else if (text[index] === "\n" && quote !== "`") return index;
    index += 1;
  }
  return index + 1;
}

const REGEX_KEYWORDS = new Set(["return", "typeof", "instanceof", "in", "of", "new", "delete", "void", "throw", "case", "do", "else", "yield", "await"]);
const REGEX_PUNCTUATORS = new Set(["", "(", ",", "=", ":", "[", "!", "&", "|", "?", "{", "}", ";", "+", "-", "*", "%", "<", ">", "~", "^"]);

function scanScript(text) {
  const found = [];
  const templates = [];
  let depth = 0;
  let previous = "";
  let index = 0;
  const scanTemplate = (start) => {
    let position = start;
    while (position < text.length) {
      if (text[position] === "\\") position += 2;
      else if (text[position] === "`") return { end: position + 1, open: false };
      else if (text[position] === "$" && text[position + 1] === "{") return { end: position + 2, open: true };
      else position += 1;
    }
    return { end: position, open: false };
  };
  while (index < text.length) {
    const character = text[index];
    const next = text[index + 1];
    if (/\s/.test(character)) { index += 1; continue; }
    if (character === "/" && next === "/") {
      found.push({ line: lineAt(text, index), kind: "line" });
      while (index < text.length && text[index] !== "\n") index += 1;
      continue;
    }
    if (character === "/" && next === "*") {
      found.push({ line: lineAt(text, index), kind: "block" });
      const end = text.indexOf("*/", index + 2);
      index = end < 0 ? text.length : end + 2;
      continue;
    }
    if (character === "\"" || character === "'") { index = skipQuoted(text, index, character); previous = "a"; continue; }
    if (character === "`" || (character === "}" && templates.length && templates.at(-1) === depth)) {
      if (character === "}") templates.pop();
      const result = scanTemplate(index + 1);
      if (result.open) templates.push(depth);
      index = result.end;
      previous = "a";
      continue;
    }
    if (character === "/") {
      if (REGEX_PUNCTUATORS.has(previous) || REGEX_KEYWORDS.has(previous)) {
        let position = index + 1;
        let inClass = false;
        while (position < text.length && text[position] !== "\n") {
          if (text[position] === "\\") position += 1;
          else if (text[position] === "[") inClass = true;
          else if (text[position] === "]") inClass = false;
          else if (text[position] === "/" && !inClass) break;
          position += 1;
        }
        index = position + 1;
        while (/[a-z]/i.test(text[index] ?? "")) index += 1;
        previous = "a";
        continue;
      }
      previous = "/";
      index += 1;
      continue;
    }
    if (/[A-Za-z0-9_$]/.test(character)) {
      let position = index;
      while (/[A-Za-z0-9_$]/.test(text[position] ?? "")) position += 1;
      previous = text.slice(index, position);
      index = position;
      continue;
    }
    if (character === "{") depth += 1;
    if (character === "}") depth -= 1;
    previous = character === ")" || character === "]" ? "a" : character;
    index += 1;
  }
  return found;
}

function scanC(text, { lineComments, charLiterals }) {
  const found = [];
  let index = 0;
  while (index < text.length) {
    const character = text[index];
    const next = text[index + 1];
    if (lineComments && character === "/" && next === "/") {
      found.push({ line: lineAt(text, index), kind: "line" });
      while (index < text.length && text[index] !== "\n") index += 1;
      continue;
    }
    if (character === "/" && next === "*") {
      found.push({ line: lineAt(text, index), kind: "block" });
      const end = text.indexOf("*/", index + 2);
      index = end < 0 ? text.length : end + 2;
      continue;
    }
    if (character === "\"" && text.startsWith("\"\"\"", index)) {
      const end = text.indexOf("\"\"\"", index + 3);
      index = end < 0 ? text.length : end + 3;
      continue;
    }
    if (character === "\"") { index = skipQuoted(text, index, "\""); continue; }
    if (character === "'" && (!charLiterals || /^'(\\.[^']{0,8}|[^'\\\n])'/.test(text.slice(index, index + 12)))) {
      index = skipQuoted(text, index, "'");
      continue;
    }
    index += 1;
  }
  return found;
}

function scanHTML(text) {
  const found = [];
  let index = text.indexOf("<!--");
  while (index >= 0) {
    found.push({ line: lineAt(text, index), kind: "markup" });
    index = text.indexOf("<!--", index + 4);
  }
  return found;
}

function scanShell(text) {
  const found = [];
  let index = text.startsWith("#!") ? text.indexOf("\n") : 0;
  if (index < 0) return found;
  while (index < text.length) {
    const character = text[index];
    if (character === "'") { const end = text.indexOf("'", index + 1); index = end < 0 ? text.length : end + 1; continue; }
    if (character === "\"") { index = skipQuoted(text, index, "\""); continue; }
    if (character === "\\") { index += 2; continue; }
    if (character === "#" && (index === 0 || /[\s;|&(]/.test(text[index - 1]))) {
      found.push({ line: lineAt(text, index), kind: "line" });
      while (index < text.length && text[index] !== "\n") index += 1;
      continue;
    }
    index += 1;
  }
  return found;
}
