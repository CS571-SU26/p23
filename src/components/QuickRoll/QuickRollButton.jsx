import Button from '../Common/Button';
import { useDice } from '../../hooks/useDice';

export default function QuickRollButton({ label }) {
  const { rollDice, isReady } = useDice();

  const handleClick = async () => {
    await rollDice({
      entries: [
        {
          count: 1,
          dieType: label,
          modifier: 0,
          damageType: '',
        },
      ],
      critical: false,
    });
  };

  return (
    <Button variant="primary" onClick={handleClick} disabled={!isReady}>
      {label}
    </Button>
  );
}