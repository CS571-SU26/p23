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

  const rollDice = async ({ entries, critical = false, critType = null, critDie = null }) => {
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

    const baseCritical = Boolean(critical) && canCriticalRoll(normalizedEntries);
    const request = {
      entries: normalizedEntries,
      critical: baseCritical,
      critType: critType || null,
      critDie: critDie || null,
    };

    try {
      // If there's a special crit modifier and it's a critical roll, perform modified rolling
      if (baseCritical && (request.critType === 'fatal' || request.critType === 'deadly')) {
        // find first eligible entry index (slashing, bludgeoning, piercing)
        // find first eligible entry: slashing, bludgeoning, or piercing (case-insensitive, allow variations)
        const eligibleIndex = normalizedEntries.findIndex((e) => {
          const dt = String(e.damageType || '').toLowerCase();
          return /(slashing|bludgeoning|piercing)/.test(dt);
        });

        // Build entries for the doubled part (copy of normalized entries)
        let doubledEntries = normalizedEntries.map((e) => ({ ...e }));

        if (eligibleIndex !== -1 && request.critType === 'fatal') {
          // replace the die type on the first eligible entry with the fatal die (use provided critDie like 'd12')
          doubledEntries[eligibleIndex] = { ...doubledEntries[eligibleIndex], dieType: String(request.critDie) };
        }

        const doubledNotations = doubledEntries.map(buildDiceNotation);
        const doubledResults = await diceBoxRef.current.roll(doubledNotations);
        const parsedDoubled = parseResults(doubledResults, { entries: doubledEntries, critical: false });

        // compute doubled groups by doubling each group's baseTotal/total
        const doubledGroups = parsedDoubled.groups.map((g) => {
          const diceExpr = Array.isArray(g.individualDice) && g.individualDice.length ? g.individualDice.join(' + ') : '0';
          const modifierExpr = g.modifier ? ` ${g.modifier >= 0 ? '+' : '-'} ${Math.abs(g.modifier)}` : '';
          const base = (g.baseTotal || 0);
          const doubledBase = base * 2;
          const doubledTotal = (g.total || 0) * 2;
          return {
            notation: g.notation || '',
            damageType: g.damageType || '',
            modifier: g.modifier || 0,
            individualDice: g.individualDice || [],
            baseTotal: doubledBase,
            total: doubledTotal,
            valueExpression: `${diceExpr}${modifierExpr} = ${base} * 2 = ${doubledTotal}`,
          };
        });

        // compute extra dice for fatal or deadly (these are NOT doubled)
        let extraGroup = null;
        if (eligibleIndex !== -1) {
          const primary = normalizedEntries[eligibleIndex];
          if (request.critType === 'fatal') {
            // one extra die of critDie
            const extraCount = 1;
            const extraNotation = `${extraCount}${String(request.critDie)}`;
            const extraResults = await diceBoxRef.current.roll([extraNotation]);
            const parsedExtra = parseResults(extraResults, { entries: [{ count: extraCount, dieType: String(request.critDie), modifier: 0, damageType: primary.damageType }], critical: false });
            extraGroup = parsedExtra.groups[0] || null;
          } else if (request.critType === 'deadly') {
            const primaryCount = Number(primary.count) || 1;
            // deadly mapping: base 1 or 2 -> +1, base 3 -> +2, base 4 -> +3, cap 3
            const extraCount = Math.min(3, Math.max(1, primaryCount - 1));
            if (extraCount > 0) {
              const extraNotation = `${extraCount}${String(request.critDie)}`;
              const extraResults = await diceBoxRef.current.roll([extraNotation]);
              const parsedExtra = parseResults(extraResults, { entries: [{ count: extraCount, dieType: String(request.critDie), modifier: 0, damageType: primary.damageType }], critical: false });
              extraGroup = parsedExtra.groups[0] || null;
            }
          }
        }

        // combine groups: doubledGroups (doubled) plus extraGroup (if any)
        const combinedGroups = [...doubledGroups];
        if (extraGroup) {
          combinedGroups.push({
            notation: extraGroup.notation || (request.critDie ? `1${request.critDie}` : 'extra'),
            damageType: extraGroup.damageType || '',
            modifier: 0,
            individualDice: extraGroup.individualDice || [],
            baseTotal: extraGroup.baseTotal || 0,
            total: extraGroup.total || 0,
            valueExpression: extraGroup.valueExpression || `${Array.isArray(extraGroup.individualDice) ? extraGroup.individualDice.join(' + ') : ''} = ${extraGroup.total || 0}`,
          });
        }

        const combinedBaseTotal = combinedGroups.reduce((s, g) => s + (g.baseTotal || 0), 0);
        const combinedTotal = combinedGroups.reduce((s, g) => s + (g.total || 0), 0);

        const finalParsed = {
          expression: buildExpression(normalizedEntries),
          groups: combinedGroups,
          baseTotal: combinedBaseTotal,
          total: combinedTotal,
          critical: true,
          requestedAt: Date.now(),
        };

        setLastRoll(finalParsed);
        return finalParsed;
        setLastRoll(finalParsed);
        return finalParsed;
      }

      // default (no special crit handling) — roll once and parse normally (parseResults will apply doubling when request.critical true)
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
