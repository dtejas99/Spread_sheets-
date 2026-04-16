import { useMemo } from 'react';
import { FormulaEngine, disp } from '../engines/FormulaEngine';

export const useFormulaEngine = (cellData) => {
  const engine = useMemo(() => new FormulaEngine(cellData), [cellData]);
  const displayValue = (raw) => disp(raw, engine);
  return { engine, displayValue };
};