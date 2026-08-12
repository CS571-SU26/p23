import Panel from '../Common/Panel';
import SavedRollCard from './SavedRollCard';

export default function SavedRollPane({ savedRolls = [] }) {
  return (
    <Panel title="Saved Rolls">
      {/* Scoped styles to control the scrollbar behavior */}
      <style>{`
        /* Set a visible pane height comparable to the expression builder so the dice tray doesn't get pushed down.
           Adjust this value if your header/footer sizes differ. */
        .saved-rolls-scroll { height: 425px; overflow-y: auto; padding-right: 8px; }

        /* Hide scrollbar until hover; when visible the thumb overlays the reserved 8px area so it doesn't shift content */
        .saved-rolls-scroll::-webkit-scrollbar { width: 0; height: 0; }
        .saved-rolls-scroll:hover::-webkit-scrollbar { width: 8px; }
        .saved-rolls-scroll::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.25); border-radius: 4px; }
        .saved-rolls-scroll { scrollbar-width: none; }
        .saved-rolls-scroll:hover { scrollbar-width: thin; }

        /* Ensure the internal layout stacks cards vertically */
        .saved-rolls-list { display: flex; flex-direction: column; gap: 0.5rem; }
      `}</style>

      <div className="mt-2 saved-rolls-scroll">
        <div className="saved-rolls-list">
          {savedRolls?.length > 0 ? (
            savedRolls.map((roll) => <SavedRollCard key={roll.id} roll={roll} />)
          ) : (
            <div className="text-muted">No saved rolls yet.</div>
          )}
        </div>
      </div>
    </Panel>
  );
}