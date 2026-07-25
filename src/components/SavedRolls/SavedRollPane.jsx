import Panel from '../Common/Panel';
import SavedRollCard from './SavedRollCard';

export default function SavedRollPane({ savedRolls = [] }) {
  return (
    <div className="mt-4">
      <strong>Saved Rolls</strong>
      <div className="d-flex flex-wrap gap-3 mt-2">
        {savedRolls?.length > 0 ? (
          savedRolls.map((roll) => <SavedRollCard key={roll.id} roll={roll} />)
        ) : (
          <div className="text-muted">No saved rolls yet.</div>
        )}
      </div>
    </div>
  );
}