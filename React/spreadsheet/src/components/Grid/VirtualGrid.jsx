// src/components/Grid/VirtualGrid.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { MAX_ROWS, MAX_COLS, ROW_HEIGHT, COL_WIDTH, HEADER_WIDTH, HEADER_HEIGHT } from '../../utils/constants';
import { n2c, cid, pref, isNum } from '../../utils/cellUtils';
import { useFormulaEngine } from '../../hooks/useFormulaEngine';

export const VirtualGrid = ({
  cellData, cellFormats, anchor, sel, editing,
  mergedCells,   // 🔥 ADD THIS
  onCellMouseDown, onCellDblClick, onCellInput, onCellKeyDown, onCellBlur,
  onColHdrMouseDown, onRowHdrMouseDown, onContextMenu, scrollRef 
}) => {

  const [viewport, setViewport] = useState({ scrollLeft: 0, scrollTop: 0, width: 800, height: 500 });
  const outerRef = useRef(null);
  const { displayValue } = useFormulaEngine(cellData);
  const [localEditingValue, setLocalEditingValue] = useState({});
  const lastClickRef = useRef({ ref: null, time: 0 });
  const clickTimerRef = useRef(null);
  const inputRefs = useRef({});

  // ✅ Column resize state
  const [colWidths, setColWidths] = useState({});
  const resizingColRef = useRef(null);
  const getColWidth = (c) => colWidths[c] || COL_WIDTH;

  useEffect(() => { 
    if (scrollRef) scrollRef.current = outerRef.current; 
  }, [scrollRef]);

  const handleScroll = useCallback(() => {
    if (!outerRef.current) return;
    const { scrollLeft, scrollTop, clientWidth, clientHeight } = outerRef.current;
    setViewport({ scrollLeft, scrollTop, width: clientWidth, height: clientHeight });
  }, []);

  const getLeft = (c) => {
    let left = 0;
    for (let i = 1; i < c; i++) {
      left += (colWidths[i] || COL_WIDTH);
    }
    return left;
  };

  useEffect(() => {
    const el = outerRef.current;
    if (!el) return;
    handleScroll();
    const ro = new ResizeObserver(handleScroll);
    ro.observe(el);
    el.addEventListener('scroll', handleScroll);
    return () => { ro.disconnect(); el.removeEventListener('scroll', handleScroll); };
  }, [handleScroll]);

  const startCol = Math.max(1, Math.floor(viewport.scrollLeft / COL_WIDTH));
  const endCol   = Math.min(MAX_COLS, startCol + Math.ceil(viewport.width  / COL_WIDTH)  + 2);
  const startRow = Math.max(1, Math.floor(viewport.scrollTop  / ROW_HEIGHT));
  const endRow   = Math.min(MAX_ROWS, startRow + Math.ceil(viewport.height / ROW_HEIGHT) + 2);

  const visibleCols = Math.max(0, endCol - startCol + 1);
  const visibleRows = Math.max(0, endRow - startRow + 1);

  const isInSel = (r, c) => sel && r >= sel.r1 && r <= sel.r2 && c >= sel.c1 && c <= sel.c2;
  const totalWidth  = MAX_COLS * COL_WIDTH;
  const totalHeight = MAX_ROWS * ROW_HEIGHT;

  const getCellDisplay = (ref, isEditingMode, rawValue) => {
    if (isEditingMode) {
      return localEditingValue[ref] !== undefined ? localEditingValue[ref] : rawValue;
    }
    const displayed = displayValue(rawValue);
    return displayed === undefined || displayed === null ? "" : String(displayed);
  };

  const handleCellInputChange = (e, ref) => {
    const newValue = e.target.value;
    setLocalEditingValue(prev => ({ ...prev, [ref]: newValue }));
    onCellInput(e, ref);
  };

  const getMergedCell = (r, c) => {
    return mergedCells?.find(m =>
      r >= m.r1 && r <= m.r2 &&
      c >= m.c1 && c <= m.c2
    );
  };

  useEffect(() => {
    if (editing && anchor) {
      const input = inputRefs.current[anchor];
      if (input) {
        input.focus();
        input.select();
      }
    }
  }, [editing, anchor]);

  const handleMouseDown = (e, r, c, ref) => {
    if (e.target.dataset?.fillHandle === 'true') return;
    
    const now = Date.now();
    const last = lastClickRef.current;

    if (last.ref === ref && now - last.time < 300) {
      if (clickTimerRef.current) {
        clearTimeout(clickTimerRef.current);
      }
      lastClickRef.current = { ref: null, time: 0 };
      onCellDblClick(e, r, c, ref);
      return;
    }

    lastClickRef.current = { ref, time: now };
    
    if (editing && anchor === ref) return;
    
    onCellMouseDown(e, r, c, ref);
  };

  // ✅ Resize handlers
  const startResize = (e, col) => {
    e.stopPropagation();
    resizingColRef.current = {
      col,
      startX: e.clientX,
      startWidth: getColWidth(col)
    };
  };


  useEffect(() => {
    const handleMove = (e) => {
      if (!resizingColRef.current) return;

      const { col, startX, startWidth } = resizingColRef.current;
      const newWidth = Math.max(50, startWidth + (e.clientX - startX));

      setColWidths(prev => ({
        ...prev,
        [col]: newWidth
      }));
    };

    const handleUp = () => {
      resizingColRef.current = null;
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
  }, []);

  return (
    <div
      className="smp-grid-outer"
      ref={outerRef}
      onScroll={handleScroll}
      tabIndex={0}
      style={{ overflow: 'auto', position: 'relative', outline: 'none', height: '100%' }}
    >
      <div style={{ position: 'relative', minWidth: totalWidth + HEADER_WIDTH }}>

        {/* Column header row */}
        <div
          className="smp-header-row"
          style={{
            position: 'sticky', top: 0, zIndex: 20,
            backgroundColor: 'var(--header-bg)', display: 'flex',
            borderBottom: '1px solid var(--border)'
          }}
        >
          <div
            className="smp-corner-cell"
            style={{
              width: HEADER_WIDTH, height: HEADER_HEIGHT, flexShrink: 0,
              borderRight: '1px solid var(--border)',
              borderBottom: '1px solid var(--border)',
              backgroundColor: 'var(--header-bg)'
            }}
          />
          <div style={{ position: 'relative', height: HEADER_HEIGHT, flex: 1 }}>
            {Array.from({ length: visibleCols }, (_, i) => {
              const c = startCol + i;
              if (c < 1 || c > MAX_COLS) return null;
              const isSelected = sel && c >= sel.c1 && c <= sel.c2;
              return (
                <div
                  key={`col-${c}`}
                  className={`smp-col-hdr${isSelected ? " sel" : ""}`}
                  data-col-header={c}
                  style={{
                    position: 'absolute', left: getLeft(c),
                    width: getColWidth(c),
                    height: HEADER_HEIGHT,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    borderRight: '1px solid var(--border)',
                    fontSize: 11, fontWeight: 600, color: 'var(--text-faint)',
                    cursor: 'pointer', userSelect: 'none',
                    backgroundColor: 'var(--header-bg)'
                  }}
                  onClick={(e) => onColHdrMouseDown && onColHdrMouseDown(e, c)}
                >
                  {n2c(c)}

                  {/* resize handle */}
                  <div
                    onMouseDown={(e) => startResize(e, c)}
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: 0,
                      width: 5,
                      height: '100%',
                      cursor: 'col-resize',
                      zIndex: 10
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Rows + cells */}
        <div style={{ display: 'flex', minHeight: totalHeight }}>

          {/* Row headers */}
          <div
            className="smp-row-headers"
            style={{
              position: 'sticky', left: 0, zIndex: 9,
              backgroundColor: 'var(--header-bg)',
              borderRight: '1px solid var(--border)',
              width: HEADER_WIDTH,
              position: 'relative'
            }}
          >
            {Array.from({ length: visibleRows }, (_, i) => {
              const r = startRow + i;
              if (r < 1 || r > MAX_ROWS) return null;
              const isSelected = sel && r >= sel.r1 && r <= sel.r2;
              return (
                <div
                  key={`row-${r}`}
                  className={`smp-row-hdr${isSelected ? " sel" : ""}`}
                  data-row-header={r}
                  style={{
                    width: HEADER_WIDTH, height: ROW_HEIGHT,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    borderBottom: '1px solid var(--border)',
                    fontSize: 10, fontWeight: 500, color: 'var(--text-faint)',
                    cursor: 'pointer', userSelect: 'none',
                    backgroundColor: 'var(--header-bg)',
                    position: 'absolute', top: (r - 1) * ROW_HEIGHT, left: 0
                  }}
                  onClick={(e) => onRowHdrMouseDown && onRowHdrMouseDown(e, r)}
                >
                  {r.toLocaleString()}
                </div>
              );
            })}
          </div>

          {/* Cells */}
          <div
            className="smp-cells-container"
            style={{ position: 'relative', flex: 1, minWidth: totalWidth, height: totalHeight }}
            onContextMenu={onContextMenu}
          >
            {Array.from({ length: visibleRows }, (_, ri) => {
              const r = startRow + ri;
              if (r < 1 || r > MAX_ROWS) return null;
              return Array.from({ length: visibleCols }, (_, ci) => {
                const c = startCol + ci;
                if (c < 1 || c > MAX_COLS) return null;
                const ref       = cid(r, c);
                const merged = getMergedCell(r, c); 
                const raw       = cellData.get(ref) || "";
                if (merged && merged.anchor !== ref) return null;
                const isAnchor  = anchor === ref;
                const inSel     = isInSel(r, c);
                const isEditing = isAnchor && editing;
                const displayVal = getCellDisplay(ref, isEditing, raw);
                const numClass   = !isEditing && isNum(displayVal) ? " num" : "";
                const format = cellFormats?.get(ref) || {};

                return (
                  <div
                    key={`cell-${ref}`}
                    className={`smp-cell${inSel && !isAnchor ? " insel" : ""}${isAnchor ? " anchor" : ""}`}
                    data-cell={ref}
                    style={{
                      position: 'absolute',
                      left: getLeft(c),
                      top: (r - 1) * ROW_HEIGHT,
                      width: merged
                        ? Array.from({ length: merged.c2 - merged.c1 + 1 })
                          .map((_, i) => getColWidth(merged.c1 + i))
                          .reduce((a, b) => a + b, 0)
                        : getColWidth(c),

                      height: merged
                        ? (merged.r2 - merged.r1 + 1) * ROW_HEIGHT
                        : ROW_HEIGHT,

                      borderRight: '1px solid var(--border)',
                      borderBottom: '1px solid var(--border)',
                      border: isAnchor ? '2px solid #0078ff' : '1px solid var(--border)',
                      zIndex: isAnchor ? 5 : 1,

                      backgroundColor: format.fillColor || 'var(--surface)',
                      fontWeight: format.bold ? 'bold' : 'normal',
                      fontStyle: format.italic ? 'italic' : 'normal',
                      textDecoration:
                        (format.underline ? 'underline ' : '') +
                        (format.strikethrough ? 'line-through' : '') || 'none',
                      color: format.fontColor || 'var(--text)',
                      justifyContent:
                        format.textAlign === 'center' ? 'center' :
                          format.textAlign === 'right' ? 'flex-end' :
                            'flex-start',

                      boxShadow: inSel
                        ? 'inset 0 0 0 2px rgba(0,120,255,0.6)'
                        : 'none',

                      display: 'flex',
                      alignItems: 'center',
                      overflow: 'hidden',
                      cursor: 'cell'
                    }}
                    onMouseDown={(e) => handleMouseDown(e, r, c, ref)}
                  >
                    <input
                      ref={el => {
                        if (el && isEditing) {
                          inputRefs.current[ref] = el;
                        } else if (!isEditing) {
                          delete inputRefs.current[ref];
                        }
                      }}
                      className={`smp-cell-inp${numClass}${isEditing ? " editing" : ""}`}
                      data-cell={ref}
                      type="text"
                      value={
                        isEditing
                          ? (localEditingValue[ref] !== undefined ? localEditingValue[ref] : raw)
                          : displayVal
                      }
                      readOnly={!isEditing}
                      tabIndex={isAnchor ? 0 : -1}
                      onChange={(e) => { 
                        if (isEditing) {
                          handleCellInputChange(e, ref);
                        }
                      }}
                      onKeyDown={(e) => {
                        if (isEditing) {
                          onCellKeyDown(e, r, c, ref);
                        }
                      }}
                      onBlur={(e) => {
                        if (isEditing) {
                          setLocalEditingValue(prev => {
                            const s = { ...prev };
                            delete s[ref];
                            return s;
                          });
                          onCellBlur(e, ref);
                        }
                      }}
                      style={{
                        width: '100%',
                        height: '100%',
                        border: 'none',
                        padding: '0 6px',

                        // background already fixed ✅
                        background: format.fillColor || 'transparent',
                        textAlign: format.textAlign || 'left',

                        outline: 'none',
                        fontFamily: "'DM Sans', sans-serif",
                        fontSize: '12.5px',
                        color: 'var(--text)',

                        // 🔥 ADD THIS LINE
                        fontWeight: format.bold ? 'bold' : 'normal',
                        fontStyle: format.italic ? 'italic' : 'normal',
                        textDecoration:
                          (format.underline ? 'underline ' : '') +
                          (format.strikethrough ? 'line-through' : '') || 'none',
                        color: format.fontColor || 'var(--text)',
                        pointerEvents: isEditing ? 'auto' : 'none',
                        textAlign:
                          format.textAlign
                            ? format.textAlign
                            : (numClass ? 'right' : 'left'),
                        cursor: isEditing ? 'text' : 'cell'
                      }}
                    />
                    {isAnchor && !editing && (
                      <div
                        className="smp-fill-handle"
                        data-fill-handle="true"
                        style={{
                          position: 'absolute', bottom: -2, right: -2,
                          width: 7, height: 7,
                          backgroundColor: 'var(--cell-anchor)',
                          cursor: 'crosshair', zIndex: 5,
                          borderRadius: '0 0 2px 0'
                        }}
                      />
                    )}
                  </div>
                );
              });
            })}

            {sel && (
              <div
                style={{
                  position: "absolute",
                  left: getLeft(sel.c1),
                  top: (sel.r1 - 1) * ROW_HEIGHT,
                  width:
                    Array.from({ length: sel.c2 - sel.c1 + 1 })
                      .map((_, i) => getColWidth(sel.c1 + i))
                      .reduce((a, b) => a + b, 0),
                  height: (sel.r2 - sel.r1 + 1) * ROW_HEIGHT,
                  border: "2px solid #0078ff",
                  pointerEvents: "none",
                  zIndex: 4,
                  boxSizing: "border-box",
                }}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};