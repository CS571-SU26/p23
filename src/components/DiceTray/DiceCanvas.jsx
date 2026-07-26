import { useDice } from '../../hooks/useDice';

export default function DiceCanvas() {
  const { isReady, error } = useDice();

  return (
    <div className="border rounded p-5 bg-light text-center">
      <div id="dice-box" style={{ minHeight: 320, position: 'relative' }}>
        {!isReady ? (
          <div className="h-100 d-flex flex-column justify-content-center align-items-center text-muted">
            <div className="spinner-border text-secondary" role="status" aria-hidden="true" />
            <div className="mt-2">Initializing dice engine...</div>
            {error ? <div className="text-danger mt-2">{error}</div> : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
