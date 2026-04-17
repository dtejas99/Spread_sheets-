// src/store/spreadsheetStore.js
import { create } from 'zustand';
import { cid, pref } from '../utils/cellUtils';

const useSpreadsheetStore = create((set, get) => ({
  cellData: new Map(),
  anchor: 'A1',
  sel: null,
  editing: false,
  
  updateCellData: (updateFn) => {
    const newData = new Map(get().cellData);
    updateFn(newData);
    set({ cellData: newData });
  },
  
  setAnchor: (row, col) => set({ anchor: cid(row, col), editing: false }),
  setEditing: (editing) => set({ editing }),
  setSelection: (sel, anchor) => set({ sel, anchor }),
  extendSel: (row, col) => {
    const { anchor, sel } = get();
    const a = pref(anchor);
    if (!a) return;
    set({
      sel: {
        r1: Math.min(a.row, row),
        c1: Math.min(a.col, col),
        r2: Math.max(a.row, row),
        c2: Math.max(a.col, col),
      }
    });
  },
}));

export { useSpreadsheetStore };