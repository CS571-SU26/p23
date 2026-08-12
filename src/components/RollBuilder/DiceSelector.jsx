export default function DiceSelector({ value = { count: 1, dieType: 'd20' }, onChange }) {
  const handleCountChange = (event) => {
    onChange?.({ ...value, count: Number(event.target.value) || 1 });
  };

  const handleDieTypeChange = (event) => {
    onChange?.({ ...value, dieType: event.target.value });
  };

  return (
    <div className="d-flex align-items-center gap-2" style={{ minWidth: 220 }}>
      <label htmlFor="diceCountInput" className="form-label mb-0 text-nowrap">Dice</label>

      <input
        id="diceCountInput"
        type="number"
        min="1"
        max="100"
        className="form-control form-control-sm"
        style={{ width: 60 }}
        value={value.count}
        onChange={handleCountChange}
        aria-label="Dice count"
      />

      <select
        id="diceTypeSelect"
        className="form-select form-select-sm"
        style={{ width: 80 }}
        value={value.dieType}
        onChange={handleDieTypeChange}
        aria-label="Die type"
      >
        <option value="d4">d4</option>
        <option value="d6">d6</option>
        <option value="d8">d8</option>
        <option value="d10">d10</option>
        <option value="d12">d12</option>
        <option value="d20">d20</option>
        <option value="d100">d100</option>
      </select>
    </div>
  );
}