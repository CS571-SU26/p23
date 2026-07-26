import { useContext } from 'react';
import { DiceContext } from '../context/DiceContext.jsx';

export function useDice() {
  const context = useContext(DiceContext);
  if (!context) {
    throw new Error('useDice must be used within a DiceProvider');
  }

  return context;
}
