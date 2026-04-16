import React, { useRef, useEffect, useState } from 'react';
import { useFormulaEngine } from '../../hooks/useFormulaEngine';
import { cid, pref } from '../../utils/cellUtils';

export const ChartModal = ({ cellData, onClose }) => {
  const canvasRef = useRef(null);
  const [type, setType] = useState("bar");
  const chartRef = useRef(null);
  const { displayValue } = useFormulaEngine(cellData);

  function getNumData() {
    const labels = [], values = [];
    cellData.forEach((raw, ref) => {
      const p = pref(ref);
      if (!p || p.row < 2) return;
      const dv = displayValue(raw);
      const n = parseFloat(dv);
      if (!isNaN(n)) {
        const h = cellData.get(cid(1, p.col));
        labels.push(h ? `${h} R${p.row}` : ref);
        values.push(n);
      }
    });
    return { labels: labels.slice(0, 20), values: values.slice(0, 20) };
  }

  useEffect(() => {
    if (!canvasRef.current) return;
    const { labels, values } = getNumData();
    if (chartRef.current) chartRef.current.destroy();
    const Chart = window.Chart;
    if (!Chart) return;
    
    const PAL = ["#1a1714", "#e8552a", "#b09a86", "#5a4f47", "#d4a87a", "#8c7060", "#f2c89a", "#c47d50"];
    
    chartRef.current = new Chart(canvasRef.current, type === "pie"
      ? { type: "pie", data: { labels, datasets: [{ data: values, backgroundColor: PAL, borderWidth: 2 }] }, options: { responsive: true, maintainAspectRatio: false } }
      : { type, data: { labels, datasets: [{ label: "Values", data: values, backgroundColor: type === "bar" ? PAL[0] : "rgba(232,85,42,.1)", borderColor: PAL[0], borderWidth: 2, tension: .35, fill: type === "line", pointRadius: 3 }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } } }
    );
    return () => chartRef.current?.destroy();
  }, [type, cellData]);

  return (
    <div className="smp-mov" onClick={(e) => e.target.className === "smp-mov" && onClose()}>
      <div className="smp-modal">
        <div className="smp-mhd">
          <span className="smp-mtitle"><i className="fas fa-chart-simple" style={{ marginRight: 8, color: "var(--accent)" }}></i>Chart</span>
          <button className="smp-mclose" onClick={onClose}><i className="fas fa-xmark"></i></button>
        </div>
        <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
          {[["bar", "Bar"], ["line", "Line"], ["pie", "Pie"]].map(([t, l]) => (
            <button key={t} className="smp-cpick" style={type === t ? { borderColor: "var(--accent)", color: "var(--accent)", background: "var(--accent-light)" } : {}} onClick={() => setType(t)}>{l}</button>
          ))}
        </div>
        <div className="smp-cwrap"><canvas ref={canvasRef}></canvas></div>
        <button className="smp-btn" style={{ width: "100%", justifyContent: "center" }} onClick={onClose}>Close</button>
      </div>
    </div>
  );
};