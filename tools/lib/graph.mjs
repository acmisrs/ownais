export function findCycles(nodes, edgesOf) {
  const state = new Map();
  const cycles = [];
  const stack = [];
  const visit = (node) => {
    state.set(node, "open");
    stack.push(node);
    for (const next of edgesOf(node)) {
      if (!nodes.includes(next)) continue;
      if (state.get(next) === "open") cycles.push([...stack.slice(stack.indexOf(next)), next]);
      else if (!state.has(next)) visit(next);
    }
    stack.pop();
    state.set(node, "closed");
  };
  for (const node of [...nodes].sort()) if (!state.has(node)) visit(node);
  return cycles;
}

export function normalizeOwnedPath(path) {
  return path.replace(/\/\*\*$/, "").replace(/\/\*$/, "").replace(/\/+$/, "");
}

export function pathsOverlap(left, right) {
  const a = normalizeOwnedPath(left);
  const b = normalizeOwnedPath(right);
  return a === b || a.startsWith(`${b}/`) || b.startsWith(`${a}/`);
}

export function validOwnedPath(path) {
  const normalized = normalizeOwnedPath(path);
  return normalized.length > 0 && !normalized.includes("*") && !normalized.startsWith("/") && !normalized.split("/").includes("..");
}
