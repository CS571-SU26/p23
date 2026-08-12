import { useState } from 'react';
import { useDice } from '../../hooks/useDice';
import { canCriticalRoll } from '../../utils/rollUtils';

export default function SavedRollCard({ roll }) {
  const { rollDice, isReady } = useDice();
  const [isCritical, setIsCritical] = useState(false);
  const criticalEligible = canCriticalRoll(roll.entries);
  const critLabel = roll.critType ? `${roll.critType.charAt(0).toUpperCase() + roll.critType.slice(1)} ${roll.critDie || ''}`.trim() : null;

  const formatEntry = (entry) => {
    const modifierValue = Number(entry.modifier) || 0;
    const modifierDisplay =
      modifierValue === 0 ? '' : `${modifierValue > 0 ? '+' : ''}${modifierValue}`;

    return `${entry.count}${entry.dieType}${modifierDisplay}${entry.damageType ? ` ${entry.damageType}` : ''}`;
  };

  const handleRoll = async () => {
    await rollDice({ entries: roll.entries, critical: isCritical && criticalEligible, critType: roll.critType, critDie: roll.critDie });
  };

  return (
    <div className="card p-2" style={{overflow: 'visible' }}>
      <div className="fw-bold" style={{ fontSize: '0.95rem', lineHeight: 1 }}>
        {roll.title}
        {critLabel ? (
          <small className="text-muted ms-2" style={{ fontSize: '0.85rem' }}>({critLabel})</small>
        ) : null}
      </div>

      <div className="small text-muted mt-1" style={{ fontSize: '0.9rem', lineHeight: 1.1 }}>
        {roll.entries.map((entry, index) => (
          // show full entry, allow wrapping so users see everything
          <div key={`${roll.id}-${index}`}>{formatEntry(entry)}</div>
        ))}
      </div>

      {critLabel ? (
        <div className="mt-1">
          <span className="badge bg-warning text-dark" style={{ fontSize: '0.8rem' }}>{critLabel}</span>
        </div>
      ) : null}

      <div className="mt-2 d-flex align-items-center">
        <div className="form-check mb-0">
          <input
            id={`critical-${roll.id}`}
            className="form-check-input"
            type="checkbox"
            checked={isCritical}
            onChange={(e) => setIsCritical(e.target.checked)}
            disabled={!criticalEligible}
            style={{ transform: 'scale(0.95)' }}
            aria-label={`Roll saved entry ${roll.title} as a critical hit`}
          />
        </div>
        <label className="form-check-label mb-0 ms-2" htmlFor={`critical-${roll.id}`} style={{ fontSize: '0.9rem' }}>
          Roll as a critical
        </label>

        <button
          type="button"
          className="btn btn-sm btn-primary ms-auto"
          onClick={handleRoll}
          disabled={!isReady || (isCritical && !criticalEligible)}
          style={{ fontSize: '0.9rem', padding: '0.25rem 0.6rem' }}
          aria-label={`Roll saved entry ${roll.title}`}
        >
          Roll
        </button>
      </div>
    </div>
  );
}