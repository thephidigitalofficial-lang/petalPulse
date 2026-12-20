/** Build nested tree from a flat array of categories */
export function buildTree(flat, parentId = null) {
  const pid = parentId ? parentId.toString() : null;
  return flat
    .filter(c => {
      const p = c.parent?._id ?? c.parent ?? null;
      return (p ? p.toString() : null) === pid;
    })
    .map(c => ({ ...c, children: buildTree(flat, c._id) }));
}

/** Flatten a tree into a depth-annotated array (used by selects) */
export function flattenWithDepth(nodes, depth = 0) {
  return nodes.flatMap(n => [
    { ...n, depth },
    ...flattenWithDepth(n.children ?? [], depth + 1),
  ]);
}

/** Collect all descendant IDs of a node (to avoid circular parent picks) */
export function getDescendantIds(flat, id) {
  const idStr = id?.toString();
  const children = flat.filter(c => {
    const p = c.parent?._id ?? c.parent ?? null;
    return p && p.toString() === idStr;
  });
  return children.flatMap(c => [c._id.toString(), ...getDescendantIds(flat, c._id)]);
}
