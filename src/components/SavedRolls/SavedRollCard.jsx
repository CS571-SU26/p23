export default function SavedRollCard({ roll }) {
  const formatEntry = (entry) => {
    const modifierValue = Number(entry.modifier) || 0;
    const modifierDisplay =
      modifierValue === 0 ? '' : `${modifierValue > 0 ? '+' : ''}${modifierValue}`;

    return `${entry.count}${entry.dieType}${modifierDisplay}${entry.damageType ? ` ${entry.damageType}` : ''}`;
  };

  return (
    <div className="card p-3" style={{ minWidth: 220 }}>
      <div className="fw-bold">{roll.title}</div>
      <div className="small text-muted mt-2">
        {roll.entries.map((entry, index) => (
          <div key={`${roll.id}-${index}`}>{formatEntry(entry)}</div>
        ))}
      </div>
    </div>
  );
}