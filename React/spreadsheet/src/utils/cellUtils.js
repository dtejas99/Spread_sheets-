

import { MAX_COLS } from './constants';


export const n2c = (n) => {
  let r = "";
  while (n > 0) { 
    n--; 
    r = String.fromCharCode(65 + (n % 26)) + r; 
    n = Math.floor(n / 26); 
  }
  return r;
};

export const c2n = (s) => {
  let n = 0; 
  for (let i = 0; i < s.length; i++) 
    n = n * 26 + (s.charCodeAt(i) - 64); 
  return n;
};

export const cid = (r, c) => n2c(c) + r;

export const pref = (id) => {
  const m = String(id).match(/^([A-Z]+)(\d+)$/);
  return m ? { col: c2n(m[1]), row: +m[2] } : null;
};

export const isNum = (v) => v !== "" && !isNaN(parseFloat(v)) && String(v).trim() !== "";
export const fmt = (n) => n === undefined || isNaN(n) ? "—" : 
  Number.isInteger(n) ? n.toLocaleString() : parseFloat(n.toFixed(2)).toLocaleString();
export const esc = (s) => s == null ? "" : String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));