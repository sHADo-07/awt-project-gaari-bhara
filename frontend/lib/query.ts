type Values = Record<string, string | number | undefined>;

export function toQuery(values: Values) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  return query.toString();
}

export function withQuery(path: string, values: Values) {
  const query = toQuery(values);
  return query ? `${path}?${query}` : path;
}

type SearchParams = Record<string, string | string[] | undefined>;

export function readParam(params: SearchParams, key: string) {
  const value = params[key];
  return typeof value === "string" ? value.trim() || undefined : undefined;
}

export function readPage(params: SearchParams) {
  return Math.max(1, Math.floor(Number(readParam(params, "page"))) || 1);
}
