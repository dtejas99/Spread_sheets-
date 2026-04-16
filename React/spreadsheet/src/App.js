// src/App.js
import React, { useState, useEffect, useCallback, useRef } from 'react';
import './App.css';
import { useFormulaEngine } from './hooks/useFormulaEngine';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { VirtualGrid } from './components/Grid/VirtualGrid';
import { PasteSpecialModal } from './components/Modals/PasteSpecialModal';
import { ChartModal } from './components/Modals/ChartModal';
import { ContextMenu } from './components/ContextMenu/ContextMenu';
import { Toast } from './components/common/Toast';
import { ImportExport } from './components/ImportExport/ImportExport';
import { cid, pref, n2c } from './utils/cellUtils';

import { MAX_ROWS, MAX_COLS, ROW_HEIGHT, COL_WIDTH, HEADER_HEIGHT, HEADER_WIDTH } from './utils/constants';

 // password | otp

function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('smp_t') || 'light');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [ctxMenu, setCtxMenu] = useState(null);
  const [showChart, setShowChart] = useState(false);
  const [showPasteSpecial, setShowPasteSpecial] = useState(false);

  const gridScrollRef = useRef(null);
  const dragSelectionRef = useRef(null);
  const clipboardRef = useRef({ text: '', cells: null });

  const [showLogin, setShowLogin] = useState(false);
  const [isRegister, setIsRegister] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [loginMode, setLoginMode] = useState("password");

  const token = localStorage.getItem("token");
  const isLoggedIn = !!token;
  const [showProfile, setShowProfile] = useState(false);

  const [workbooks, setWorkbooks] = useState([]);

  const [currentWbId, setCurrentWbId] = useState(null);
const [currentSheetId, setCurrentSheetId] = useState(null);
const [cellData, setCellData] = useState(new Map());
const [anchor, setAnchor] = useState(null);
const [sel, setSelection] = useState(null);
const [editing, setEditing] = useState(false);

const [isResizing, setIsResizing] = useState(false);
const [isMouseDown, setIsMouseDown] = useState(false);

  

  

  // ✅ CORRECT PLACE
  // ✅ STYLES (ADD HERE)
const inputStyle = {
  width: "100%",
  padding: "10px",
  marginBottom: "10px",
  borderRadius: "6px",
  border: "1px solid #66c073",
  outline: "none",
  fontSize: "14px"
};

const greenBtn = {
  width: "100%",
  padding: "12px",
  marginTop: "10px",
  borderRadius: "8px",
  border: "none",
  background: "#5fd281",
  color: "#fff",
  fontWeight: "600",
  cursor: "pointer"
};

const modeBtnStyle = (active) => ({
  flex: 1,
  padding: "8px",
  borderRadius: "6px",
  border: "1px solid #b2cd72",
  background: active ? "#4f8cdc" : "#f5f5f5",
  color: active ? "#fff" : "#333",
  cursor: "pointer"
});
  




 // ✅ STATE
const [showSearch, setShowSearch] = useState(false);

const handleRegister = async () => {
  try {
    const userData = {
      name: phone,
      email: email,
      password: password,
    };

    const response = await fetch("http://localhost:8080/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(userData),
    });

    const data = await response.json();

    if (response.ok) {
      alert("Registration successful ✅");
      setIsRegister(false);
    } else {
      alert(data.message || "Registration failed ❌");
    }

  } catch (error) {
    console.error("REGISTER ERROR:", error);
    alert("Server error ❌");
  }
};

    

// ✅ LOGIN
const handleLogin = async () => {
  try {
    if (loginMode === "password") {
      const response = await fetch("http://localhost:8080/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password: password,
        }),
      });

      // ✅ handle non-JSON safely
      let data = {};
      try {
        data = await response.json();
      } catch {
        console.log("No JSON response");
      }

      if (response.ok && data.token) {
        // ✅ STORE TOKEN + EMAIL
        localStorage.setItem("token", data.token);
        localStorage.setItem("email", email);

        console.log("TOKEN SAVED:", data.token);

        alert("Login successful 🔥");

        // ✅ FETCH WORKBOOKS AFTER LOGIN
        fetchWorkbooks();

        // ✅ CLOSE LOGIN MODAL
        setShowLogin(false);

        // ✅ OPTIONAL: clear fields
        setEmail("");
        setPassword("");
      } else {
        console.error("Login failed:", data);
        alert(data.message || "Invalid credentials ❌");
      }
    } else {
      alert("OTP login coming soon 🚀");
    }
  } catch (error) {
    console.error("LOGIN ERROR:", error);
    alert("Server error ❌");
  }
};



const handleSendOtp = async () => {
  try {
    if (!email) {
      alert("Enter email first ❌");
      return;
    }

    // 🔥 TEMP (since backend not ready)
    alert("OTP sent to " + email + " 📩");

    // ✅ Later you can replace with API:
    /*
    await fetch("http://localhost:8080/api/auth/send-otp", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email })
    });
    */

  } catch (err) {
    console.error(err);
    alert("Failed to send OTP ❌");
  }
};

const fetchWorkbooks = () => {
  const token = localStorage.getItem("token");

  console.log("TOKEN:", token);

  if (!token) return;

  fetch("http://localhost:8080/api/spreadsheets", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
    .then(res => res.json())
    .then(data => {
      console.log("API RESPONSE:", data);

      // ✅ HANDLE ALL CASES
      if (Array.isArray(data)) {
        setWorkbooks(data);
      } else if (data.content) {
        setWorkbooks(data.content);
      } else if (data.data) {
        setWorkbooks(data.data);
      } else {
        console.log("UNKNOWN FORMAT ❌", data);
        setWorkbooks([]);
      }
    })
    .catch(err => console.error("FETCH ERROR:", err));
};
// ✅ INPUT STYLE


  const handleUndo = () => {
    console.log("Undo clicked");
  };

  const handleRedo = () => {
    console.log("Redo clicked");  
  };


const loadSheet = (sheetId) => {
  setCurrentSheetId(sheetId);
};

const updateCellData = (row, col, value) => {
  setCellData(prev => ({
    ...prev,
    [`${row}-${col}`]: value
  }));
};

  const { displayValue } = useFormulaEngine(cellData);

  const addToast = useCallback((msg, type = '') => {
    const id = Date.now();
    setToasts((t) => [...t, { id, msg, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
  }, []);

  const scrollToCell = useCallback((r, c) => {
    const el = gridScrollRef.current;
    if (!el) return;
    const cellTop = (r - 1) * ROW_HEIGHT;
    const cellLeft = (c - 1) * COL_WIDTH;

    if (cellTop < el.scrollTop) {
      el.scrollTop = cellTop;
    } else if (cellTop + ROW_HEIGHT > el.scrollTop + el.clientHeight - HEADER_HEIGHT) {
      el.scrollTop = cellTop - el.clientHeight + HEADER_HEIGHT + ROW_HEIGHT;
    }

    if (cellLeft < el.scrollLeft) {
      el.scrollLeft = cellLeft;
    } else if (cellLeft + COL_WIDTH > el.scrollLeft + el.clientWidth - HEADER_WIDTH) {
      el.scrollLeft = cellLeft - el.clientWidth + HEADER_WIDTH + COL_WIDTH;
    }
  }, []);

  const buildClipboardText = useCallback(() => {
    if (!sel) return { text: '', cells: null };
    const rows = [];
    const cells = [];
    const r2 = Math.min(sel.r2, 10000);
    const c2 = Math.min(sel.c2, 1000);

    for (let r = sel.r1; r <= r2; r++) {
      const row = [];
      const cellRow = [];
      for (let c = sel.c1; c <= c2; c++) {
        const value = String(displayValue(cellData.get(cid(r, c))) ?? '');
        row.push(value);
        cellRow.push(value);
      }
      rows.push(row.join('\t'));
      cells.push(cellRow);
    }

    return { text: rows.join('\n'), cells };
  }, [sel, cellData, displayValue]);

  const writeSystemClipboard = useCallback(async (text) => {
    if (!text) return;
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      // Internal clipboard still works if browser clipboard is blocked.
    }
  }, []);

  // FIXED: Enhanced paste function that handles multiple formats
  const applyPasteText = useCallback((text, pasteMode = 'all') => {
    const a = pref(anchor);
    if (!a || !text) return false;

    // Parse clipboard data - supports tab, comma, and space separated
    const lines = text.replace(/\r/g, '').split('\n');
    
    updateCellData((m) => {
      lines.forEach((line, ri) => {
        if (line.trim() === '' && ri > 0) return;
        
        // Detect delimiter (tab is most common from spreadsheets)
        let values;
        if (line.includes('\t')) {
          values = line.split('\t');
        } else if (line.includes(',')) {
          values = line.split(',');
        } else {
          values = [line];
        }
        
        values.forEach((val, ci) => {
          const r = a.row + ri;
          const c = a.col + ci;
          if (r > MAX_ROWS || c > MAX_COLS) return;
          const ref = cid(r, c);
          
          let finalValue = val.trim();
          
          // Remove surrounding quotes if present
          if (finalValue.startsWith('"') && finalValue.endsWith('"')) {
            finalValue = finalValue.slice(1, -1).replace(/""/g, '"');
          }
          
          if (pasteMode === 'values') {
            // For values only, evaluate formulas to their results
            if (finalValue.startsWith('=')) {
              finalValue = String(displayValue(finalValue) ?? '');
            }
          } else if (pasteMode === 'formulas') {
            // For formulas only, only paste if it's a formula
            if (!finalValue.startsWith('=')) return;
          }
          
          // Handle empty values
          if (finalValue === '') {
            m.delete(ref);
          } else {
            m.set(ref, finalValue);
          }
        });
      });
    });

    return true;
  }, [anchor, updateCellData, displayValue]);

  const doCopy = useCallback(async () => {
    const payload = buildClipboardText();
    if (!payload.text) return;
    clipboardRef.current = payload;
    await writeSystemClipboard(payload.text);
    addToast('Copied', 'ok');
  }, [buildClipboardText, writeSystemClipboard, addToast]);

  const doPaste = useCallback(async (pasteMode = 'all', incomingText = null) => {
    let text = incomingText || clipboardRef.current.text;

    if (!text) {
      try {
        text = await navigator.clipboard?.readText();
      } catch (err) {
        console.log('Could not read from clipboard:', err);
        text = '';
      }
    }

    if (!text) {
      addToast('Nothing to paste', 'err');
      return;
    }

    if (!applyPasteText(text, pasteMode)) {
      addToast('Paste failed', 'err');
      return;
    }

    addToast('Pasted', 'ok');
  }, [applyPasteText, addToast]);

  const clearSelection = useCallback(() => {
    if (!sel) return;
    updateCellData((m) => {
      for (let r = sel.r1; r <= sel.r2; r++) {
        for (let c = sel.c1; c <= sel.c2; c++) {
          m.delete(cid(r, c));
        }
      }
    });
    addToast('Cleared', 'ok');
  }, [sel, updateCellData, addToast]);

  const insertRow = useCallback(() => {
    const a = pref(anchor);
    if (!a) return;
    updateCellData((m) => {
      const nd = new Map();
      m.forEach((v, k) => {
        const p = pref(k);
        if (p) nd.set(p.row > a.row ? cid(p.row + 1, p.col) : k, v);
      });
      m.clear();
      nd.forEach((v, k) => m.set(k, v));
    });
    addToast('Row inserted', 'ok');
  }, [anchor, updateCellData, addToast]);

  const insertCol = useCallback(() => {
    const a = pref(anchor);
    if (!a) return;
    updateCellData((m) => {

      const nd = new Map();
      m.forEach((v, k) => {
        const p = pref(k);
        if (p) nd.set(p.col > a.col ? cid(p.row, p.col + 1) : k, v);
      });
      m.clear();
      nd.forEach((v, k) => m.set(k, v));
    });
    addToast('Column inserted', 'ok');
  }, [anchor, updateCellData, addToast]);

  const autoSum = useCallback(() => {
    if (!sel) return;
    const target = cid(sel.r2 + 1, sel.c1);
    const range = `${n2c(sel.c1)}${sel.r1}:${n2c(sel.c2)}${sel.r2}`;
    updateCellData((m) => m.set(target, `=SUM(${range})`));
    addToast(`=SUM(${range}) -> ${target}`, 'ok');
  }, [sel, updateCellData, addToast]);

  // Import CSV handler
  const handleImport = useCallback((newCellData) => {
    updateCellData((m) => {
      m.clear();
      newCellData.forEach((value, key) => {
        m.set(key, value);
      });
    });
    setAnchor(1, 1);
    setEditing(false);
    addToast('Import complete', 'ok');
  }, [updateCellData, setAnchor, setEditing, addToast]);



  const extendSel = (row, col) => {
  if (!anchor || isResizing || !isMouseDown) return; // ✅ FIX

  setSelection({
    r1: Math.min(anchor.row, row),
    c1: Math.min(anchor.col, col),
    r2: Math.max(anchor.row, row),
    c2: Math.max(anchor.col, col),
  });
};

  // FIXED: Keyboard shortcuts with proper paste handling
useKeyboardShortcuts({
  anchor,
  sel,
  editing: editing || showLogin, // ✅ FIX
  setAnchor,
  extendSel,
  setEditing,
  updateCellData,
  doCopy,
  doPaste,
  scrollToCell,
  cellData,
  setSelection,
});

  // FIXED: Direct Ctrl+A and Ctrl+V handlers (fallback)
  useEffect(() => {
    const handleGlobalShortcuts = (e) => {
      const ctrl = e.ctrlKey || e.metaKey;
      
      // Handle Ctrl+A
      if (ctrl && e.key === 'a') {
        if (!editing && !showLogin) {
          const target = e.target;
          const tag = target.tagName;
          const isInput = tag === 'INPUT' || tag === 'TEXTAREA';
          const isFormulaBar = target.id === 'smp-fxi';
          
          if (!isInput || isFormulaBar) {
            e.preventDefault();
            e.stopPropagation();
            
            const allCellsSelection = {
              r1: 1,
              c1: 1,
              r2: MAX_ROWS,
              c2: MAX_COLS,
            };
            
            setSelection(allCellsSelection, cid(1, 1));
            setAnchor(1, 1);
            addToast('All cells selected', 'ok');
          }
        }
      }
      
      // Handle Ctrl+V
      if (ctrl && e.key === 'v') {
        if (!editing) {
          const target = e.target;
          const tag = target.tagName;
          const isInput = tag === 'INPUT' || tag === 'TEXTAREA';
          const isFormulaBar = target.id === 'smp-fxi';
          
          if (!isInput || isFormulaBar) {
            e.preventDefault();
            e.stopPropagation();
            
            // Trigger paste
            setTimeout(async () => {
              try {
                const text = await navigator.clipboard.readText();
                if (text) {
                  applyPasteText(text, 'all');
                  addToast('Pasted', 'ok');
                }
              } catch (err) {
                console.log('Could not paste:', err);
              }
            }, 10);
          }
        }
      }
    };
    
    window.addEventListener('keydown', handleGlobalShortcuts);
    return () => window.removeEventListener('keydown', handleGlobalShortcuts);
  }, [editing, setSelection, setAnchor, addToast, applyPasteText]);

  // Drag selection handlers
  useEffect(() => {
    const onMove = (e) => {
      const drag = dragSelectionRef.current;
      if (!drag) return;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      if (!el) return;

      if (drag.type === 'cells') {
        const cell = el.closest('[data-cell]');
        if (!cell) return;
        const p = pref(cell.dataset.cell);
        if (p) extendSel(p.row, p.col);
        return;
      }

      if (drag.type === 'cols') {
        const colHeader = el.closest('[data-col-header]');
        if (!colHeader) return;
        const currentCol = Number(colHeader.dataset.colHeader);
        setSelection({
          r1: 1,
          c1: Math.min(drag.start, currentCol),
          r2: MAX_ROWS,
          c2: Math.max(drag.start, currentCol),
        }, cid(1, drag.start));
        return;
      }

      if (drag.type === 'rows') {
        const rowHeader = el.closest('[data-row-header]');
        if (!rowHeader) return;
        const currentRow = Number(rowHeader.dataset.rowHeader);
        setSelection({
          r1: Math.min(drag.start, currentRow),
          c1: 1,
          r2: Math.max(drag.start, currentRow),
          c2: MAX_COLS,
        }, cid(drag.start, 1));
      }
    };

    const onUp = () => {
      dragSelectionRef.current = null;
    };

    


    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [extendSel, setSelection]);

  // FIXED: Clipboard event handlers - only handle when appropriate
  useEffect(() => {
    const onCopyEvent = (e) => {
      // Only handle copy if we have a selection and not editing
      if (!sel || editing) return;
      
      // Don't interfere with copy in inputs
      const target = e.target;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      
      const payload = buildClipboardText();
      if (!payload.text) return;
      
      e.preventDefault();
      e.clipboardData?.setData('text/plain', payload.text);
      clipboardRef.current = payload;
      addToast('Copied', 'ok');
    };

    const onPasteEvent = (e) => {
      // Only handle paste if not editing
      if (editing) return;
      
      // Don't interfere with paste in inputs
      const target = e.target;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      
      const text = e.clipboardData?.getData('text/plain');
      if (!text) return;
      
      e.preventDefault();
      
      if (applyPasteText(text, 'all')) {
        clipboardRef.current = { text, cells: null };
        addToast('Pasted', 'ok');
      } else {
        addToast('Paste failed', 'err');
      }
    };

    document.addEventListener('copy', onCopyEvent);
    document.addEventListener('paste', onPasteEvent);
    
    return () => {
      document.removeEventListener('copy', onCopyEvent);
      document.removeEventListener('paste', onPasteEvent);
    };
  }, [sel, editing, buildClipboardText, applyPasteText, addToast]);

  // Cell event handlers
  const onCellMouseDown = useCallback((e, r, c, ref) => {
    if (e.target.dataset?.fillHandle === 'true') return;
    e.currentTarget.closest('.smp-grid-outer')?.focus();

    if (e.shiftKey && anchor) {
      extendSel(r, c);
      e.preventDefault();
      return;
    }

    if (editing && anchor !== ref) setEditing(false);

    if (anchor === ref && !editing) {
      setEditing(true);
      e.preventDefault();
      return;
    }

    setAnchor(r, c);
    dragSelectionRef.current = { type: 'cells', start: ref };
    e.preventDefault();
  }, [anchor, editing, setAnchor, extendSel, setEditing]);

  const onCellDblClick = useCallback((e, r, c) => {
    setAnchor(r, c);
    setEditing(true);
  }, [setAnchor, setEditing]);

  const onColHdrMouseDown = useCallback((e, c) => {
    e.currentTarget.closest('.smp-grid-outer')?.focus();
    const baseCol = e.shiftKey && sel ? sel.c1 : c;
    setSelection({
      r1: 1,
      c1: Math.min(baseCol, c),
      r2: MAX_ROWS,
      c2: Math.max(baseCol, c),
    }, cid(1, baseCol));
    dragSelectionRef.current = { type: 'cols', start: baseCol };
    if (editing) setEditing(false);
    e.preventDefault();
  }, [sel, setSelection, editing, setEditing]);

  const onRowHdrMouseDown = useCallback((e, r) => {
    e.currentTarget.closest('.smp-grid-outer')?.focus();
    const baseRow = e.shiftKey && sel ? sel.r1 : r;
    setSelection({
      r1: Math.min(baseRow, r),
      c1: 1,
      r2: Math.max(baseRow, r),
      c2: MAX_COLS,
    }, cid(baseRow, 1));
    dragSelectionRef.current = { type: 'rows', start: baseRow };
    if (editing) setEditing(false);
    e.preventDefault();
  }, [sel, setSelection, editing, setEditing]);

  const onCellInput = useCallback((e, ref) => {
    const value = e.target.value;
    updateCellData((m) => {
      if (value === '') {
        m.delete(ref);
      } else {
        m.set(ref, value);
      }
    });
  }, [updateCellData]);

  const onCellKeyDown = useCallback((e, r, c) => {
    if (e.key === 'Enter') {
      setEditing(false);
      setAnchor(Math.min(MAX_ROWS, r + 1), c);
      scrollToCell(Math.min(MAX_ROWS, r + 1), c);
      e.preventDefault();
    } else if (e.key === 'Tab') {
      setEditing(false);
      setAnchor(r, Math.min(MAX_COLS, c + 1));
      scrollToCell(r, Math.min(MAX_COLS, c + 1));
      e.preventDefault();
    } else if (e.key === 'Escape') {
      setEditing(false);
    }
  }, [setEditing, setAnchor, scrollToCell]);

  const onCellBlur = useCallback(() => {
    setEditing(false);
  }, [setEditing]);

  const onContextMenu = useCallback((e) => {
    e.preventDefault();
    const cell = e.target.closest('[data-cell]');
    if (cell) {
      const p = pref(cell.dataset.cell);
      if (p && !(sel && p.row >= sel.r1 && p.row <= sel.r2 && p.col >= sel.c1 && p.col <= sel.c2)) {
        setAnchor(p.row, p.col);
      }
    }
    setCtxMenu({
      x: Math.min(e.clientX, window.innerWidth - 210),
      y: Math.min(e.clientY, window.innerHeight - 270),
    });
  }, [sel, setAnchor]);

  useEffect(() => {
    if (!ctxMenu) return;
    const dismiss = () => setCtxMenu(null);
    setTimeout(() => window.addEventListener('click', dismiss, { once: true }), 10);
    return () => window.removeEventListener('click', dismiss);
  }, [ctxMenu]);
  
  const currentWb = workbooks.find((w) => w.id === currentWbId);
  const getRangeStr = () => {
    if (!sel || (sel.r1 === sel.r2 && sel.c1 === sel.c2)) return anchor || 'A1';
    return `${n2c(sel.c1)}${sel.r1}:${n2c(sel.c2)}${sel.r2}`;
  };
  const selInfo = sel && (sel.r2 > sel.r1 || sel.c2 > sel.c1)
    ? `${(sel.r2 - sel.r1 + 1).toLocaleString()}R x ${(sel.c2 - sel.c1 + 1).toLocaleString()}C`
    : '';

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    localStorage.setItem('smp_t', next);
  };

const handleCreateWorkbook = async () => {
  const name = prompt("Workbook name:", "New Workbook");
  if (!name) return;

  const token = localStorage.getItem("token");

  try {
    const res = await fetch("http://localhost:8080/api/spreadsheets", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ name })
    });

    if (res.ok) {
      fetchWorkbooks(); // refresh
      alert("Workbook created ✅");
    }
  } catch (err) {
    console.error(err);
  }
};
const handleDeleteWorkbook = async (wbId, wbName) => {
  if (!window.confirm(`Delete ${wbName}?`)) return;

  const token = localStorage.getItem("token");

  try {
    await fetch(`http://localhost:8080/api/spreadsheets/${wbId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    fetchWorkbooks();
  } catch (err) {
    console.error(err);
  }
};

const handleAddSheet = async () => {
  const name = prompt("Sheet name:", "Sheet1");
  if (!name || !currentWbId) return;

  const token = localStorage.getItem("token");

  try {
    await fetch(`http://localhost:8080/api/spreadsheets/${currentWbId}/sheet`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ name })
    });

    fetchWorkbooks();
  } catch (err) {
    console.error(err);
  }
};



useEffect(() => {
  if (workbooks.length > 0 && !currentWbId) {
    setCurrentWbId(workbooks[0].id);
    setCurrentSheetId(workbooks[0].sheets?.[0]?.id);
  }
}, [workbooks]);

  const switchWb = (id) => {
  setCurrentWbId(id);

  const wb = workbooks.find(w => w.id === id);
  if (wb?.sheets?.length > 0) {
    setCurrentSheetId(wb.sheets[0].id);
  }

};
  


  return (
    <div data-theme={theme} className="smp-app">
      <aside className={`smp-sidebar${sidebarCollapsed ? ' collapsed' : ''}`}>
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
        <button className="smp-col-btn" onClick={() => setSidebarCollapsed(!sidebarCollapsed)}>
          <i className={`fas ${sidebarCollapsed ? 'fa-indent' : 'fa-outdent'}`} style={{ fontSize: 12 }} />
        </button>
        <div className="smp-sb-sec hc">Workbooks</div>
        <div className="smp-sheet-list">
  {Array.isArray(workbooks) && workbooks.length > 0 ? (
    workbooks.map((wb) => (
      <div
        key={wb.id}
        className={`smp-shi ${currentWbId === wb.id ? "active" : ""}`}
        onClick={() => switchWb(wb.id)}
      >
        <i className="fa-regular fa-file-lines"></i>
        <span>{wb.name}</span>
      </div>
    ))
  ) : (
    <p style={{ padding: "10px", color: "#888" }}>
      No workbooks found
    </p>
  )}
</div>
        <div className="smp-sb-foot">
          <button className="smp-new-wb hc" onClick={handleCreateWorkbook}>
            <i className="fas fa-plus" style={{ fontSize: 10 }} />New workbook
          </button>
        </div>
      </aside>

      <div className="smp-main">
        <nav className="smp-nav">
          <span className="smp-wbn">{currentWb?.name || 'Untitled'}</span>
          <span className="smp-wbs">
            <i className="fas fa-circle" style={{ fontSize: 6, marginRight: 3 }} />Local
          </span>
          <div className="smp-nav-r">
            <button className="smp-btn icon" onClick={toggleTheme}>
              <i className={`fas ${theme === 'dark' ? 'fa-sun' : 'fa-moon'}`} style={{ fontSize: 11 }} />
            </button>

            {/* ✅ USER ICON */}
<button
  className="smp-btn"
  onClick={() => {
    console.log("ICON CLICKED"); // 🔥 add this
    if (isLoggedIn) {
      setShowProfile(true);
    } else {
      setShowLogin(true);
    }
  }}
>

  <i className="fas fa-user-circle" style={{ fontSize: 14 }}></i>
</button>
          </div>
        </nav>

        <div className="smp-toolbar">
          <div className="smp-tabs">
            {currentWb?.sheets?.map((s) => (
              <button
                key={s.id}
                className={`smp-tab${currentSheetId === s.id ? ' active' : ''}`}
                onClick={() => loadSheet(s.id)}
              >
                {s.name}
              </button>
            ))}
            <button
              className="smp-tab"
              style={{ color: 'var(--text-faint)' }}
              onClick={handleAddSheet}
            >
              <i className="fas fa-plus" style={{ fontSize: 9 }} />
            </button>
          </div>
          <div className="smp-tsep" />
          <div className="smp-toolbar-buttons">

  <button className="smp-btn" onClick={handleUndo}>
    <i className="fas fa-undo"></i> Undo
  </button>

  <button className="smp-btn" onClick={handleRedo}>
    <i className="fas fa-redo"></i> Redo
  </button>

  <button className="smp-btn" onClick={() => setShowSearch(true)}>
    <i className="fas fa-search"></i> Search
  </button>

  

  <ImportExport 
    cellData={cellData} 
    onImport={handleImport} 
    onToast={addToast} 
  />

  <button className="smp-btn" onClick={() => setShowChart(true)}>
    <i className="fas fa-chart-pie"></i> Charts
  </button>

  {/* ✅ USER ICON */}


</div>
        </div>

        <div className="smp-fxbar">
          <input
            className="smp-cref"
            key={getRangeStr()}
            defaultValue={getRangeStr()}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                const v = e.target.value.toUpperCase().trim();
                const p = pref(v);
                if (p && p.row >= 1 && p.row <= MAX_ROWS && p.col >= 1 && p.col <= MAX_COLS) {
                  setAnchor(p.row, p.col);
                }
                e.target.blur();
              }
              e.stopPropagation();
            }}
          />
          <div className="smp-fxsep" />
          <span className="smp-fxbadge">fx</span>
          <div className="smp-fxwrap">
            <input
              id="smp-fxi"
              className="smp-fxi"
              placeholder="Enter value or formula..."
              value={anchor ? (cellData.get(anchor) || '') : ''}
              onChange={(e) => {
                if (!anchor) return;
                updateCellData((m) => {
                  if (e.target.value === '') m.delete(anchor);
                  else m.set(anchor, e.target.value);
                });
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const a = pref(anchor);
                  if (a) setAnchor(Math.min(MAX_ROWS, a.row + 1), a.col);
                  e.preventDefault();
                }
                e.stopPropagation();
              }}
            />
          </div>
          {selInfo && <span className="smp-selinf">{selInfo}</span>}
        </div>

        <VirtualGrid
          cellData={cellData}
          anchor={anchor}
          sel={sel}
          editing={editing}
          onCellMouseDown={onCellMouseDown}
          onCellDblClick={onCellDblClick}
          onCellInput={onCellInput}
          onCellKeyDown={onCellKeyDown}
          onCellBlur={onCellBlur}
          onColHdrMouseDown={onColHdrMouseDown}
          onRowHdrMouseDown={onRowHdrMouseDown}
          onContextMenu={onContextMenu}
          scrollRef={gridScrollRef}
        />

        {ctxMenu && (
          <ContextMenu
            x={ctxMenu.x}
            y={ctxMenu.y}
            onCopy={doCopy}
            onCut={() => { doCopy(); clearSelection(); }}
            onPaste={() => doPaste('all')}
            onPasteSpecial={() => setShowPasteSpecial(true)}
            onClear={clearSelection}
            onInsertRow={insertRow}
            onInsertCol={insertCol}
            onAutoSum={autoSum}
            onClose={() => setCtxMenu(null)}
          />
        )}

        {showChart && <ChartModal cellData={cellData} onClose={() => setShowChart(false)} />}
        {showPasteSpecial && <PasteSpecialModal onClose={() => setShowPasteSpecial(false)} onPaste={doPaste} />}

        <Toast toasts={toasts} />
      </div>
      {/* ✅ LOGIN / REGISTER MODAL */}
{/* ================= LOGIN MODAL ================= */}

{/* ================= LOGIN / REGISTER MODAL ================= */}
{showLogin && (
  <div
    style={{
      position: "fixed",
      top: 0,
      left: 0,
      width: "100%",
      height: "100%",
      background: "rgba(0,0,0,0.5)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 9999
    }}
  >
    <div
      style={{
        width: 380,
        background: "#fff",
        padding: 25,
        borderRadius: 12,
        boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
        textAlign: "center"
      }}
    >
      <h2 style={{ marginBottom: 15 }}>
        {isRegister ? "Register" : "Login"}
      </h2>

      {!isRegister && (
        <div style={{ display: "flex", gap: 10, marginBottom: 15 }}>
          <button
            style={modeBtnStyle(loginMode === "password")}
            onClick={() => setLoginMode("password")}
          >
            Password
          </button>

          <button
            style={modeBtnStyle(loginMode === "otp")}
            onClick={() => setLoginMode("otp")}
          >
            OTP
          </button>
        </div>
      )}

      <input
        type="text"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        style={inputStyle}
      />

      {isRegister && (
        <>
          <input
            type="text"
            placeholder="Phone Number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            style={inputStyle}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={inputStyle}
          />
        </>
      )}

      {!isRegister && loginMode === "password" && (
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={inputStyle}
        />
      )}

      {!isRegister && loginMode === "otp" && (
        <>
          <button style={greenBtn} onClick={handleSendOtp}>
            Send OTP
          </button>

          <input
            type="text"
            placeholder="Enter OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            style={inputStyle}
          />
        </>
      )}

      <button
        style={greenBtn}
        onClick={isRegister ? handleRegister : handleLogin}
      >
        {isRegister ? "Register" : "Login"}
      </button>

      <p style={{ marginTop: 15 }}>
        {isRegister ? "Already have an account?" : "New user?"}
        <span
          onClick={() => setIsRegister(!isRegister)}
          style={{ color: "#4CAF50", cursor: "pointer", marginLeft: 5 }}
        >
          {isRegister ? "Login" : "Register"}
        </span>
      </p>

      <button
        onClick={() => setShowLogin(false)}
        style={{
          marginTop: 10,
          background: "transparent",
          border: "none",
          cursor: "pointer",
          color: "#888"
        }}
      >
        Close
      </button>
    </div>
  </div>
)}

      {/* ================= PROFILE MODAL ================= */}
      {showProfile && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999
          }}
        >
          <div
            style={{
              width: 320,
              background: "#fff",
              padding: 20,
              borderRadius: 12,
              textAlign: "center",
              boxShadow: "0 10px 30px rgba(0,0,0,0.3)"
            }}
          >
            <h2>User Profile</h2>

            
            <h2>👤</h2><p>you are currently loggedIn with</p> 
            <h2>{localStorage.getItem("email")}</h2>
            

            <button
              style={greenBtn}
              onClick={() => {
                localStorage.removeItem("token");
                localStorage.removeItem("email");
                setShowProfile(false);
                setShowLogin(true);
              }}
            >
              Logout
            </button>

            <button
              onClick={() => setShowProfile(false)}
              style={{
                marginTop: 10,
                background: "transparent",
                border: "none",
                cursor: "pointer",
                color: "#888"
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}

    </div>   

  );
}
  
export default App;