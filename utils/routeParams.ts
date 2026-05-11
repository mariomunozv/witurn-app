export const getRouteParamString = (value: unknown): string | undefined => {
  if (value == null) return undefined;
  if (Array.isArray(value)) {
    const first = value[0];
    if (first == null) return undefined;
    return typeof first === 'string' ? first : String(first);
  }

  return typeof value === 'string' ? value : String(value);
};

export const parseRouteJsonParam = <T>(value: unknown): T | null => {
  const raw = getRouteParamString(value);

  if (!raw) return null;

  const candidates = [raw];

  try {
    const decoded = decodeURIComponent(raw);
    if (decoded !== raw) {
      candidates.push(decoded);
    }

    try {
      const doubleDecoded = decodeURIComponent(decoded);
      if (doubleDecoded !== decoded) {
        candidates.push(doubleDecoded);
      }
    } catch {
      // ignore malformed double encoding
    }
  } catch {
    // ignore malformed encoded params
  }

  for (const candidate of candidates) {
    try {
      return JSON.parse(candidate) as T;
    } catch {
      // try next candidate
    }
  }

  return null;
};
