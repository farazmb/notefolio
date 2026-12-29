export function escapeCsvCell(value: unknown): string {
  let content = String(value ?? "");

  if (/^[\s\u0000-\u001f]*[=+\-@]/.test(content)) {
    content = `'${content}`;
  }

  return `"${content.replace(/"/g, '""')}"`;
}
