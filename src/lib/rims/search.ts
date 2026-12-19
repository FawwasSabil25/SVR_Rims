// Escape LIKE wildcards so a query containing % or _ matches those characters literally.
// "*" is PostgREST's URL alias for "%" in like/ilike patterns, so it is escaped too.
export function escapeLike(value: string) {
  return value.replace(/[\\%_*]/g, (char) => `\\${char}`);
}

// PostgREST quoted filter values escape backslashes and double quotes.
export function quoteFilterValue(value: string) {
  return `"${value.replace(/[\\"]/g, (char) => `\\${char}`)}"`;
}

export function rimSearchPattern(term: string) {
  return `%${escapeLike(term)}%`;
}

// Builds the PostgREST or= expression for matching rims by name, Asset ID, or brand.
export function buildRimSearchOr(term: string, brandIds: string[]) {
  const quoted = quoteFilterValue(rimSearchPattern(term));
  const conditions = [`name.ilike.${quoted}`, `asset_id.ilike.${quoted}`];
  if (brandIds.length > 0) {
    conditions.push(`brand_id.in.(${brandIds.join(",")})`);
  }
  return conditions.join(",");
}
