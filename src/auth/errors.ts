/** Best-effort message from a thrown request error. */
export function errorMessage(err: unknown): string {
  const e = err as {
    response?: { data?: { error?: string; message?: string } };
    message?: string;
  } | null;
  return String(
    e?.response?.data?.error ??
      e?.response?.data?.message ??
      e?.message ??
      'Network error',
  );
}
