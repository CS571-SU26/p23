export default function ModifierInput({ value = '0', onChange }) {
  return (
    <div className="d-flex align-items-center gap-2" style={{ minWidth: 160 }}>
      <label htmlFor="modifierInput" className="form-label mb-0 text-nowrap">Modifier</label>

      <input
        type="number"
        id="modifierInput"
        className="form-control form-control-sm"
        style={{ width: 70 }}
        placeholder="0"
        value={value}
        onChange={(event) => onChange?.(event.target.value)}
        aria-label="Dice modifier"
      />
    </div>
  );
}