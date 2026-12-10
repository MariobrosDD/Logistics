const decodeSegment = (segment: string): unknown => {
  const base64 = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(
    base64.length + ((4 - (base64.length % 4)) % 4),
    '=',
  );
  return JSON.parse(atob(padded));
};

export const tokenExpiresAt = (token: string): number | null => {
  try {
    const payload = decodeSegment(token.split('.')[1] ?? '') as {
      exp?: number;
    };
    return typeof payload.exp === 'number' ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
};

export const isTokenExpired = (token: string, now = Date.now()): boolean => {
  const expiresAt = tokenExpiresAt(token);
  return expiresAt === null || expiresAt <= now;
};
