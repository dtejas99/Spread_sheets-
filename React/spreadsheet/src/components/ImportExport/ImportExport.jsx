// d:/React/spreadsheet/src/components/ImportExport/ImportExport.jsx
import React, { useRef } from 'react';

export const ImportExport = ({ cellData, onImport, onToast }) => {
  const fileInputRef = useRef(null);

  const n2c = (n) => {
    let r = '';
    while (n > 0) { 
      n--; 
      r = String.fromCharCode(65 + (n % 26)) + r; 
      n = Math.floor(n / 26); 
    }
    return r;
  };

  const c2n = (s) => {
    let n = 0; 
    for (let i = 0; i < s.length; i++) 
      n = n * 26 + (s.charCodeAt(i) - 64); 
    return n;
  };

  const handleExport = () => {
    if (!cellData || cellData.size === 0) {
      onToast?.('Nothing to export — sheet is empty.', 'err');
      return;
    }

    let maxRow = 0, maxCol = 0;
    cellData.forEach((_, ref) => {
      const m = String(ref).match(/^([A-Z]+)(\d+)$/);
      if (!m) return;
      const col = c2n(m[1]);
      const row = parseInt(m[2], 10);
      if (row > maxRow) maxRow = row;
      if (col > maxCol) maxCol = col;
    });

    if (maxRow === 0 || maxCol === 0) {
      onToast?.('Nothing to export — sheet is empty.', 'err');
      return;
    }

    const rows = [];
    for (let r = 1; r <= maxRow; r++) {
      const cells = [];
      for (let c = 1; c <= maxCol; c++) {
        const ref = n2c(c) + r;
        const val = cellData.get(ref) ?? '';
        const s = String(val);
        cells.push(s.includes(',') || s.includes('"') || s.includes('\n')
          ? `"${s.replace(/"/g, '""')}"`
          : s);
      }
      rows.push(cells.join(','));
    }

    const csv = rows.join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sheet.csv';
    a.click();
    URL.revokeObjectURL(url);
    onToast?.('Exported successfully!', 'ok');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const text = ev.target.result;
        const newData = parseCSV(text);
        onImport(newData);
        onToast?.(`Imported ${newData.size} cells from ${file.name}`, 'ok');
      } catch (err) {
        onToast?.(`Import failed: ${err.message}`, 'err');
      }
    };
    reader.onerror = () => onToast?.('Could not read file.', 'err');
    reader.readAsText(file);
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,text/csv"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />

      <button
        className="smp-btn"
        title="Import CSV"
        onClick={() => fileInputRef.current?.click()}
        style={{ gap: 5 }}
      >
        <i className="fas fa-file-import" style={{ fontSize: 12 }}></i>
        <span className="hc">Import</span>
      </button>

      <button
        className="smp-btn"
        title="Export CSV"
        onClick={handleExport}
        style={{ gap: 5 }}
      >
        <i className="fas fa-file-export" style={{ fontSize: 12 }}></i>
        <span className="hc">Export</span>
      </button>
    </>
  );
};

function parseCSV(text) {
  const data = new Map();
  const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  
  while (lines.length && lines[lines.length - 1].trim() === '') lines.pop();

  lines.forEach((line, rowIdx) => {
    const row = rowIdx + 1;
    const cols = splitCSVLine(line);
    cols.forEach((val, colIdx) => {
      const col = colIdx + 1;
      if (val !== '') {
        data.set(n2cLocal(col) + row, val);
      }
    });
  });

  return data;
}

function splitCSVLine(line) {
  const fields = [];
  let cur = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') { 
          cur += '"'; 
          i++; 
        } else {
          inQuotes = false;
        }
      } else {
        cur += ch;
      }
    } else {
      if (ch === '"') { 
        inQuotes = true; 
      } else if (ch === ',') { 
        fields.push(cur); 
        cur = ''; 
      } else { 
        cur += ch; 
      }
    }
  }
  fields.push(cur);
  return fields;
}

function n2cLocal(n) {
  let r = '';
  while (n > 0) { 
    n--; 
    r = String.fromCharCode(65 + (n % 26)) + r; 
    n = Math.floor(n / 26); 
  }
  return r;
}