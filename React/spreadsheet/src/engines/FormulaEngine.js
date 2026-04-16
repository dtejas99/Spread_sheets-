import { cid, c2n, n2c, pref } from '../utils/cellUtils';

export class FormulaEngine {
  constructor(cellData) {
    this.cellData = cellData;
    this.evalCache = new Map();
  }

  gcv(ref) {
    const raw = this.cellData.get(ref) || "";
    if (!raw) return "";
    if (String(raw).startsWith("=")) {
      if (this.evalCache.has(ref)) return this.evalCache.get(ref);
      const v = this.evalFml(String(raw));
      this.evalCache.set(ref, v);
      return v;
    }
    return raw;
  }

  parseRange(rm) {
    const out = [];
    for (let r = +rm[2]; r <= +rm[4]; r++)
      for (let c = c2n(rm[1].toUpperCase()); c <= c2n(rm[3].toUpperCase()); c++)
        out.push(this.gcv(n2c(c) + r));
    return out;
  }

  parseArgs(s) {
    const out = [];
    this.splitArgs(s).forEach((p) => {
      p = p.trim();
      const rm = p.match(/^([A-Z]+)(\d+):([A-Z]+)(\d+)$/i);
      if (rm) out.push(...this.parseRange(rm));
      else if (/^[A-Z]+\d+$/i.test(p)) out.push(this.gcv(p.toUpperCase()));
      else out.push(p.replace(/^"|"$/g, ""));
    });
    return out;
  }

  splitArgs(s, max = 999) {
    const pts = []; let d = 0, cur = "";
    for (let i = 0; i < s.length; i++) {
      if (s[i] === "(") d++; else if (s[i] === ")") d--;
      if (s[i] === "," && d === 0 && pts.length < max - 1) { pts.push(cur); cur = ""; } else cur += s[i];
    }
    pts.push(cur); return pts;
  }

  resolveVal(s) {
    if (/^[A-Z]+\d+$/i.test(s)) return this.gcv(s.toUpperCase());
    return s;
  }

  replaceRefs(expr) {
    return expr.replace(/([A-Z]+\d+)/gi, (m) => {
      const v = this.gcv(m.toUpperCase());
      return isNaN(parseFloat(v)) ? "0" : String(parseFloat(v) || 0);
    });
  }

  safeEval(expr) {
    try { return Function('"use strict";return(' + expr + ')')(); } catch { return "#ERR!"; }
  }

  evalIF(args) {
    const pts = this.splitArgs(args, 3);
    if (pts.length < 2) return "#ERR!";
    try {
      const cond = pts[0].trim().replace(/([A-Z]+\d+)/gi, (m) => {
        const v = this.gcv(m.toUpperCase());
        return isNaN(parseFloat(v)) ? `"${v}"` : String(parseFloat(v) || 0);
      });
      const res = Function('"use strict";return Boolean(' + cond + ')')();
      const branch = res ? pts[1].trim() : (pts[2]?.trim() || "FALSE");
      return branch.startsWith("=") ? this.evalFml(branch) : this.resolveVal(branch);
    } catch { return "#ERR!"; }
  }

  evalSUMIF(args) {
    const pts = this.splitArgs(args, 3);
    if (pts.length < 2) return "#ERR!";
    const rm = pts[0].trim().match(/^([A-Z]+)(\d+):([A-Z]+)(\d+)$/i);
    if (!rm) return "#ERR!";
    const criteria = pts[1].trim().replace(/^"|"$/g, "");
    const sumRm = pts[2]?.trim().match(/^([A-Z]+)(\d+):([A-Z]+)(\d+)$/i);
    let total = 0;
    const cells = this.parseRange(rm);
    cells.forEach((v, i) => {
      const matches = criteria.startsWith(">") ? parseFloat(v) > parseFloat(criteria.slice(1)) :
        criteria.startsWith("<") ? parseFloat(v) < parseFloat(criteria.slice(1)) :
        criteria.startsWith(">=") ? parseFloat(v) >= parseFloat(criteria.slice(2)) :
        String(v) === criteria || parseFloat(v) === parseFloat(criteria);
      if (matches) {
        if (sumRm) {
          const sr = +sumRm[2] + Math.floor(i / (c2n(rm[3].toUpperCase()) - c2n(rm[1].toUpperCase()) + 1));
          const sc = c2n(sumRm[1].toUpperCase()) + (i % (c2n(rm[3].toUpperCase()) - c2n(rm[1].toUpperCase()) + 1));
          total += parseFloat(this.gcv(n2c(sc) + sr)) || 0;
        } else total += parseFloat(v) || 0;
      }
    });
    return total;
  }

  evalFml(f) {
    if (!f || !f.startsWith("=")) return f;
    try {
      const e = f.slice(1).trim();
      const fm = e.match(/^(\w+)\s*\((.+)\)$/i);
      if (fm) {
        const fn = fm[1].toUpperCase(), ag = fm[2];
        
        // IF
        if (fn === "IF") return this.evalIF(ag);
        
        // SUMIF
        if (fn === "SUMIF") return this.evalSUMIF(ag);
        
        // IFERROR
        if (fn === "IFERROR") { 
          const pts = this.splitArgs(ag, 2); 
          try { 
            const v = this.evalFml("=" + pts[0].trim()); 
            return String(v).startsWith("#") ? this.resolveVal(pts[1]?.trim() || "") : v; 
          } catch { 
            return this.resolveVal(pts[1]?.trim() || ""); 
          } 
        }
        
        // Range-based numeric functions
        const vals = this.parseArgs(ag);
        const nums = vals.map((v) => parseFloat(v)).filter((v) => !isNaN(v));
        
        switch (fn) {
          case "SUM": return nums.reduce((a, b) => a + b, 0);
          case "AVERAGE": case "AVG": return nums.length ? +(nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(10) : 0;
          case "COUNT": return nums.length;
          case "COUNTA": return vals.filter((v) => v !== "" && v != null).length;
          case "MIN": return nums.length ? Math.min(...nums) : "";
          case "MAX": return nums.length ? Math.max(...nums) : "";
          case "PRODUCT": return nums.length ? nums.reduce((a, b) => a * b, 1) : 0;
          case "MEDIAN": {
            const s = [...nums].sort((a, b) => a - b);
            return s.length % 2 ? s[Math.floor(s.length / 2)] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
          }
          case "STDEV": {
            if (nums.length < 2) return 0;
            const mean = nums.reduce((a, b) => a + b, 0) / nums.length;
            return +Math.sqrt(nums.reduce((a, b) => a + (b - mean) ** 2, 0) / (nums.length - 1)).toFixed(10);
          }
          case "ROUND": { 
            const pts = this.splitArgs(ag, 2); 
            return +parseFloat(this.resolveVal(pts[0].trim())).toFixed(parseInt(pts[1]?.trim()) || 0); 
          }
          default: break;
        }
      }
      // Basic expression
      const evaled = this.replaceRefs(e);
      const r = this.safeEval(evaled);
      return typeof r === "number" ? +r.toFixed(10) : r;
    } catch { return "#ERR!"; }
  }

  clearCache() { this.evalCache.clear(); }
}

export const disp = (raw, engine) => {
  if (raw === undefined || raw === null || raw === "") return "";
  const s = String(raw);
  if (s.startsWith("=")) { 
    const v = engine.evalFml(s); 
    return v === null || v === undefined ? "" : String(v); 
  }
  return s;
};