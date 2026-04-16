import React from 'react';

export const Sidebar = ({ 
  collapsed, onToggle, 
  spreadsheets, currentWbId, 
  onSwitchWb, onDeleteWb, onCreateWb 
}) => {
  return (
    <aside className={`smp-sidebar${collapsed ? " collapsed" : ""}`}>
      <div className="smp-logo">
        <div className="smp-lmark">
          <svg viewBox="0 0 13 13" width="13" height="13">
            <rect x="1" y="1" width="4.5" height="4.5" rx="1" />
            <rect x="7.5" y="1" width="4.5" height="4.5" rx="1" />
            <rect x="1" y="7.5" width="4.5" height="4.5" rx="1" />
            <rect x="7.5" y="7.5" width="4.5" height="4.5" rx="1" />
          </svg>
        </div>
        <span className="smp-lname hc">SheetMaster</span>
        <span className="smp-lpro hc">Pro</span>
      </div>
      <button className="smp-col-btn" onClick={onToggle}>
        <i className={`fas ${collapsed ? "fa-indent" : "fa-outdent"}`} style={{ fontSize: 12 }}></i>
      </button>
      <div className="smp-sb-sec hc">Workbooks</div>
      <div className="smp-sheet-list">
        {spreadsheets.map((wb) => (
          <div key={wb.id} className={`smp-shi${currentWbId === wb.id ? " active" : ""}`} onClick={() => onSwitchWb(wb.id)}>
            <i className="fa-regular fa-file-lines" style={{ fontSize: 11, flexShrink: 0 }}></i>
            <span className="hc" style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{wb.name}</span>
            <button className="dx hc" onClick={(e) => { e.stopPropagation(); onDeleteWb(wb.id); }}><i className="fas fa-xmark"></i></button>
          </div>
        ))}
      </div>
      <div className="smp-sb-foot">
        <button className="smp-new-wb hc" onClick={onCreateWb}>
          <i className="fas fa-plus" style={{ fontSize: 10 }}></i>New workbook
        </button>
      </div>
    </aside>
  );
};