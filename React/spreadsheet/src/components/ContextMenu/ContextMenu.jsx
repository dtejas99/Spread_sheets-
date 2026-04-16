import React from 'react';

export const ContextMenu = ({ x, y, onCopy, onCut, onPaste, onPasteSpecial, onClear, onInsertRow, onInsertCol, onAutoSum, onClose }) => {
  return (
    <div className="smp-ctxm" style={{ left: x, top: y }}>
      <button className="smp-cxi" onClick={() => { onCopy(); onClose(); }}><i className="fas fa-copy"></i>Copy <span style={{ marginLeft: "auto", fontSize: 10, opacity: .6 }}>Ctrl+C</span></button>
      <button className="smp-cxi" onClick={() => { onCut(); onClose(); }}><i className="fas fa-scissors"></i>Cut <span style={{ marginLeft: "auto", fontSize: 10, opacity: .6 }}>Ctrl+X</span></button>
      <button className="smp-cxi" onClick={() => { onPaste(); onClose(); }}><i className="fas fa-paste"></i>Paste <span style={{ marginLeft: "auto", fontSize: 10, opacity: .6 }}>Ctrl+V</span></button>
      <button className="smp-cxi" onClick={() => { onPasteSpecial(); onClose(); }}><i className="fas fa-paste"></i>Paste Special…</button>
      <div className="smp-cxs" />
      <button className="smp-cxi" onClick={() => { onClear(); onClose(); }}><i className="fas fa-eraser"></i>Clear</button>
      <button className="smp-cxi" onClick={() => { onInsertRow(); onClose(); }}><i className="fas fa-plus"></i>Insert row below</button>
      <button className="smp-cxi" onClick={() => { onInsertCol(); onClose(); }}><i className="fas fa-plus"></i>Insert column right</button>
      <div className="smp-cxs" />
      <button className="smp-cxi" onClick={() => { onAutoSum(); onClose(); }}><i className="fas fa-sigma"></i>Auto-Sum</button>
    </div>
  );
};