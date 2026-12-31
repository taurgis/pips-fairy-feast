/**
 * @file The shortest way over the paths of the wood, from one spot to another. Paths are points and the
 * pieces between them; where they run is laid out in render/wood/layout.js.
 */

/**
 * @param {Record<string, number[]>} points `[x, z]` by name
 * @param {string[][]} pieces pairs of names that a path joins
 * @param {string} from @param {string} to
 * @returns {number[][]} the points to walk past, without the one he stands on
 */
export function route(points, pieces, from, to) {
  if (from === to) return [];
  const next = new Map(Object.keys(points).map((name) => [name, []]));
  for (const [a, b] of pieces) {
    next.get(a).push(b);
    next.get(b).push(a);
  }
  const far = new Map([[from, 0]]);
  const came = new Map();
  const open = new Set([from]);
  while (open.size) {
    let here = null;
    for (const name of open) if (here === null || far.get(name) < far.get(here)) here = name;
    open.delete(here);
    if (here === to) break;
    for (const name of next.get(here)) {
      const long = far.get(here) + Math.hypot(points[name][0] - points[here][0], points[name][1] - points[here][1]);
      if (!far.has(name) || long < far.get(name)) {
        far.set(name, long);
        came.set(name, here);
        open.add(name);
      }
    }
  }
  if (!came.has(to)) return [];
  const way = [];
  for (let name = to; name !== from; name = came.get(name)) way.push(points[name]);
  return way.reverse();
}
