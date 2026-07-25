export default function DamageTypeSelector({ value = '', onChange }) {

    return (
        <div className="d-flex align-items-center gap-2" style={{ minWidth: 220 }}>
            <label htmlFor="damageTypeSelect" className="form-label mb-0 text-nowrap">Damage Type</label>
           
            <select id="damageTypeSelect" 
            className="form-select form-select-sm" 
            style={{ width: 140 }}
            value={value} 
            onChange={(event) => onChange?.(event.target.value)}
            >

                <option value="">none</option>
                <option value="Slashing">Slashing</option>
                <option value="Bludgeoning">Bludgeoning</option>
                <option value="Piercing">Piercing</option>
                <option value="Acid">Acid</option>
                <option value="Cold">Cold</option>
                <option value="Fire">Fire</option>
                <option value="Electricity">Electricity</option>
                <option value="Sonic">Sonic</option>
                <option value="Vitality">Vitality</option>
                <option value="Void">Void</option>
                <option value="Force">Force</option>
                <option value="Spirit">Spirit</option>
                <option value="Mental">Mental</option>
                <option value="Poison">Poison</option>
                <option value="Bleed">Bleed</option>
                <option value="Other">Other</option>
                <option value="untyped">untyped</option>
                </select>
        </div>
    );
}
