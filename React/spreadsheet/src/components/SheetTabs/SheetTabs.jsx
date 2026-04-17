import React from 'react';
import './SheetTabs.css';

const SheetTabs = ({ sheets, activeSheetId, onSheetSelect, onAddSheet, onDeleteSheet, onRenameSheet }) => {
  return (
    <div className="sheet-tabs-container">
      <div className="sheet-tabs">
        {sheets.map((sheet, index) => (
          <div
            key={sheet.id}
            className={`sheet-tab ${activeSheetId === sheet.id ? 'active' : ''}`}
            onClick={() => onSheetSelect(sheet.id)}
          >
            <span className="sheet-name">{sheet.name}</span>
            {sheets.length > 1 && (
              <button
                className="sheet-delete"
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteSheet(sheet.id);
                }}
              >
                <i className="fas fa-times"></i>
              </button>
            )}
          </div>
        ))}
        <button className="sheet-add" onClick={onAddSheet}>
          <i className="fas fa-plus"></i>
        </button>
      </div>
      <div className="sheet-controls">
        <button className="sheet-nav" title="Previous Sheet">
          <i className="fas fa-chevron-left"></i>
        </button>
        <button className="sheet-nav" title="Next Sheet">
          <i className="fas fa-chevron-right"></i>
        </button>
        <div className="sheet-separator"></div>
        <button className="sheet-nav" title="New Sheet" onClick={onAddSheet}>
          <i className="fas fa-plus"></i>
        </button>
      </div>
    </div>
  );
};

export default SheetTabs;