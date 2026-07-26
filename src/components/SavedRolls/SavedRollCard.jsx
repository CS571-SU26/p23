import { useState } from 'react';
import { useDice } from '../../hooks/useDice';
import { canCriticalRoll } from '../../utils/rollUtils';

export default function SavedRollCard({ roll }) {
  const { rollDice, isReady } = useDice();
  const [isCritical, setIsCritical] = useState(false);
  const criticalEligible = canCriticalRoll(roll.entries);

  const formatEntry = (entry) => {
    const modifierValue = Number(entry.modifier) || 0;
    const modifierDisplay =
      modifierValue === 0 ? '' : `${modifierValue > 0 ? '+' : ''}${modifierValue}`;

    return `${entry.count}${entry.dieType}${modifierDisplay}${entry.damageType ? ` ${entry.damageType}` : ''}`;
  };

  const handleRoll = async () => {
    await rollDice({ entries: roll.entries, critical: isCritical && criticalEligible });
  };

  return (
    <div className="card p-3" style={{ minWidth: 220 }}>
      <div className="fw-bold">{roll.title}</div>
      <div className="small text-muted mt-2">
        {roll.entries.map((entry, index) => (
          <div key={`${roll.id}-${index}`}>{formatEntry(entry)}</div>
        ))}
      </div>

      <div className="mt-3">
        <div className="form-check mb-2">
          <input
            id={`critical-${roll.id}`}
            className="form-check-input"
            type="checkbox"
            checked={isCritical}
            onChange={(e) => setIsCritical(e.target.checked)}
            disabled={!criticalEligible}
          />
          <label className="form-check-label" htmlFor={`critical-${roll.id}`}>
            Roll as a critical
          </label>
          {!criticalEligible ? (
            <div className="form-text text-muted">
              Critical rolls are only valid when all dice are smaller than d20.
            </div>
          ) : null}
        </div>

        <button
          type="button"
          className="btn btn-sm btn-primary w-100"
          onClick={handleRoll}
          disabled={!isReady || (isCritical && !criticalEligible)}
        >
          Roll
        </button>
      </div>
    </div>
  );
}