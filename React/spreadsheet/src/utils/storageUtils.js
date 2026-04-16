export const saveToLS = (spreadsheets, currentWbId, currentSheetId, cellData) => {
  const obj = { 
    spreadsheets, 
    wbId: currentWbId, 
    sheetId: currentSheetId, 
    cellData: Object.fromEntries(cellData) 
  };
  localStorage.setItem("smp5", JSON.stringify(obj));
};

export const loadFromLS = () => {
  try {
    const d = JSON.parse(localStorage.getItem("smp5") || "null");
    if (!d) return null;
    const cellData = new Map(Object.entries(d.cellData || {}));
    return { spreadsheets: d.spreadsheets || [], currentWbId: d.wbId, currentSheetId: d.sheetId, cellData };
  } catch { return null; }
};