export const toHexObjectId = (rawId: unknown): string => {
  if (!rawId) return '';
  if (typeof rawId === 'string') return rawId;

  const bufferData = (rawId as any)?.buffer?.data;

  if (Array.isArray(bufferData) && bufferData.length > 0) {
    try {
      return (bufferData as number[])
        .map((byte) => Number(byte).toString(16).padStart(2, '0'))
        .join('');
    } catch {
      return '';
    }
  }

  return '';
};

export const toStableSerializedId = (rawId: unknown): string => {
  if (!rawId) return Math.random().toString(36).slice(2);
  if (typeof rawId === 'string') return rawId;

  const bufferData = (rawId as any)?.buffer?.data;

  if (Array.isArray(bufferData)) {
    return (bufferData as number[]).join('-');
  }

  try {
    return JSON.stringify(rawId);
  } catch {
    return String(rawId);
  }
};

export const buildFullName = (
  firstName?: string,
  lastName?: string,
  fallback = 'Sin nombre',
) => {
  const first = (firstName ?? '').trim();
  const last = (lastName ?? '').trim();
  return `${first} ${last}`.trim() || fallback;
};

export const getInitialsFromName = (fullName: string) => {
  const parts = fullName
    .split(' ')
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();

  return `${parts[0].slice(0, 1)}${parts[1].slice(0, 1)}`.toUpperCase();
};

export const uniqueByKey = <T>(items: T[], getKey: (item: T) => string) => {
  const seen = new Set<string>();
  const output: T[] = [];

  items.forEach((item) => {
    const key = getKey(item);
    if (!key || seen.has(key)) return;
    seen.add(key);
    output.push(item);
  });

  return output;
};

export const uniqueById = <T extends { id?: string | null }>(items: T[]) => {
  return uniqueByKey(items, (item) => String(item?.id ?? ''));
};
