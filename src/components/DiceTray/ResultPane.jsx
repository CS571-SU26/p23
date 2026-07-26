import Panel from '../Common/Panel';
import { useDice } from '../../hooks/useDice';

export default function ResultPane() {
  const { lastRoll, error } = useDice();

  if (error) {
    return (
      <Panel title="Roll Result">
        <div className="small text-danger">{error}</div>
      </Panel>
    );
  }

  return (
    <Panel title="Roll Result">
      <div className="small">
        <p>
          <strong>Expression:</strong> {lastRoll?.expression || '--'}
        </p>

        <div>
          <strong>Roll Details:</strong>
          {lastRoll?.groups?.length ? (
            <div className="ps-2">
              {lastRoll.groups.map((group, index) => (
                <div key={`${group.notation}-${index}`}>
                  <span className="fw-semibold">
                    {group.damageType || 'Untyped'}
                  </span>
                  : {group.notation} =&nbsp;
                  {group.valueExpression} =&nbsp;
                  <strong>{group.total}</strong>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-muted">--</div>
          )}
        </div>

        <p className="mt-2">
          <strong>Total:</strong>{' '}
          {typeof lastRoll?.total === 'number' ? lastRoll.total : '--'}
        </p>
        {lastRoll?.critical ? (
          <p className="mb-0 text-warning">
            Critical hit multiplier applied.
          </p>
        ) : null}
      </div>
    </Panel>
  );
}