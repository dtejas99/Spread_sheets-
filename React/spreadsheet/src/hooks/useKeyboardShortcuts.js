// src/hooks/useKeyboardShortcuts.js
import { useEffect, useRef } from 'react';
import { MAX_ROWS, MAX_COLS } from '../utils/constants';
import { pref, cid } from '../utils/cellUtils';

export const useKeyboardShortcuts = ({
  anchor,
  sel,
  editing,
  setAnchor,
  extendSel,
  setEditing,
  updateCellData,
  doCopy,
  doPaste,
  scrollToCell,
  cellData,
  setSelection,
}) => {
  const stateRef = useRef({});
  stateRef.current = {
    anchor, sel, editing,
    setAnchor, extendSel, setEditing,
    updateCellData, doCopy, doPaste, scrollToCell, cellData,
    setSelection,
  };

  useEffect(() => {
    const handler = (e) => {
      const {
        anchor, sel, editing,
        setAnchor, extendSel, setEditing,
        updateCellData, doCopy, doPaste, scrollToCell,
        setSelection,
      } = stateRef.current;

      // Don't interfere with typing in inputs
      const tag = e.target.tagName;
      if (tag === 'TEXTAREA') return;
      if (tag === 'INPUT' && e.target.id === 'smp-fxi') return;
      if (e.target.closest?.('.smp-aip')) return;
      
      // Allow typing in cell inputs when editing
      if (editing && tag === 'INPUT' && e.target.dataset.cell) {
        return;
      }

      const ctrl = e.ctrlKey || e.metaKey;

      // Handle Ctrl+A - Select All
      if (ctrl && e.key === 'a' && !editing) {
        e.preventDefault();
        e.stopPropagation();
        
        // Select the entire sheet
        const allCellsSelection = {
          r1: 1,
          c1: 1,
          r2: MAX_ROWS,
          c2: MAX_COLS,
        };
        
        // Set the selection using setSelection if available
        if (setSelection) {
          setSelection(allCellsSelection, cid(1, 1));
        } else if (extendSel) {
          // Fallback to extendSel if setSelection is not available
          extendSel(MAX_ROWS, MAX_COLS);
        }
        
        // Set anchor to A1
        if (setAnchor) {
          setAnchor(1, 1);
        }
        
        return;
      }

      // Ctrl+Shift+Arrow — extend selection to boundary
      if (ctrl && e.shiftKey && !editing) {
        const a = pref(anchor);
        if (!a) return;
        if (e.key === 'ArrowDown')  { e.preventDefault(); extendSel(MAX_ROWS, a.col); scrollToCell(MAX_ROWS, a.col); return; }
        if (e.key === 'ArrowUp')    { e.preventDefault(); extendSel(1, a.col);        scrollToCell(1, a.col);        return; }
        if (e.key === 'ArrowRight') { e.preventDefault(); extendSel(a.row, MAX_COLS); scrollToCell(a.row, MAX_COLS); return; }
        if (e.key === 'ArrowLeft')  { e.preventDefault(); extendSel(a.row, 1);        scrollToCell(a.row, 1);        return; }
      }

      // Ctrl-only shortcuts
      if (ctrl && !editing) {
        if (e.key === 'c') { 
          e.preventDefault();
          doCopy(); 
          return; 
        }
        
        if (e.key === 'v') { 
          e.preventDefault();
          doPaste('all'); 
          return; 
        }
        
        if (e.key === 'x') {
          e.preventDefault();
          doCopy();
          if (sel) updateCellData((m) => {
            for (let r = sel.r1; r <= sel.r2; r++)
              for (let c = sel.c1; c <= sel.c2; c++)
                m.delete(cid(r, c));
          });
          return;
        }
        
        // Ctrl+Arrow — jump to boundary
        if (!editing) {
          const a = pref(anchor);
          if (!a) return;
          if (e.key === 'ArrowDown')  { e.preventDefault(); setAnchor(MAX_ROWS, a.col); scrollToCell(MAX_ROWS, a.col); return; }
          if (e.key === 'ArrowUp')    { e.preventDefault(); setAnchor(1, a.col);        scrollToCell(1, a.col);        return; }
          if (e.key === 'ArrowRight') { e.preventDefault(); setAnchor(a.row, MAX_COLS); scrollToCell(a.row, MAX_COLS); return; }
          if (e.key === 'ArrowLeft')  { e.preventDefault(); setAnchor(a.row, 1);        scrollToCell(a.row, 1);        return; }
        }
        return;
      }

      // Non-ctrl keys — navigation and editing
      if (!editing && anchor) {
        const a = pref(anchor);
        if (!a) return;
        let nr = a.row, nc = a.col;

        // Check if it's a printable character
        const isPrintable = e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey;
        
        if (isPrintable) {
          // Start editing with the typed character
          e.preventDefault();
          updateCellData((m) => m.set(anchor, e.key));
          setEditing(true);
          return;
        }

        switch (e.key) {
          case 'ArrowUp':    nr = Math.max(1, nr - 1);        break;
          case 'ArrowDown':  nr = Math.min(MAX_ROWS, nr + 1); break;
          case 'ArrowLeft':  nc = Math.max(1, nc - 1);        break;
          case 'ArrowRight': nc = Math.min(MAX_COLS, nc + 1); break;
          case 'Tab':        e.preventDefault(); nc = Math.min(MAX_COLS, nc + 1); break;
          case 'Enter':      e.preventDefault(); nr = Math.min(MAX_ROWS, nr + 1); break;
          case 'Delete':
          case 'Backspace':
            if (sel) updateCellData((m) => {
              for (let r = sel.r1; r <= sel.r2; r++)
                for (let c = sel.c1; c <= sel.c2; c++)
                  m.delete(cid(r, c));
            });
            e.preventDefault();
            return;
          case 'F2':
            e.preventDefault();
            setEditing(true);
            return;
          default:
            return;
        }

        if (e.shiftKey && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
          extendSel(nr, nc);
        } else {
          setAnchor(nr, nc);
          scrollToCell(nr, nc);
        }
        e.preventDefault();
      }
    };

    // Use capture phase to catch events before browser default
    window.addEventListener('keydown', handler, true);
    return () => window.removeEventListener('keydown', handler, true);
  }, []);
};