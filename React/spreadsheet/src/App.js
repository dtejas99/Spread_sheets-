// src/App.js
import React, { useState, useEffect, useCallback, useRef } from 'react';
import './App.css';
import Toolbar from './components/Toolbar/Toolbar';
import SheetTabs from './components/SheetTabs/SheetTabs';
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

// ==================== AI PANEL COMPONENT ====================
const AIPanel = ({ isOpen, onClose, cellData, anchor, sel, displayValue }) => {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    if (isOpen && textareaRef.current) {
      setTimeout(() => textareaRef.current?.focus(), 300);
    }
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const buildContext = useCallback(() => {
    const entries = [];
    cellData.forEach((val, key) => {
      if (val && String(val).trim()) {
        const displayed = String(val).startsWith('=') 
          ? `${val} → ${displayValue(val)}` 
          : val;
        entries.push(`${key}: ${displayed}`);
      }
    });

    let selectionContext = '';
    if (sel) {
      const selCells = [];
      for (let r = sel.r1; r <= Math.min(sel.r2, sel.r1 + 20); r++) {
        for (let c = sel.c1; c <= Math.min(sel.c2, sel.c1 + 10); c++) {
          const ref = cid(r, c);
          const val = cellData.get(ref);
          if (val) selCells.push(`${ref}: ${val}`);
        }
      }
      if (selCells.length > 0) {
        selectionContext = `\n\nCurrently selected range (${n2c(sel.c1)}${sel.r1}:${n2c(sel.c2)}${sel.r2}):\n${selCells.join('\n')}`;
      }
    }

    const dataPreview = entries.slice(0, 100).join('\n');
    return `You are an AI assistant embedded in a spreadsheet app. Here is the current spreadsheet data:\n\n${dataPreview}${selectionContext}\n\nCurrent active cell: ${anchor}`;
  }, [cellData, sel, anchor, displayValue]);

  const handleAnalyze = async () => {
    if (!query.trim() || isLoading) return;

    const userMessage = { role: 'user', content: query.trim() };
    setMessages(prev => [...prev, userMessage]);
    setQuery('');
    setIsLoading(true);

    const context = buildContext();
    const conversationHistory = [
      { role: 'user', content: context + '\n\n---\n\nUser question: ' + userMessage.content }
    ];

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system: 'You are a helpful spreadsheet AI assistant. Be concise, accurate, and practical.',
          messages: conversationHistory,
        }),
      });

      const data = await response.json();
      const fullResponse = data.content
        ?.map(item => item.type === 'text' ? item.text : '')
        .filter(Boolean)
        .join('\n') || 'Sorry, I could not process your request.';

      setMessages(prev => [...prev, { role: 'assistant', content: fullResponse }]);
    } catch (err) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'Connection error. Please check your network and try again.' 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleAnalyze();
    }
    e.stopPropagation();
  };

  return (
    <>
      {isOpen && (
        <div 
          className="smp-ai-backdrop"
          onClick={onClose}
          style={{
            position: 'fixed', inset: 0,
            background: 'rgba(0,0,0,0.08)',
            zIndex: 199,
          }}
        />
      )}

      <div
        className={`smp-ai-panel${isOpen ? ' open' : ''}`}
        style={{
          position: 'fixed',
          top: 0, right: 0, bottom: 0,
          width: '350px',
          background: 'var(--surface)',
          borderLeft: '1px solid var(--border)',
          zIndex: 200,
          display: 'flex',
          flexDirection: 'column',
          transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.28s cubic-bezier(0.4, 0, 0.2, 1)',
          boxShadow: isOpen ? '-8px 0 32px rgba(0,0,0,0.08)' : 'none',
        }}
      >
        <div style={{
          height: '52px',
          padding: '0 16px',
          borderBottom: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', gap: '10px',
          flexShrink: 0,
        }}>
          <div style={{
            width: 28, height: 28,
            background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
            borderRadius: 7,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none">
              <path d="M8 2L9.5 6.5L14 8L9.5 9.5L8 14L6.5 9.5L2 8L6.5 6.5L8 2Z" fill="white" />
            </svg>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>AI Assistant</div>
            <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
              {cellData.size > 0 ? `${cellData.size} cells loaded` : 'No data'}
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              width: 28, height: 28,
              background: 'none', border: 'none',
              cursor: 'pointer',
              color: 'var(--text-muted)',
              borderRadius: 6,
            }}
          >
            <i className="fas fa-times" style={{ fontSize: 11 }} />
          </button>
        </div>

        <div style={{
          flex: 1, overflowY: 'auto', padding: '12px 14px',
          display: 'flex', flexDirection: 'column', gap: '10px',
        }}>
          {messages.length === 0 && (
            <div style={{ textAlign: 'center', paddingTop: '24px' }}>
              <div style={{
                width: 52, height: 52,
                background: 'linear-gradient(135deg, #ede9fe 0%, #e0e7ff 100%)',
                borderRadius: 14,
                margin: '0 auto 14px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none">
                  <path d="M12 3L14 9L20 11L14 13L12 19L10 13L4 11L10 9L12 3Z" fill="#7c3aed" />
                </svg>
              </div>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 5 }}>
                Ask about your data
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: 16 }}>
                I can analyze trends, suggest formulas,<br />spot anomalies, and more.
              </div>
            </div>
          )}

          {messages.map((msg, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
              }}
            >
              <div style={{
                maxWidth: '88%',
                padding: '9px 12px',
                borderRadius: msg.role === 'user' ? '12px 12px 4px 12px' : '12px 12px 12px 4px',
                background: msg.role === 'user'
                  ? 'linear-gradient(135deg, #6366f1, #8b5cf6)'
                  : 'var(--surface2)',
                color: msg.role === 'user' ? '#fff' : 'var(--text)',
                fontSize: 12.5,
                lineHeight: 1.55,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
              }}>
                {msg.content}
              </div>
            </div>
          ))}

          {isLoading && (
            <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
              <div style={{
                padding: '10px 14px',
                borderRadius: '12px 12px 12px 4px',
                background: 'var(--surface2)',
                display: 'flex', gap: 5, alignItems: 'center',
              }}>
                {[0, 1, 2].map(i => (
                  <div key={i} style={{
                    width: 6, height: 6, borderRadius: '50%',
                    background: '#6366f1',
                    animation: `smp-pulse 1.2s ease-in-out ${i * 0.2}s infinite`,
                  }} />
                ))}
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <div style={{
          padding: '10px 14px 14px',
          borderTop: '1px solid var(--border)',
          flexShrink: 0,
        }}>
          <div style={{
            border: '1.5px solid var(--border)',
            borderRadius: 10,
            background: 'var(--surface2)',
            overflow: 'hidden',
          }}>
            <textarea
              ref={textareaRef}
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything about your data..."
              rows={3}
              style={{
                width: '100%', padding: '10px 12px 6px',
                background: 'transparent', border: 'none', outline: 'none',
                fontFamily: "'DM Sans', sans-serif", fontSize: 12.5,
                color: 'var(--text)', resize: 'none', lineHeight: 1.5,
              }}
            />
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '5px 10px 8px',
            }}>
              <span style={{ fontSize: 10, color: 'var(--text-faint)' }}>
                Ctrl+Enter to send
              </span>
              <button
                onClick={handleAnalyze}
                disabled={!query.trim() || isLoading}
                style={{
                  padding: '6px 14px',
                  background: !query.trim() || isLoading ? 'var(--border)' : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  border: 'none', borderRadius: 6,
                  color: !query.trim() || isLoading ? 'var(--text-faint)' : '#fff',
                  fontSize: 12, fontWeight: 600,
                  cursor: !query.trim() || isLoading ? 'not-allowed' : 'pointer',
                }}
              >
                {isLoading ? (
                  <><i className="fas fa-spinner fa-spin" style={{ fontSize: 10 }} /> Analyzing</>
                ) : (
                  <><i className="fas fa-paper-plane" style={{ fontSize: 10 }} /> Analyze</>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// ==================== MAIN APP ====================
function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('smp_t') || 'light');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [ctxMenu, setCtxMenu] = useState(null);
  const [showChart, setShowChart] = useState(false);
  const [showPasteSpecial, setShowPasteSpecial] = useState(false);
  const [showAI, setShowAI] = useState(false);

  const gridScrollRef = useRef(null);
  const dragSelectionRef = useRef(null);
  const clipboardRef = useRef({ text: '', cells: null });

  // Auth state
  const [showLogin, setShowLogin] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [loginMode, setLoginMode] = useState('password');
  const [showProfile, setShowProfile] = useState(false);

  const token = localStorage.getItem('token');
  const isLoggedIn = !!token;

  // Workbook/Sheet state
  const [workbooks, setWorkbooks] = useState([]);
  const [currentWbId, setCurrentWbId] = useState(null);
  const [currentSheetId, setCurrentSheetId] = useState(null);
  const [cellData, setCellData] = useState(new Map());
  const [anchor, setAnchor] = useState('A1');
  const [sel, setSelection] = useState(null);
  const [editing, setEditing] = useState(false);
  
  // Cell formatting state
  const [cellFormats, setCellFormats] = useState(new Map());

  const { displayValue } = useFormulaEngine(cellData);

  // Initialize with sample data
  useEffect(() => {
    if (cellData.size === 0) {
      const sampleData = new Map();
      sampleData.set('A1', 'Sample Spreadsheet');
      sampleData.set('A2', 'Product');
      sampleData.set('B2', 'Sales');
      sampleData.set('C2', 'Profit');
      sampleData.set('A3', 'Product A');
      sampleData.set('B3', '1000');
      sampleData.set('C3', '200');
      sampleData.set('A4', 'Product B');
      sampleData.set('B4', '1500');
      sampleData.set('C4', '300');
      sampleData.set('A5', 'Product C');
      sampleData.set('B5', '2000');
      sampleData.set('C5', '400');
      sampleData.set('B6', '=SUM(B3:B5)');
      sampleData.set('C6', '=SUM(C3:C5)');
      setCellData(sampleData);
    }
  }, []);

  // ==================== AUTH FUNCTIONS ====================
  const handleRegister = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: phone, email, password }),
      });
      const data = await response.json();
      if (response.ok) { alert('Registration successful ✅'); setIsRegister(false); }
      else alert(data.message || 'Registration failed ❌');
    } catch { alert('Server error ❌'); }
  };

  const handleLogin = async () => {
    try {
      if (loginMode === 'password') {
        const response = await fetch('http://localhost:8080/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
        });
        let data = {};
        try { data = await response.json(); } catch {}
        if (response.ok && data.token) {
          localStorage.setItem('token', data.token);
          localStorage.setItem('email', email);
          alert('Login successful 🔥');
          fetchWorkbooks();
          setShowLogin(false);
          setEmail(''); setPassword('');
        } else alert(data.message || 'Invalid credentials ❌');
      } else alert('OTP login coming soon 🚀');
    } catch { alert('Server error ❌'); }
  };

  const handleSendOtp = async () => {
    if (!email) { alert('Enter email first ❌'); return; }
    alert('OTP sent to ' + email + ' 📩');
  };

  // ==================== WORKBOOK FUNCTIONS ====================
  const fetchWorkbooks = () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    fetch('http://localhost:8080/api/spreadsheets', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(d => setWorkbooks(Array.isArray(d) ? d : d.content || d.data || []))
      .catch(err => console.error(err));
  };

  const handleCreateWorkbook = async () => {
    const name = prompt('Workbook name:', 'New Workbook');
    if (!name) return;
    const t = localStorage.getItem('token');
    try {
      const res = await fetch('http://localhost:8080/api/spreadsheets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` },
        body: JSON.stringify({ name }),
      });
      if (res.ok) { fetchWorkbooks(); alert('Workbook created ✅'); }
    } catch (err) { console.error(err); }
  };

  const handleDeleteWorkbook = async (wbId, wbName) => {
    if (!window.confirm(`Delete ${wbName}?`)) return;
    const t = localStorage.getItem('token');
    try {
      await fetch(`http://localhost:8080/api/spreadsheets/${wbId}`, {
        method: 'DELETE', headers: { Authorization: `Bearer ${t}` },
      });
      fetchWorkbooks();
    } catch (err) { console.error(err); }
  };

  const handleAddSheet = async () => {
    const name = prompt('Sheet name:', `Sheet${(currentWb?.sheets?.length || 0) + 1}`);
    if (!name || !currentWbId) return;
    const t = localStorage.getItem('token');
    try {
      await fetch(`http://localhost:8080/api/spreadsheets/${currentWbId}/sheet`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` },
        body: JSON.stringify({ name }),
      });
      fetchWorkbooks();
    } catch (err) { console.error(err); }
  };

  const handleDeleteSheet = async (sheetId) => {
    if (!window.confirm('Delete this sheet?')) return;
    const t = localStorage.getItem('token');
    try {
      await fetch(`http://localhost:8080/api/spreadsheets/${currentWbId}/sheet/${sheetId}`, {
        method: 'DELETE', headers: { Authorization: `Bearer ${t}` },
      });
      fetchWorkbooks();
    } catch (err) { console.error(err); }
  };

  const switchWb = (id) => {
    setCurrentWbId(id);
    const wb = workbooks.find(w => w.id === id);
    if (wb?.sheets?.length > 0) setCurrentSheetId(wb.sheets[0].id);
  };

  useEffect(() => {
    if (workbooks.length > 0 && !currentWbId) {
      setCurrentWbId(workbooks[0].id);
      setCurrentSheetId(workbooks[0].sheets?.[0]?.id);
    }
  }, [workbooks]);

  useEffect(() => { if (token) fetchWorkbooks(); }, [token]);

  // ==================== UTILITY FUNCTIONS ====================
  const addToast = useCallback((msg, type = '') => {
    // Only show toasts for errors, not for success messages
    if (type === 'err') {
      const id = Date.now();
      setToasts(t => [...t, { id, msg, type }]);
      setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 2600);
    }
  }, []);

  const scrollToCell = useCallback((r, c) => {
    const el = gridScrollRef.current;
    if (!el) return;
    const cellTop = (r - 1) * ROW_HEIGHT;
    const cellLeft = (c - 1) * COL_WIDTH;
    if (cellTop < el.scrollTop) el.scrollTop = cellTop;
    else if (cellTop + ROW_HEIGHT > el.scrollTop + el.clientHeight - HEADER_HEIGHT)
      el.scrollTop = cellTop - el.clientHeight + HEADER_HEIGHT + ROW_HEIGHT;
    if (cellLeft < el.scrollLeft) el.scrollLeft = cellLeft;
    else if (cellLeft + COL_WIDTH > el.scrollLeft + el.clientWidth - HEADER_WIDTH)
      el.scrollLeft = cellLeft - el.clientWidth + HEADER_WIDTH + COL_WIDTH;
  }, []);

  const updateCellData = useCallback((updater) => {
    setCellData(prev => {
      const newMap = new Map(prev);
      updater(newMap);
      return newMap;
    });
  }, []);

  const extendSel = useCallback((row, col) => {
    if (!anchor) return;
    const a = pref(anchor);
    if (!a) return;
    setSelection({
      r1: Math.min(a.row, row), c1: Math.min(a.col, col),
      r2: Math.max(a.row, row), c2: Math.max(a.col, col),
    });
  }, [anchor]);

  // ==================== FORMATTING FUNCTIONS ====================
  const applyFormatToSelection = useCallback((formatType, value) => {
    if (!sel) return;
    
    setCellFormats(prev => {
      const newFormats = new Map(prev);
      for (let r = sel.r1; r <= sel.r2; r++) {
        for (let c = sel.c1; c <= sel.c2; c++) {
          const ref = cid(r, c);
          const currentFormat = newFormats.get(ref) || {};
          currentFormat[formatType] = value;
          newFormats.set(ref, currentFormat);
        }
      }
      return newFormats;
    });
  }, [sel]);

  const handleFormat = useCallback((type, value) => {
    applyFormatToSelection(type, value);
  }, [applyFormatToSelection]);

  // ==================== CLIPBOARD FUNCTIONS ====================
  const buildClipboardText = useCallback(() => {
    if (!sel) return { text: '', cells: null };
    const rows = [];
    const cells = [];
    for (let r = sel.r1; r <= Math.min(sel.r2, 10000); r++) {
      const row = [], cellRow = [];
      for (let c = sel.c1; c <= Math.min(sel.c2, 1000); c++) {
        const value = String(displayValue(cellData.get(cid(r, c))) ?? '');
        row.push(value); cellRow.push(value);
      }
      rows.push(row.join('\t')); cells.push(cellRow);
    }
    return { text: rows.join('\n'), cells };
  }, [sel, cellData, displayValue]);

  const writeSystemClipboard = useCallback(async (text) => {
    if (!text) return;
    try { 
      await navigator.clipboard?.writeText(text);
    } catch (err) { 
      console.error('Clipboard write failed:', err);
    }
  }, []);

  const readSystemClipboard = useCallback(async () => {
    try {
      const text = await navigator.clipboard?.readText();
      return text;
    } catch (err) {
      console.error('Clipboard read failed:', err);
      return '';
    }
  }, []);

  const applyPasteText = useCallback((text, pasteMode = 'all') => {
    const a = pref(anchor);
    if (!a || !text) return false;

    const lines = text.replace(/\r/g, '').split('\n');
    
    updateCellData(m => {
      lines.forEach((line, ri) => {
        if (line.trim() === '' && ri > 0) return;
        const values = line.includes('\t') ? line.split('\t') : 
                      line.includes(',') ? line.split(',') : [line];
        
        values.forEach((val, ci) => {
          const r = a.row + ri, c = a.col + ci;
          if (r > MAX_ROWS || c > MAX_COLS) return;
          const ref = cid(r, c);
          let finalValue = val.trim();
          
          if (finalValue.startsWith('"') && finalValue.endsWith('"'))
            finalValue = finalValue.slice(1, -1).replace(/""/g, '"');
          
          if (pasteMode === 'values' && finalValue.startsWith('='))
            finalValue = String(displayValue(finalValue) ?? '');
          else if (pasteMode === 'formulas' && !finalValue.startsWith('=')) 
            return;
          
          if (finalValue === '') m.delete(ref); 
          else m.set(ref, finalValue);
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
  }, [buildClipboardText, writeSystemClipboard]);

  const doPaste = useCallback(async (pasteMode = 'all', incomingText = null) => {
    let text = incomingText || clipboardRef.current.text;
    
    if (!text) {
      text = await readSystemClipboard();
    }
    
    if (!text) return;
    
    applyPasteText(text, pasteMode);
  }, [applyPasteText, readSystemClipboard]);

  const clearSelection = useCallback(() => {
    if (!sel) return;
    updateCellData(m => {
      for (let r = sel.r1; r <= sel.r2; r++)
        for (let c = sel.c1; c <= sel.c2; c++)
          m.delete(cid(r, c));
    });
  }, [sel, updateCellData]);

  // ==================== ROW/COL OPERATIONS ====================
  const insertRow = useCallback(() => {
    const a = pref(anchor);
    if (!a) return;
    updateCellData(m => {
      const nd = new Map();
      m.forEach((v, k) => { 
        const p = pref(k); 
        if (p) nd.set(p.row > a.row ? cid(p.row + 1, p.col) : k, v); 
      });
      m.clear(); 
      nd.forEach((v, k) => m.set(k, v));
    });
  }, [anchor, updateCellData]);

  const insertCol = useCallback(() => {
    const a = pref(anchor);
    if (!a) return;
    updateCellData(m => {
      const nd = new Map();
      m.forEach((v, k) => { 
        const p = pref(k); 
        if (p) nd.set(p.col > a.col ? cid(p.row, p.col + 1) : k, v); 
      });
      m.clear(); 
      nd.forEach((v, k) => m.set(k, v));
    });
  }, [anchor, updateCellData]);

  const autoSum = useCallback(() => {
    if (!sel) return;
    const target = cid(sel.r2 + 1, sel.c1);
    const range = `${n2c(sel.c1)}${sel.r1}:${n2c(sel.c2)}${sel.r2}`;
    updateCellData(m => m.set(target, `=SUM(${range})`));
  }, [sel, updateCellData]);

  const handleImport = useCallback((newCellData) => {
    updateCellData(m => { m.clear(); newCellData.forEach((v, k) => m.set(k, v)); });
    setAnchor('A1'); setEditing(false);
  }, [updateCellData]);

  // ==================== DATA OPERATIONS ====================
  const handleSort = useCallback((direction) => {
    if (!sel) return;
    const data = [];
    for (let r = sel.r1; r <= sel.r2; r++) {
      const row = [];
      for (let c = sel.c1; c <= sel.c2; c++) row.push(cellData.get(cid(r, c)) || '');
      data.push(row);
    }
    data.sort((a, b) => direction === 'asc'
      ? String(a[0]).localeCompare(String(b[0]))
      : String(b[0]).localeCompare(String(a[0])));
    updateCellData(m => {
      for (let r = sel.r1; r <= sel.r2; r++) {
        for (let c = sel.c1; c <= sel.c2; c++) {
          const ref = cid(r, c);
          const v = data[r - sel.r1][c - sel.c1];
          if (v === '') m.delete(ref); else m.set(ref, v);
        }
      }
    });
  }, [sel, cellData, updateCellData]);

  // ==================== KEYBOARD SHORTCUTS ====================
  useKeyboardShortcuts({
    anchor, sel, editing: editing || showLogin,
    setAnchor: (row, col) => setAnchor(cid(row, col)),
    extendSel, setEditing, updateCellData,
    doCopy, doPaste, scrollToCell, cellData, setSelection,
  });

  // Global keyboard shortcuts
  useEffect(() => {
    const handler = (e) => {
      const ctrl = e.ctrlKey || e.metaKey;
      
      if (ctrl && e.key === 'c' && !editing) {
        e.preventDefault();
        doCopy();
      }
      
      if (ctrl && e.key === 'v' && !editing) {
        e.preventDefault();
        doPaste('all');
      }
      
      if (ctrl && e.key === 'x' && !editing) {
        e.preventDefault();
        doCopy();
        clearSelection();
      }
      
      if (ctrl && e.key === 'a' && !editing && !showLogin) {
        e.preventDefault();
        setSelection({ r1: 1, c1: 1, r2: MAX_ROWS, c2: MAX_COLS });
        setAnchor(cid(1, 1));
      }
    };
    
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [editing, showLogin, doCopy, doPaste, clearSelection]);

  // Drag selection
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
      }
    };
    const onUp = () => { dragSelectionRef.current = null; };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
  }, [extendSel]);

  // ==================== CELL EVENT HANDLERS ====================
  const onCellMouseDown = useCallback((e, r, c, ref) => {
    if (e.target.dataset?.fillHandle === 'true') return;
    e.currentTarget.closest('.smp-grid-outer')?.focus();
    if (e.shiftKey && anchor) { extendSel(r, c); e.preventDefault(); return; }
    if (editing && anchor !== ref) setEditing(false);
    if (anchor === ref && !editing) { setEditing(true); e.preventDefault(); return; }
    setAnchor(cid(r, c)); 
    if (!e.shiftKey) setSelection(null);
    dragSelectionRef.current = { type: 'cells', start: ref };
    e.preventDefault();
  }, [anchor, editing, extendSel, setEditing]);

  const onCellDblClick = useCallback((e, r, c) => {
    setAnchor(cid(r, c)); setEditing(true);
  }, []);

  const onColHdrMouseDown = useCallback((e, c) => {
    e.currentTarget.closest('.smp-grid-outer')?.focus();
    const baseCol = e.shiftKey && sel ? sel.c1 : c;
    setSelection({ r1: 1, c1: Math.min(baseCol, c), r2: MAX_ROWS, c2: Math.max(baseCol, c) });
    if (editing) setEditing(false);
    e.preventDefault();
  }, [sel, editing, setEditing]);

  const onRowHdrMouseDown = useCallback((e, r) => {
    e.currentTarget.closest('.smp-grid-outer')?.focus();
    const baseRow = e.shiftKey && sel ? sel.r1 : r;
    setSelection({ r1: Math.min(baseRow, r), c1: 1, r2: Math.max(baseRow, r), c2: MAX_COLS });
    if (editing) setEditing(false);
    e.preventDefault();
  }, [sel, editing, setEditing]);

  const onCellInput = useCallback((e, ref) => {
    const value = e.target.value;
    updateCellData(m => { if (value === '') m.delete(ref); else m.set(ref, value); });
  }, [updateCellData]);

  const onCellKeyDown = useCallback((e, r, c) => {
    if (e.key === 'Enter') {
      setEditing(false); setAnchor(cid(Math.min(MAX_ROWS, r + 1), c));
      scrollToCell(Math.min(MAX_ROWS, r + 1), c); e.preventDefault();
    } else if (e.key === 'Tab') {
      setEditing(false); setAnchor(cid(r, Math.min(MAX_COLS, c + 1)));
      scrollToCell(r, Math.min(MAX_COLS, c + 1)); e.preventDefault();
    } else if (e.key === 'Escape') setEditing(false);
  }, [setEditing, scrollToCell]);

  const onCellBlur = useCallback(() => setEditing(false), [setEditing]);

  const onContextMenu = useCallback((e) => {
    e.preventDefault();
    const cell = e.target.closest('[data-cell]');
    if (cell) {
      const p = pref(cell.dataset.cell);
      if (p && !(sel && p.row >= sel.r1 && p.row <= sel.r2 && p.col >= sel.c1 && p.col <= sel.c2))
        setAnchor(cid(p.row, p.col));
    }
    setCtxMenu({ x: Math.min(e.clientX, window.innerWidth - 210), y: Math.min(e.clientY, window.innerHeight - 270) });
  }, [sel]);

  useEffect(() => {
    if (!ctxMenu) return;
    const dismiss = () => setCtxMenu(null);
    setTimeout(() => window.addEventListener('click', dismiss, { once: true }), 10);
    return () => window.removeEventListener('click', dismiss);
  }, [ctxMenu]);

  // ==================== UI HELPERS ====================
  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next); localStorage.setItem('smp_t', next);
  };

  const currentWb = workbooks.find(w => w.id === currentWbId);
  const getRangeStr = () => {
    if (!sel || (sel.r1 === sel.r2 && sel.c1 === sel.c2)) return anchor || 'A1';
    return `${n2c(sel.c1)}${sel.r1}:${n2c(sel.c2)}${sel.r2}`;
  };
  const selInfo = sel && (sel.r2 > sel.r1 || sel.c2 > sel.c1)
    ? `${(sel.r2 - sel.r1 + 1).toLocaleString()}R x ${(sel.c2 - sel.c1 + 1).toLocaleString()}C`
    : '';

  const inputStyle = { width: '100%', padding: '10px', marginBottom: '10px', borderRadius: '6px', border: '1px solid #66c073', outline: 'none', fontSize: '14px' };
  const greenBtn = { width: '100%', padding: '12px', marginTop: '10px', borderRadius: '8px', border: 'none', background: '#5fd281', color: '#fff', fontWeight: '600', cursor: 'pointer' };
  const modeBtnStyle = (active) => ({ flex: 1, padding: '8px', borderRadius: '6px', border: '1px solid #b2cd72', background: active ? '#4f8cdc' : '#f5f5f5', color: active ? '#fff' : '#333', cursor: 'pointer' });

  // ==================== RENDER ====================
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
            workbooks.map(wb => (
              <div key={wb.id} className={`smp-shi ${currentWbId === wb.id ? 'active' : ''}`} onClick={() => switchWb(wb.id)}>
                <i className="fa-regular fa-file-lines" />
                <span>{wb.name}</span>
                <button className="dx hc" onClick={(e) => { e.stopPropagation(); handleDeleteWorkbook(wb.id, wb.name); }}>
                  <i className="fas fa-xmark" />
                </button>
              </div>
            ))
          ) : (
            <p style={{ padding: '10px', color: '#888' }}>No workbooks found</p>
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
            <button className="smp-btn" onClick={() => isLoggedIn ? setShowProfile(true) : setShowLogin(true)}>
              <i className="fas fa-user-circle" style={{ fontSize: 14 }} />
            </button>
          </div>
        </nav>

        {/* Toolbar with all features */}
        <Toolbar
          onFormat={handleFormat}
          onAIToggle={() => setShowAI(v => !v)}
          aiPanelOpen={showAI}
          onCellAction={{
            copy: doCopy,
            cut: () => { doCopy(); clearSelection(); },
            paste: () => doPaste('all'),
            clear: clearSelection,
            insertRow: insertRow,
            insertCol: insertCol,
            merge: () => console.log('Merge'),
          }}
          onFormula={{ 
            autoSum: autoSum, 
            insertFunction: () => console.log('Insert Function') 
          }}
          onData={{
            sortAZ: () => handleSort('asc'),
            sortZA: () => handleSort('desc'),
            filter: () => console.log('Filter'),
            clearFilter: () => console.log('Clear Filter'),
          }}
          onInsert={{
            chart: () => setShowChart(true),
            pivotTable: () => console.log('PivotTable'),
            table: () => console.log('Table'),
          }}
          onReview={{}}
          onView={{}}
          currentCell={anchor}
          cellData={cellData}
        />

        {/* Formula Bar */}
        <div className="smp-fxbar">
          <input
            className="smp-cref"
            key={getRangeStr()}
            defaultValue={getRangeStr()}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                const v = e.target.value.toUpperCase().trim();
                const p = pref(v);
                if (p && p.row >= 1 && p.row <= MAX_ROWS && p.col >= 1 && p.col <= MAX_COLS)
                  setAnchor(cid(p.row, p.col));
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
                updateCellData(m => { if (e.target.value === '') m.delete(anchor); else m.set(anchor, e.target.value); });
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const a = pref(anchor);
                  if (a) setAnchor(cid(Math.min(MAX_ROWS, a.row + 1), a.col));
                  e.preventDefault();
                }
                e.stopPropagation();
              }}
            />
          </div>
          {selInfo && <span className="smp-selinf">{selInfo}</span>}
        </div>

        {/* Grid */}
        <VirtualGrid
          cellData={cellData} anchor={anchor} sel={sel} editing={editing}
          onCellMouseDown={onCellMouseDown} onCellDblClick={onCellDblClick}
          onCellInput={onCellInput} onCellKeyDown={onCellKeyDown} onCellBlur={onCellBlur}
          onColHdrMouseDown={onColHdrMouseDown} onRowHdrMouseDown={onRowHdrMouseDown}
          onContextMenu={onContextMenu} scrollRef={gridScrollRef}
        />

        {/* Bottom Sheet Tabs */}
        <SheetTabs
          sheets={currentWb?.sheets || [{ id: 'sheet1', name: 'Sheet1' }]}
          activeSheetId={currentSheetId || 'sheet1'}
          onSheetSelect={setCurrentSheetId}
          onAddSheet={handleAddSheet}
          onDeleteSheet={handleDeleteSheet}
          onRenameSheet={(sheetId, newName) => console.log(`Rename sheet to ${newName}`)}
        />

        {/* Modals */}
        {ctxMenu && (
          <ContextMenu
            x={ctxMenu.x} y={ctxMenu.y}
            onCopy={doCopy} onCut={() => { doCopy(); clearSelection(); }}
            onPaste={() => doPaste('all')} onPasteSpecial={() => setShowPasteSpecial(true)}
            onClear={clearSelection} onInsertRow={insertRow} onInsertCol={insertCol}
            onAutoSum={autoSum} onClose={() => setCtxMenu(null)}
          />
        )}
        {showChart && <ChartModal cellData={cellData} onClose={() => setShowChart(false)} />}
        {showPasteSpecial && <PasteSpecialModal onClose={() => setShowPasteSpecial(false)} onPaste={doPaste} />}
        <Toast toasts={toasts} />
      </div>

      {/* AI Panel */}
      <AIPanel
        isOpen={showAI}
        onClose={() => setShowAI(false)}
        cellData={cellData}
        anchor={anchor}
        sel={sel}
        displayValue={displayValue}
      />

      {/* Login/Profile Modals */}
      {showLogin && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
          <div style={{ width: 380, background: '#fff', padding: 25, borderRadius: 12, textAlign: 'center' }}>
            <h2>{isRegister ? 'Register' : 'Login'}</h2>
            {!isRegister && (
              <div style={{ display: 'flex', gap: 10, marginBottom: 15 }}>
                <button style={modeBtnStyle(loginMode === 'password')} onClick={() => setLoginMode('password')}>Password</button>
                <button style={modeBtnStyle(loginMode === 'otp')} onClick={() => setLoginMode('otp')}>OTP</button>
              </div>
            )}
            <input type="text" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} style={inputStyle} />
            {isRegister && (
              <>
                <input type="text" placeholder="Phone" value={phone} onChange={e => setPhone(e.target.value)} style={inputStyle} />
                <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} style={inputStyle} />
              </>
            )}
            {!isRegister && loginMode === 'password' && (
              <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} style={inputStyle} />
            )}
            {!isRegister && loginMode === 'otp' && (
              <>
                <button style={greenBtn} onClick={handleSendOtp}>Send OTP</button>
                <input type="text" placeholder="OTP" value={otp} onChange={e => setOtp(e.target.value)} style={inputStyle} />
              </>
            )}
            <button style={greenBtn} onClick={isRegister ? handleRegister : handleLogin}>
              {isRegister ? 'Register' : 'Login'}
            </button>
            <p style={{ marginTop: 15 }}>
              {isRegister ? 'Have an account?' : 'New user?'}
              <span onClick={() => setIsRegister(!isRegister)} style={{ color: '#4CAF50', cursor: 'pointer', marginLeft: 5 }}>
                {isRegister ? 'Login' : 'Register'}
              </span>
            </p>
            <button onClick={() => setShowLogin(false)} style={{ marginTop: 10, background: 'transparent', border: 'none', cursor: 'pointer', color: '#888' }}>Close</button>
          </div>
        </div>
      )}

      {showProfile && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
          <div style={{ width: 320, background: '#fff', padding: 20, borderRadius: 12, textAlign: 'center' }}>
            <h2>User Profile</h2>
            <h2>👤</h2>
            <p>Logged in with</p>
            <h2>{localStorage.getItem('email')}</h2>
            <button style={greenBtn} onClick={() => { localStorage.removeItem('token'); localStorage.removeItem('email'); setShowProfile(false); setShowLogin(true); }}>Logout</button>
            <button onClick={() => setShowProfile(false)} style={{ marginTop: 10, background: 'transparent', border: 'none', cursor: 'pointer', color: '#888' }}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;