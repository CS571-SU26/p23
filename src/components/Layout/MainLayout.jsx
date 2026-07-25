import QuickRollPane from '../QuickRoll/QuickRollPane';
import RollBuilder from '../RollBuilder/RollBuilder';
import SavedRollPane from '../SavedRolls/SavedRollPane';
import React from 'react';
import { useState } from 'react';

export default function MainLayout() {
  const [roll, setRoll] = useState('');
  const [savedRolls, setSavedRolls] = useState([]);

  const handleSaveRoll = (savedRoll) => {
    setSavedRolls((prev) => [...prev, savedRoll]);
  };

  return (
    <div className="container-fluid p-4">
      <div className="row g-3">
        <div className="col-md-3">
          <QuickRollPane />
        </div>
        <div className="col-md-6">
          <RollBuilder onSaveRoll={handleSaveRoll} />
        </div>
        <div className="col-md-3">
          <SavedRollPane savedRolls={savedRolls} />
        </div>
      </div>
    </div>
  );
}