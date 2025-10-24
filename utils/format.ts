export function shortenAddress(addr: string, size = 4) {
  if (!addr) return '';
  return `${addr.slice(0, size)}...${addr.slice(-size)}`;
}

export function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString();
}

export function generateId(prefix: string) {
  const ts = Date.now();
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}:${ts}-${rand}`;
}
