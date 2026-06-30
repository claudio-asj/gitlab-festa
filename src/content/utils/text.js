export function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function matchesTargetColumn(title, targetColumnNames) {
  const normalizedTitle = normalizeText(title);
  return targetColumnNames.some((columnName) => normalizedTitle.includes(normalizeText(columnName)));
}
