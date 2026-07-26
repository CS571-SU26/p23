import { createContext, useEffect, useMemo, useRef, useState } from 'react';
import DiceBox from '@3d-dice/dice-box';
import { buildDiceNotation, buildExpression, canCriticalRoll } from '../utils/rollUtils';

export const DiceContext = createContext();

export function DiceProvider({ children }) {
  const diceBoxRef = useRef(null);
  const [isReady, setIsReady] = useState(false);
  const readyRef = useRef(false);
  const [lastRoll, setLastRoll] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (diceBoxRef.current) {
      return;
    }

    const diceBox = new DiceBox({
      container: '#dice-box',
      assetPath: `${import.meta.env.BASE_URL}assets/`,
      offscreen: true,
      scale: 10,
    });

    diceBoxRef.current = diceBox;

    diceBox
      .init()
      .then(() => {
        readyRef.current = true;
        setIsReady(true);
      })
      .catch((e) => {
        console.error('DiceBox initialization failed', e);
        setError('Unable to initialize dice engine.');
      });

    return () => {
      const diceBox = diceBoxRef.current;
      if (!diceBox || !readyRef.current) {
        return;
      }
      if (typeof diceBox.clear === 'function') {
        try {
          diceBox.clear();
        } catch (cleanupError) {
          console.warn('DiceBox cleanup skipped because clear() failed:', cleanupError);
        }
      }
    };
  }, []);

  const normalizeRollResults = (results) => {
    const rawResults = Array.isArray(results) ? results : [];
    if (!rawResults.length) return [];

    const first = rawResults[0];
    if (first && typeof first === 'object' && 'groupId' in first) {
      const grouped = rawResults.reduce((acc, roll) => {
        const groupKey = roll.groupId ?? 'default';
        if (!acc.has(groupKey)) {
          acc.set(groupKey, { rolls: [] });
        }
        acc.get(groupKey).rolls.push(roll);
        return acc;
      }, new Map());
      return Array.from(grouped.values());
    }

    return rawResults;
  };

  const parseResults = (results, request) => {
    const multiplier = request.critical ? 2 : 1;
    const normalizedResults = normalizeRollResults(results);

    const groups = normalizedResults.map((resultGroup, index) => {
      const entry = request.entries[index] || {};
      const rawRolls = Array.isArray(resultGroup.rolls)
        ? resultGroup.rolls
        : Array.isArray(resultGroup.rollsArray)
        ? resultGroup.rollsArray
        : resultGroup.rolls && typeof resultGroup.rolls === 'object'
        ? Object.values(resultGroup.rolls)
        : [];

      const individualDice = rawRolls.map((roll) => {
        if (roll == null) {
          return 0;
        }
        if (typeof roll === 'number') {
          return roll;
        }

        const value = typeof roll.value === 'number' ? roll.value : Number(roll.value);
        return Number.isFinite(value) ? value : 0;
      });

      const diceSum = individualDice.reduce((sum, value) => sum + Number(value || 0), 0);
      const modifier = Number(entry.modifier) || 0;
      const baseTotal = diceSum + modifier;
      const total = baseTotal * multiplier;
      const modifierExpression = modifier !== 0 ? ` ${modifier >= 0 ? '+' : '-'} ${Math.abs(modifier)}` : '';
      const diceExpression = individualDice.length ? individualDice.join(' + ') : '0';
      const expressionDetail = `${diceExpression}${modifierExpression}`;
      const valueExpression = request.critical
        ? `${expressionDetail} = ${baseTotal} * ${multiplier} = ${total}`
        : `${expressionDetail} = ${baseTotal}`;

      return {
        notation: resultGroup.notation || buildDiceNotation(entry),
        damageType: entry.damageType || resultGroup.damageType || '',
        modifier,
        individualDice,
        baseTotal,
        total,
        valueExpression,
      };
    });

    const baseTotal = groups.reduce((sum, group) => sum + group.baseTotal, 0);
    const total = groups.reduce((sum, group) => sum + group.total, 0);

    return {
      expression: buildExpression(request.entries),
      groups,
      baseTotal,
      total,
      critical: Boolean(request.critical),
      requestedAt: Date.now(),
    };
  };

  const rollDice = async ({ entries, critical = false }) => {
    if (!diceBoxRef.current || !isReady) {
      setError('Dice engine is not ready yet.');
      return null;
    }

    const normalizedEntries = entries.map((entry) => ({
      count: Number(entry.count) || 1,
      dieType: String(entry.dieType || 'd20').trim(),
      modifier: Number(entry.modifier) || 0,
      damageType: String(entry.damageType || '').trim(),
    }));

    const request = {
      entries: normalizedEntries,
      critical: Boolean(critical) && canCriticalRoll(normalizedEntries),
    };

    try {
      const notations = request.entries.map(buildDiceNotation);
      const results = await diceBoxRef.current.roll(notations);
      const parsed = parseResults(results, request);
      setLastRoll(parsed);
      return parsed;
    } catch (rollError) {
      console.error('Dice roll failed', rollError);
      setError('Dice roll failed.');
      return null;
    }
  };

  const value = useMemo(
    () => ({
      isReady,
      lastRoll,
      error,
      rollDice,
      canCriticalRoll,
    }),
    [isReady, lastRoll, error]
  );

  return <DiceContext.Provider value={value}>{children}</DiceContext.Provider>;
}
