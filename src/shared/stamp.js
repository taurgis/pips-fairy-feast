/**
 * @file A short mark of what a file holds, to put in its address: a file that changes its form gets another
 * address, and a device that kept the old one fetches the new one (docs/architecture.md section 4).
 */

/** @param {string} text @returns {string} FNV-1a, in base 36 */
export function stamp(text) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  return (hash >>> 0).toString(36);
}
