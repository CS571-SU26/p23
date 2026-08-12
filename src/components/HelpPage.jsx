import React from 'react';

export default function HelpPage() {
  return (
    <main className="container p-4" aria-labelledby="help-page-title">
      <h2 id="help-page-title">Dice Roller — Help</h2>
      <p className="text-muted">Quick guide to using the Dice Roller app.</p>

      <h4>Rolling Dice</h4>
      <p>
        Use the Roll Builder to create one or more expressions (e.g., "3d8 +2 Piercing"). Select a die count,
        die type, optional modifier, and a damage type, then click "Add to Builder". When you have one or more
        entries in the Expression Builder you can trigger a roll with <strong>Trigger Roll</strong>.
      </p>

      <h4>Critical Rolls</h4>
      <p>
        Toggle "Roll as a critical" to perform a critical hit calculation. You can also choose a critical
        modifier in the "Critical modifier" area:
      </p>
      <ul>
        <li>
          <strong>Fatal</strong> — Replaces the first slashing/bludgeoning/piercing damage group's die with the
          selected fatal die for the doubled portion, then adds one additional fatal die (not doubled).
          Example: 1d8+4 slashing with Fatal d12 → 2*(1d12+4) + 1d12.
        </li>
        <li>
          <strong>Deadly</strong> — Adds extra dice of the selected deadly die based on the primary dice count
          for the first slashing/bludgeoning/piercing group. Mapping: base 1 or 2 → +1, base 3 → +2,
          base 4+ → +3 (max 3). Extra deadly dice are added once (not doubled).
        </li>
      </ul>

      <h4>Saved Rolls</h4>
      <p>
        Save a built expression by clicking the + button in the Expression Builder header and providing a title.
        Saved rolls appear in the right-hand panel. From there you can toggle critical and roll the saved entry.
        Saved rolls include any selected Fatal or Deadly modifier.
      </p>

      <h4>Import / Export</h4>
      <p>
        Use <strong>Export Saved Rolls</strong> to create a JSON file containing your saved rolls. The app prompts for a filename
        before downloading. Use <strong>Import Saved Rolls</strong> to load a previously exported JSON file. Importing
        replaces the current saved-rolls list.
      </p>

      <h4>Search</h4>
      <p>
        Use the search field on the right side of the navbar to search the 2E AonPRD website. Type a query and press the
        magnifying-glass button to open the search results on the external site.
      </p>

      <h4>Navigation</h4>
      <p>
        Click <strong>Home</strong> in the navbar to return to the main dice rolling page.
      </p>

      <hr />
      <p className="small text-muted">If something doesn't behave as described, please report the steps to reproduce.</p>
    </main>
  );
}
