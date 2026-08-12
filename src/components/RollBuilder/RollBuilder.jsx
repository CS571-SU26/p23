import Panel from '../Common/Panel';
import DiceSelector from './DiceSelector';
import ModifierInput from './ModifierInput';
import DamageTypeSelector from './DamageTypeSelector';
import { useState } from 'react';
import { useDice } from '../../hooks/useDice';
import { canCriticalRoll } from '../../utils/rollUtils';

export default function RollBuilder({ onSaveRoll}) {
  const [selectedDice, setSelectedDice] = useState({ count: 1, dieType: 'd20' });
  const [modifier, setModifier] = useState('0');
  const [damageType, setDamageType] = useState('');
  const [builderEntries, setBuilderEntries] = useState([]);
  const [rollMessage, setRollMessage] = useState('');
  const [isCritical, setIsCritical] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [saveTitle, setSaveTitle] = useState('');
  // new critical modifier state
  const [critType, setCritType] = useState(null); // null | 'fatal' | 'deadly'
  const [critDie, setCritDie] = useState('d12');
  const { rollDice } = useDice();

 const formatEntry = (entry) => {
    const modifierValue = Number(entry.modifier) || 0;
    const modifierDisplay =
      modifierValue === 0 ? '' : `${modifierValue > 0 ? '+' : ''}${modifierValue}`;
    const damageText = entry.damageType ? ` ${entry.damageType}` : '';

    return `${entry.count}${entry.dieType}${modifierDisplay}${damageText}`;
  };

  const handleAddToBuilder = () => {
    const newEntry = {
      count: selectedDice.count,
      dieType: selectedDice.dieType,
      modifier: Number(modifier) || 0,
      damageType,
    };

    if (!newEntry.count || !newEntry.dieType) {
      return;
    }

    setBuilderEntries((prev) => [...prev, newEntry]);
    resetCurrentInputs();
    setRollMessage('');
  };

  const handleRoll = async () => {
    const currentEntry = {
      count: selectedDice.count,
      dieType: selectedDice.dieType,
      modifier: Number(modifier) || 0,
      damageType,
    };

    const entriesToRoll = builderEntries.length ? builderEntries : [currentEntry];
    if (!entriesToRoll.length || entriesToRoll.some((entry) => !entry.count || !entry.dieType)) {
      return;
    }

    const builtExpression = entriesToRoll.map(formatEntry).join(' + ');
    setRollMessage(`Rolling: ${builtExpression}${isCritical ? ' as critical' : ''}`);

    const result = await rollDice({ entries: entriesToRoll, critical: isCritical, critType: critType, critDie: critDie });
    if (result) {
      setRollMessage(`Roll complete: ${builtExpression} = ${result.total}${result.critical ? ' (critical)' : ''}`);
    }
  };

  const resetCurrentInputs = () => {
    setSelectedDice({ count: 1, dieType: 'd20' });
    setModifier('0');
    setDamageType('');
    setRollMessage('');
  };

  const clearBuilderAndInputs = () => {
    setBuilderEntries([]);
    setRollMessage('');
    setSelectedDice({ count: 1, dieType: 'd20' });
    setModifier('0');
    setDamageType('');
    setIsCritical(false);
  };

  const handleSaveRoll = () => {
    const trimmedTitle = saveTitle.trim();
    if (!trimmedTitle || builderEntries.length === 0) return;

    const newSavedRoll = {
      id: Date.now(),
      title: trimmedTitle,
      entries: builderEntries.map((entry) => ({ ...entry })),
      // include critical modifier settings on saved roll
      critType: critType || null,
      critDie: critType ? critDie : null,
    };

    console.log("Rollbuilder emitting saved roll ->", newSavedRoll);

    // send saved roll to parent; parent owns savedRolls state and rendering
    onSaveRoll?.(newSavedRoll);

    // clear builder + modal on successful save
    clearBuilderAndInputs();
    setSaveTitle('');
    setShowSaveModal(false);
  };

  const currentEntry = {
    count: selectedDice.count,
    dieType: selectedDice.dieType,
    modifier: Number(modifier) || 0,
    damageType,
  };

  const entriesToRoll = builderEntries.length ? builderEntries : [currentEntry];
  const criticalEligible = canCriticalRoll(entriesToRoll);
  const critLabel = critType ? `${critType.charAt(0).toUpperCase() + critType.slice(1)} ${critDie || ''}`.trim() : null;

  return (
    <Panel title="Roll Builder">
     <div className="d-flex flex-wrap gap-3 align-items-end">
       <div className="mb-3">
         <DiceSelector value={selectedDice} onChange={setSelectedDice} />
       </div>

       <div className="mb-3">
         <ModifierInput value={modifier} onChange={setModifier} />
       </div>

       <div className="mb-3">
         <DamageTypeSelector value={damageType} onChange={setDamageType} />
       </div>

       <div className="mb-3">
         <fieldset aria-label="Critical modifier selection">
           <legend className="form-label mb-1">Critical modifier</legend>
           <div className="d-flex gap-2 align-items-center">
             <div className="form-check">
               <input
                 className="form-check-input"
                 type="radio"
                 name="critType"
                 id="crit-none"
                 checked={!critType}
                 onChange={() => setCritType(null)}
                 aria-label="No critical modifier"
               />
               <label className="form-check-label" htmlFor="crit-none">None</label>
             </div>

             <div className="form-check">
               <input
                 className="form-check-input"
                 type="radio"
                 name="critType"
                 id="crit-fatal"
                 checked={critType === 'fatal'}
                 onChange={() => setCritType('fatal')}
                 aria-label="Fatal critical modifier"
               />
               <label className="form-check-label" htmlFor="crit-fatal">Fatal</label>
             </div>

             <div className="form-check">
               <input
                 className="form-check-input"
                 type="radio"
                 name="critType"
                 id="crit-deadly"
                 checked={critType === 'deadly'}
                 onChange={() => setCritType('deadly')}
                 aria-label="Deadly critical modifier"
               />
               <label className="form-check-label" htmlFor="crit-deadly">Deadly</label>
             </div>

             {critType ? (
               <select
                 className="form-select form-select-sm ms-2"
                 value={critDie}
                 onChange={(e) => setCritDie(e.target.value)}
                 style={{ width: 'auto' }}
                 aria-label="Critical die size"
               >
                 <option value="d4">d4</option>
                 <option value="d6">d6</option>
                 <option value="d8">d8</option>
                 <option value="d10">d10</option>
                 <option value="d12">d12</option>
                 <option value="d20">d20</option>
               </select>
             ) : null}
           </div>
         </fieldset>
       </div>

       <div className="mb-3">
         <button
           type="button"
           className="btn btn-outline-primary"
           onClick={handleAddToBuilder}
           aria-label="Add current dice expression to the expression builder"
         >
           Add to Builder
         </button>
       </div>
     </div>

      <div className="border rounded p-4 bg-light">
        <div className="d-flex justify-content-between align-items-start mb-3">
          <strong>Expression Builder</strong>
          <button
            type="button"
            className="btn btn-link p-0 text-success"
            title="Save Roll"
            onClick={() => setShowSaveModal(true)}
            disabled={builderEntries.length === 0}
            style={{ fontSize: '1.3rem', lineHeight: 1 }}
            aria-label="Save current expression"
          >
            +
          </button>
        </div>

        <div className="mt-2">
          {builderEntries.length > 0 ? (
            <>
              {builderEntries.map((entry, index) => (
                <div key={`${entry.count}${entry.dieType}-${index}`}>
                  {index + 1}. {formatEntry(entry)}
                </div>
              ))}
 
              <div className="mt-2 fw-bold">
                Overall: {builderEntries.map(formatEntry).join(' + ')}
              </div>
            </>
          ) : (
            <div className="text-muted">
              Add one or more expressions to build the roll.
            </div>
          )}
        </div>

        <div className="mt-3 mb-3 form-check">
          <input
            id="criticalToggle"
            type="checkbox"
            className="form-check-input"
            checked={isCritical}
            onChange={(e) => setIsCritical(e.target.checked)}
            disabled={!criticalEligible}
            aria-label="Roll the current expression as a critical hit"
          />
          <label className="form-check-label" htmlFor="criticalToggle">
            Roll as a critical {critLabel ? <small className="text-muted ms-2">({critLabel})</small> : null}
          </label>
        </div>

        {rollMessage ? (
          <div className="alert alert-success py-2 mb-3" role="status" aria-live="polite">{rollMessage}</div>
        ) : null}

        <button type="button" className="btn btn-primary" onClick={handleRoll} aria-label="Trigger the current dice roll">
          Trigger Roll
        </button>

        <button type="button" className="btn btn-outline-secondary" onClick={clearBuilderAndInputs} aria-label="Reset the expression builder">
          Reset
        </button>

        {/* plain save button moved into Expression Builder header */}
      </div>

      <div>
        {showSaveModal ? (
          <div
            className="modal d-block"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
            aria-labelledby="save-roll-modal-title"
            style={{ backgroundColor: 'rgba(0,0,0,0.25)' }}
          >
            <div className="modal-dialog" role="document">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title" id="save-roll-modal-title">Save Roll</h5>
                  <button
                    type="button"
                    className="btn-close"
                    aria-label="Close save roll dialog"
                    onClick={() => {
                      setShowSaveModal(false);
                      setSaveTitle('');
                    }}
                  />
                </div>
 
                <div className="modal-body">
                  <label htmlFor="save-roll-title-input" className="form-label">Roll Title</label>
                  <input
                    id="save-roll-title-input"
                    type="text"
                    className="form-control"
                    value={saveTitle}
                    onChange={(e) => setSaveTitle(e.target.value)}
                    placeholder="e.g. Fireball Combo"
                    aria-label="Saved roll title"
                  />
                </div>
 
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => {
                      setShowSaveModal(false);
                      setSaveTitle('');
                    }}
                    aria-label="Cancel saving the roll"
                  >
                    Cancel
                  </button>
                  <button type="button" className="btn btn-primary" onClick={handleSaveRoll} aria-label="Save the current roll to the saved rolls list">
                    Save
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </Panel>
  );
}