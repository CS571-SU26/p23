import QuickRollPane from '../QuickRoll/QuickRollPane';
import RollBuilder from '../RollBuilder/RollBuilder';
import SavedRollPane from '../SavedRolls/SavedRollPane';
import React from 'react';

export default function MainLayout({ savedRolls = [], onSaveRoll, setSavedRolls }) {
  // roll state is unused here in the previous implementation; keep minimal

  return (
    <div className="container-fluid p-4">
      <div className="row g-3">
        <div className="col-md-3">
          <QuickRollPane />
        </div>
        <div className="col-md-6">
          <RollBuilder onSaveRoll={onSaveRoll} />
        </div>
        <div className="col-md-3">
          <SavedRollPane savedRolls={savedRolls} setSavedRolls={setSavedRolls} />
        </div>
      </div>
    </div>
  );
}
