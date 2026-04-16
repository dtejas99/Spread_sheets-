import React, { useState } from 'react';

export const PasteSpecialModal = ({ onClose, onPaste }) => {
  const [mode, setMode] = useState("all");
  return (
    <div className="smp-mov" onClick={(e) => e.target.className === "smp-mov" && onClose()}>
      <div className="smp-modal" style={{ width: 360 }}>
        <div className="smp-mhd">
          <span className="smp-mtitle">Paste Special</span>
          <button className="smp-mclose" onClick={onClose}><i className="fas fa-xmark"></i></button>
        </div>
        <div className="smp-paste-opts">
          {[["all", "All"], ["values", "Values Only"], ["formulas", "Formulas Only"]].map(([k, l]) => (
            <button key={k} className={`smp-popt${mode === k ? " active" : ""}`} onClick={() => setMode(k)}>{l}</button>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="smp-appbtn" style={{ flex: 1 }} onClick={() => { onPaste(mode); onClose(); }}>Paste</button>
          <button className="smp-cpybtn" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
};