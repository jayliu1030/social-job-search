/**
 * Final query construction (PRD v0.3 §F02 2.1, decision D-02).
 *
 * finalQuery = dedupe(tokens(keyword) + tokens(tag) + tokens(intent))
 * - Tokens are split on whitespace, including the full-width space U+3000.
 * - No Chinese word segmentation.
 * - A token is a duplicate only if it matches an earlier token exactly,
 *   except that Latin letters compare case-insensitively.
 *   Full-width letters (U+FF00–U+FFEF) are compared exactly.
 * - The first occurrence is kept with its original spelling and order.
 */

const WHITESPACE = /[\s　]+/u;

export function tokenize(text: string | undefined): string[] {
  return (text ?? "").split(WHITESPACE).filter(Boolean);
}

function compareKey(token: string): string {
  let out = "";
  for (const ch of token) {
    const fullWidth = ch >= "＀" && ch <= "￯";
    out += !fullWidth && /\p{Script=Latin}/u.test(ch) ? ch.toLowerCase() : ch;
  }
  return out;
}

export interface QueryParts {
  keyword?: string;
  tag?: string;
  /** Intent term; pass "" when the intent term is disabled. */
  intent?: string;
}

export function buildFinalQuery({ keyword, tag, intent }: QueryParts): string {
  const seen = new Set<string>();
  const out: string[] = [];
  const tagText = (tag ?? "").replace(/^#/, "");
  for (const token of [...tokenize(keyword), ...tokenize(tagText), ...tokenize(intent)]) {
    const key = compareKey(token);
    if (!seen.has(key)) {
      seen.add(key);
      out.push(token);
    }
  }
  return out.join(" ");
}
