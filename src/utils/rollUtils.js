export function buildDiceNotation(entry) {
  const count = Number(entry.count) || 1;
  const dieType = String(entry.dieType || '').trim();
  const modifierValue = Number(entry.modifier) || 0;
  const modifierSuffix = modifierValue === 0 ? '' : `${modifierValue > 0 ? '+' : ''}${modifierValue}`;

  return `${count}${dieType}${modifierSuffix}`;
}

export function formatEntry(entry) {
  const modifierValue = Number(entry.modifier) || 0;
  const modifierDisplay = modifierValue === 0 ? '' : `${modifierValue > 0 ? '+' : ''}${modifierValue}`;
  const damageText = entry.damageType ? ` ${entry.damageType}` : '';

  return `${entry.count || 1}${entry.dieType || 'd20'}${modifierDisplay}${damageText}`;
}

export function buildExpression(entries = []) {
  return entries.map(formatEntry).join(' + ');
}

export function getDieSize(entry) {
  const match = String(entry.dieType || '').trim().match(/^d(\d+)$/i);
  return match ? Number(match[1]) : NaN;
}

export function canCriticalEntry(entry) {
  const size = getDieSize(entry);
  return Number.isInteger(size) && size < 20;
}

export function canCriticalRoll(entries = []) {
  if (!entries.length) return false;
  return entries.every(canCriticalEntry);
}
