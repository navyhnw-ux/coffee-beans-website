// Only return to server-recognized admin paths. Never pass arbitrary "from"
// values to the Next router, including encoded delimiters or dot segments.
export function adminDestination(from: string | null): string {
  if (!from || !/^\/admin(?:\/[A-Za-z0-9_-]+)*\/?$/.test(from)) return "/admin";
  return /^\/admin\/login(?:\/|$)/.test(from) ? "/admin" : from;
}
