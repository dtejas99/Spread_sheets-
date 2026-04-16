// src/store/spreadsheetStore.js
import { create } from 'zustand';
import { cid } from '../utils/cellUtils';

const mockData = new Map();
// // Add some sample data
// mockData.set('A1', 'Hello');
// mockData.set('B1', 'World');
// mockData.set('C1', '10');
// mockData.set('D1', '20');
// mockData.set('A2', '=SUM(C1:D1)');
// mockData.set('B2', 'Test');

const useSpreadsheetStore = create((set, get) => ({
  spreadsheets: [
    {
      id: 'wb1',
      name: 'Sample Workbook',
      sheets: [
        { id: 'sheet1', name: 'Sheet1', sheetIndex: 0, cellData: Object.fromEntries(mockData) }
      ]
    }
  ],
  currentWbId: 'wb1',
  currentSheetId: 'sheet1',
  cellData: mockData,
  anchor: 'A1',
  sel: null,
  editing: false,
  loading: false,
  error: null,

  init: async () => {
    console.log('Store initialized with mock data');
    set({ loading: false });
  },

  loadSheet: async (sheetId) => {
    console.log('Loading sheet:', sheetId);
  },

  updateCellData: async (updateFn) => {
    const newData = new Map(get().cellData);
    updateFn(newData);
    set({ cellData: newData });
  },

  setAnchor: (row, col) => set({ anchor: cid(row, col), editing: false }),
  setEditing: (editing) => set({ editing }),
  extendSel: () => {},
  setSelection: () => {},
  switchWb: async () => {},
  addSheet: async () => {},
  createWb: async (name) => {
    console.log('Creating workbook:', name);
  },
  deleteWb: async () => {},
}));

export { useSpreadsheetStore };