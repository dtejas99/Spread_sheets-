// src/components/Toolbar/Toolbar.jsx
// Professional Excel-parity ribbon toolbar with AI panel toggle
import React, { useState } from 'react';

const Toolbar = ({
  onFormat,
  onAIToggle,
  aiPanelOpen,
  onCellAction = {},
  onFormula = {},
  onData = {},
  onInsert = {},
  onReview = {},
  onView = {},
  currentCell,
  cellFormats,   // ✅ ADD THIS
  cellData,
}) => {
  const [activeTab, setActiveTab] = useState('home');
  const [activeFontFamily, setActiveFontFamily] = useState('Calibri');
  const [activeFontSize, setActiveFontSize] = useState('11');
  const [boldActive, setBoldActive] = useState(false);
  const [italicActive, setItalicActive] = useState(false);
  const [underlineActive, setUnderlineActive] = useState(false);
  const currentFormat = cellFormats?.get(currentCell) || {};

  const tabs = [
    { id: 'home',    label: 'Home' },
    { id: 'insert',  label: 'Insert' },
    { id: 'data',    label: 'Data' },
    { id: 'formulas',label: 'Formulas' },
    { id: 'review',  label: 'Review' },
    { id: 'view',    label: 'View' },
  ];

  const fonts = ['Calibri', 'Arial', 'Times New Roman', 'Helvetica', 'Georgia', 'Verdana', 'Courier New', 'DM Sans'];
  const fontSizes = ['8', '9', '10', '11', '12', '14', '16', '18', '20', '22', '24', '28', '32', '36', '48', '72'];

  /* ---- helpers ---- */
  const Btn = ({ icon, label, title, onClick, active, disabled, small }) => (
    <button
      className={`smp-tb-btn${active ? ' active' : ''}${disabled ? ' disabled' : ''}`}
      title={title || label}
      onClick={onClick}
      disabled={disabled}
      style={{
        display: 'flex', flexDirection: small ? 'row' : 'column',
        alignItems: 'center', justifyContent: 'center',
        gap: small ? 4 : 2,
        padding: small ? '0 7px' : '2px 6px',
        minWidth: small ? 'auto' : 36,
        height: small ? 26 : 52,
        background: active ? 'rgba(0,120,255,0.1)' : 'none',
        border: active ? '1px solid rgba(0,120,255,0.3)' : '1px solid transparent',
        borderRadius: 4,
        cursor: disabled ? 'not-allowed' : 'pointer',
        color: disabled ? 'var(--text-faint)' : 'var(--text)',
        fontFamily: "'DM Sans', sans-serif",
        opacity: disabled ? 0.5 : 1,
        transition: 'background 0.1s, border-color 0.1s',
      }}
      onMouseEnter={e => {
        if (!disabled && !active) {
          e.currentTarget.style.background = 'var(--surface2)';
          e.currentTarget.style.borderColor = 'var(--border)';
        }
      }}
      onMouseLeave={e => {
        if (!active) {
          e.currentTarget.style.background = 'none';
          e.currentTarget.style.borderColor = 'transparent';
        }
      }}
    >
      {icon && <i className={`fas ${icon}`} style={{ fontSize: small ? 11 : 13 }} />}
      {label && (
        <span style={{
          fontSize: small ? 11 : 10,
          fontWeight: small ? 400 : 500,
          whiteSpace: 'nowrap',
          color: 'inherit',
        }}>
          {label}
        </span>
      )}
    </button>
  );

  const Sep = () => (
    <div style={{ width: 1, height: 36, background: 'var(--border)', margin: '0 4px', flexShrink: 0 }} />
  );

  const Group = ({ label, children }) => (
    <div style={{
      display: 'flex', flexDirection: 'column',
      borderRight: '1px solid var(--border)',
      paddingRight: 4, marginRight: 2,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1, padding: '0 2px' }}>
        {children}
      </div>
      <div style={{
        fontSize: 9, color: 'var(--text-faint)', textAlign: 'center',
        fontWeight: 500, letterSpacing: '0.04em', paddingBottom: 2,
        textTransform: 'uppercase',
      }}>
        {label}
      </div>
    </div>
  );

  /* ---- AI Button ---- */
  const AIButton = () => (
    <button
      onClick={onAIToggle}
      title="AI Assistant"
      style={{
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        gap: 2, padding: '2px 8px',
        height: 52, minWidth: 46,
        background: aiPanelOpen
          ? 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.15))'
          : 'none',
        border: aiPanelOpen
          ? '1px solid rgba(99,102,241,0.4)'
          : '1px solid transparent',
        borderRadius: 5, cursor: 'pointer',
        transition: 'all 0.15s',
        position: 'relative',
      }}
      onMouseEnter={e => {
        if (!aiPanelOpen) {
          e.currentTarget.style.background = 'linear-gradient(135deg, rgba(99,102,241,0.08), rgba(139,92,246,0.08))';
          e.currentTarget.style.borderColor = 'rgba(99,102,241,0.25)';
        }
      }}
      onMouseLeave={e => {
        if (!aiPanelOpen) {
          e.currentTarget.style.background = 'none';
          e.currentTarget.style.borderColor = 'transparent';
        }
      }}
    >
      <div style={{
        width: 20, height: 20,
        background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
        borderRadius: 5,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <svg viewBox="0 0 16 16" width="11" height="11" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M8 2L9.5 6.5L14 8L9.5 9.5L8 14L6.5 9.5L2 8L6.5 6.5L8 2Z" fill="white" />
        </svg>
      </div>
      <span style={{
        fontSize: 10, fontWeight: 600,
        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        letterSpacing: '0.02em',
      }}>
        AI
      </span>
    </button>
  );

  /* ---- TAB CONTENT ---- */
  const renderHome = () => (
    <>
      {/* Clipboard */}
      <Group label="Clipboard">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Btn icon="fa-paste" label="Paste" small onClick={() => onCellAction.paste?.()} />
          <div style={{ display: 'flex', gap: 1 }}>
            <Btn icon="fa-copy"     label="Copy"  small onClick={() => onCellAction.copy?.()} />
            <Btn icon="fa-scissors" label="Cut"   small onClick={() => onCellAction.cut?.()} />
          </div>
        </div>
      </Group>

      {/* Font */}
      <Group label="Font">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <div style={{ display: 'flex', gap: 3, alignItems: 'center' }}>
            <select
              value={activeFontFamily}
              onChange={e => { setActiveFontFamily(e.target.value); onFormat?.('fontFamily', e.target.value); }}
              style={{
                height: 22, fontSize: 11, padding: '0 4px',
                border: '1px solid var(--border)', borderRadius: 3,
                background: 'var(--surface)', color: 'var(--text)',
                fontFamily: "'DM Sans', sans-serif", cursor: 'pointer',
                minWidth: 100, maxWidth: 120,
              }}
            >
              {fonts.map(f => <option key={f} value={f} style={{ fontFamily: f }}>{f}</option>)}
            </select>
            <select
              value={activeFontSize}
              onChange={e => { setActiveFontSize(e.target.value); onFormat?.('fontSize', parseInt(e.target.value)); }}
              style={{
                height: 22, fontSize: 11, padding: '0 4px',
                border: '1px solid var(--border)', borderRadius: 3,
                background: 'var(--surface)', color: 'var(--text)',
                fontFamily: "'DM Sans', sans-serif", cursor: 'pointer',
                width: 44,
              }}
            >
              {fontSizes.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <Btn icon="fa-plus"  title="Increase font size" small onClick={() => { const s = Math.min(72, parseInt(activeFontSize)+1); setActiveFontSize(String(s)); onFormat?.('fontSize', s); }} />
            <Btn icon="fa-minus" title="Decrease font size" small onClick={() => { const s = Math.max(6, parseInt(activeFontSize)-1); setActiveFontSize(String(s)); onFormat?.('fontSize', s); }} />
          </div>
          <div style={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <Btn icon="fa-bold" title="Bold (Ctrl+B)" small active={currentFormat.bold}
              onClick={() => { setBoldActive(v => !v); onFormat?.('bold', !boldActive); }} />
            <Btn icon="fa-italic"    title="Italic (Ctrl+I)"        small active={italicActive}
              onClick={() => { setItalicActive(v => !v); onFormat?.('italic', !italicActive); }} />
            <Btn icon="fa-underline" title="Underline (Ctrl+U)"     small active={underlineActive}
              onClick={() => { setUnderlineActive(v => !v); onFormat?.('underline', !underlineActive); }} />
            <Btn icon="fa-strikethrough" title="Strikethrough" small active={currentFormat.strikethrough}
              onClick={() => onFormat?.('strikethrough', !currentFormat.strikethrough)}/>
            <div title="Fill color" style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
              <label style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1,
                cursor: 'pointer', padding: '0 4px', height: 26,
                justifyContent: 'center',
              }}>
                <i className="fas fa-fill-drip" style={{ fontSize: 11 }} />
                <input type="color" style={{ width: 0, height: 0, opacity: 0, position: 'absolute' }}
                  onChange={e => onFormat?.('fillColor', e.target.value)} />
                <div style={{ width: 14, height: 3, background: currentFormat.fillColor || 'transparent', borderRadius: 1 }} />
              </label>
            </div>
            <div title="Font color" style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
              <label style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1,
                cursor: 'pointer', padding: '0 4px', height: 26,
                justifyContent: 'center',
              }}>
                <i className="fas fa-font" style={{ fontSize: 11 }} />

                {/* 🔥 controlled input */}
                <input
                  type="color"
                  value={currentFormat.fontColor || '#000000'}   // ✅ IMPORTANT
                  onChange={e => onFormat?.('fontColor', e.target.value)}
                  style={{
                    width: 0,
                    height: 0,
                    opacity: 0,
                    position: 'absolute'
                  }}
                />

                {/* 🔥 dynamic preview */}
                <div
                  style={{
                    width: 14,
                    height: 3,
                    background: currentFormat.fontColor || '#000000',  // ✅ FIXED
                    borderRadius: 1
                  }}
                />
              </label>
            </div>
          </div>
        </div>
      </Group>

      {/* Alignment */}
      <Group label="Alignment">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <div style={{ display: 'flex', gap: 1 }}>
            <Btn icon="fa-arrows-up-to-line"   title="Top align"    small onClick={() => onFormat?.('verticalAlign', 'top')} />
            <Btn icon="fa-arrows-to-line"       title="Middle align" small onClick={() => onFormat?.('verticalAlign', 'middle')} />
            <Btn icon="fa-arrows-down-to-line"  title="Bottom align" small onClick={() => onFormat?.('verticalAlign', 'bottom')} />
            <Sep />
            <Btn icon="fa-rotate-right" title="Orientation" small onClick={() => onFormat?.('orientation', 45)} />
            <Btn icon="fa-indent"       title="Indent"       small onClick={() => onFormat?.('indent', 1)} />
          </div>
          <div style={{ display: 'flex', gap: 1 }}>
            <Btn icon="fa-align-left"    title="Align left"    small onClick={() => onFormat?.('textAlign', 'left')} />
            <Btn icon="fa-align-center"  title="Align center"  small onClick={() => onFormat?.('textAlign', 'center')} />
            <Btn icon="fa-align-right"   title="Align right"   small onClick={() => onFormat?.('textAlign', 'right')} />
            <Btn icon="fa-align-justify" title="Justify"       small onClick={() => onFormat?.('textAlign', 'justify')} />
            <Sep />
            <Btn icon="fa-table-cells-large" title="Merge & Center" small onClick={() => onCellAction.merge?.()} />
          </div>
        </div>
      </Group>

      {/* Number */}
      <Group label="Number">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <select
            style={{
              height: 22, fontSize: 11, padding: '0 4px',
              border: '1px solid var(--border)', borderRadius: 3,
              background: 'var(--surface)', color: 'var(--text)',
              fontFamily: "'DM Sans', sans-serif", cursor: 'pointer',
              width: 120,
            }}
            onChange={e => onFormat?.('numberFormat', e.target.value)}
          >
            <option value="general">General</option>
            <option value="number">Number</option>
            <option value="currency">Currency</option>
            <option value="accounting">Accounting</option>
            <option value="date">Short Date</option>
            <option value="longdate">Long Date</option>
            <option value="time">Time</option>
            <option value="percentage">Percentage</option>
            <option value="fraction">Fraction</option>
            <option value="scientific">Scientific</option>
            <option value="text">Text</option>
          </select>
          <div style={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <Btn icon="fa-dollar-sign"  title="Accounting number format" small onClick={() => onFormat?.('numberFormat', 'currency')} />
            <Btn icon="fa-percent"      title="Percent style"            small onClick={() => onFormat?.('numberFormat', 'percentage')} />
            <Btn icon="fa-comma"        title="Comma style"              small onClick={() => onFormat?.('numberFormat', 'comma')} />
            <Sep />
            <Btn icon="fa-plus"   title="Increase decimal" small onClick={() => onFormat?.('decimal', 'increase')} />
            <Btn icon="fa-minus"  title="Decrease decimal" small onClick={() => onFormat?.('decimal', 'decrease')} />
          </div>
        </div>
      </Group>

      {/* Styles */}
      <Group label="Styles">
        <Btn icon="fa-highlighter"  label="Cond."     title="Conditional Formatting" onClick={() => {}} />
        <Btn icon="fa-table"        label="Table"     title="Format as Table"         onClick={() => onCellAction.table?.()} />
        <Btn icon="fa-paint-roller" label="Cell"      title="Cell Styles"             onClick={() => {}} />
      </Group>

      {/* Cells */}
      <Group label="Cells">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Btn icon="fa-plus-circle"  label="Insert" small onClick={() => onCellAction.insertRow?.()} />
          <Btn icon="fa-trash"        label="Delete" small onClick={() => onCellAction.clear?.()}   />
          <Btn icon="fa-sliders"      label="Format" small onClick={() => {}} />
        </div>
      </Group>

      {/* Editing */}
      <Group label="Editing">
        <Btn icon="fa-sigma"         label="AutoSum"  title="AutoSum"          onClick={() => onFormula.autoSum?.()} />
        <Btn icon="fa-arrow-down-wide-short" label="Fill"  title="Fill Down"  onClick={() => {}} />
        <Btn icon="fa-eraser"        label="Clear"    title="Clear"            onClick={() => onCellAction.clear?.()} />
        <Btn icon="fa-sort"          label="Sort"     title="Sort & Filter"    onClick={() => onData.sortAZ?.()} />
        <Btn icon="fa-magnifying-glass" label="Find" title="Find & Select"   onClick={() => {}} />
      </Group>

      {/* AI — always visible on Home tab */}
      <div style={{
        display: 'flex', flexDirection: 'column',
        borderRight: '1px solid var(--border)',
        paddingRight: 4, marginRight: 2,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', flex: 1, padding: '0 2px' }}>
          <AIButton />
        </div>
        <div style={{
          fontSize: 9, color: 'var(--text-faint)', textAlign: 'center',
          fontWeight: 500, letterSpacing: '0.04em', paddingBottom: 2,
          textTransform: 'uppercase',
        }}>
          Analyze
        </div>
      </div>
    </>
  );

  const renderInsert = () => (
    <>
      <Group label="Tables">
        <Btn icon="fa-table-cells" label="Pivot Table" onClick={() => onInsert.pivotTable?.()} />
        <Btn icon="fa-table"       label="Table"       onClick={() => onInsert.table?.()}      />
      </Group>
      <Group label="Illustrations">
        <Btn icon="fa-image"       label="Pictures"  onClick={() => onInsert.picture?.()} />
        <Btn icon="fa-shapes"      label="Shapes"    onClick={() => onInsert.shape?.()}   />
        <Btn icon="fa-icons"       label="Icons"     onClick={() => onInsert.icon?.()}    />
      </Group>
      <Group label="Charts">
        <Btn icon="fa-chart-bar"          label="Column"   onClick={() => onInsert.chart?.()}    />
        <Btn icon="fa-chart-line"         label="Line"     onClick={() => onInsert.chart?.()}    />
        <Btn icon="fa-chart-pie"          label="Pie"      onClick={() => onInsert.chart?.()}    />
        <Btn icon="fa-chart-area"         label="Area"     onClick={() => onInsert.chart?.()}    />
        <Btn icon="fa-chart-scatter-3d"   label="Scatter"  onClick={() => onInsert.chart?.()}    />
        <Btn icon="fa-star"               label="Recommend" onClick={() => onInsert.recommendedChart?.()} />
      </Group>
      <Group label="Text">
        <Btn icon="fa-text-width"    label="Text Box"     onClick={() => onInsert.textBox?.()}     />
        <Btn icon="fa-file-lines"    label="Header/Footer" onClick={() => onInsert.headerFooter?.()}/>
        <Btn icon="fa-a"             label="WordArt"      onClick={() => onInsert.wordArt?.()}     />
      </Group>
      <Group label="Links">
        <Btn icon="fa-link"           label="Hyperlink"   onClick={() => onInsert.hyperlink?.()} />
        <Btn icon="fa-comment"        label="Comment"     onClick={() => onInsert.comment?.()}   />
      </Group>
      <Group label="Analyze">
        <AIButton />
      </Group>
    </>
  );

  const renderData = () => (
    <>
      <Group label="Get &amp; Transform">
        <Btn icon="fa-file-import"   label="From File"   onClick={() => {}} />
        <Btn icon="fa-globe"         label="From Web"    onClick={() => {}} />
        <Btn icon="fa-database"      label="From DB"     onClick={() => {}} />
      </Group>
      <Group label="Sort &amp; Filter">
        <Btn icon="fa-arrow-up-a-z"  label="Sort A→Z"   onClick={() => onData.sortAZ?.()} />
        <Btn icon="fa-arrow-down-z-a" label="Sort Z→A"  onClick={() => onData.sortZA?.()} />
        <Btn icon="fa-filter"        label="Filter"      onClick={() => onData.filter?.()}      />
        <Btn icon="fa-filter-circle-xmark" label="Clear" onClick={() => onData.clearFilter?.()} />
        <Btn icon="fa-retweet"       label="Reapply"     onClick={() => {}} />
        <Btn icon="fa-sort"          label="Advanced"    onClick={() => {}} />
      </Group>
      <Group label="Data Tools">
        <Btn icon="fa-text-slash"    label="Text to Col" onClick={() => onData.textToColumns?.()}   />
        <Btn icon="fa-copy"          label="Flash Fill"  onClick={() => {}} />
        <Btn icon="fa-trash-can"     label="Rem. Dups"   onClick={() => onData.removeDuplicates?.()} />
        <Btn icon="fa-check-double"  label="Validation"  onClick={() => onData.validation?.()}      />
        <Btn icon="fa-compress-arrows-alt" label="Consolidate" onClick={() => onData.consolidate?.()} />
      </Group>
      <Group label="Outline">
        <Btn icon="fa-layer-group"   label="Group"       onClick={() => {}} />
        <Btn icon="fa-object-ungroup" label="Ungroup"   onClick={() => {}} />
        <Btn icon="fa-list-ol"       label="Subtotal"    onClick={() => {}} />
      </Group>
      <Group label="Analyze">
        <AIButton />
      </Group>
    </>
  );

  const renderFormulas = () => (
    <>
      <Group label="Function Library">
        <Btn icon="fa-function"    label="Insert Fn"     onClick={() => onFormula.insertFunction?.()} />
        <Btn icon="fa-sigma"       label="AutoSum"       onClick={() => onFormula.autoSum?.()}         />
        <Btn icon="fa-clock"       label="Recently Used" onClick={() => {}} />
        <Btn icon="fa-dollar-sign" label="Financial"     onClick={() => {}} />
        <Btn icon="fa-circle-check" label="Logical"      onClick={() => {}} />
        <Btn icon="fa-font"        label="Text"          onClick={() => {}} />
        <Btn icon="fa-calendar"    label="Date &amp; Time" onClick={() => {}} />
        <Btn icon="fa-magnifying-glass-chart" label="Lookup" onClick={() => {}} />
        <Btn icon="fa-calculator"  label="Math/Trig"     onClick={() => {}} />
        <Btn icon="fa-ellipsis"    label="More"          onClick={() => {}} />
      </Group>
      <Group label="Defined Names">
        <Btn icon="fa-tag"   label="Name Manager" onClick={() => {}} />
        <Btn icon="fa-plus"  label="Define Name"  onClick={() => {}} />
        <Btn icon="fa-crosshairs" label="Use in Formula" onClick={() => {}} />
        <Btn icon="fa-wand-sparkles" label="Create" onClick={() => {}} />
      </Group>
      <Group label="Formula Auditing">
        <Btn icon="fa-arrow-right"    label="Trace Prec." onClick={() => {}} />
        <Btn icon="fa-arrow-left"     label="Trace Dep."  onClick={() => {}} />
        <Btn icon="fa-times"          label="Rem Arrows"  onClick={() => {}} />
        <Btn icon="fa-window-restore" label="Show Fmls"   onClick={() => {}} />
        <Btn icon="fa-circle-exclamation" label="Error Check" onClick={() => {}} />
        <Btn icon="fa-magnifying-glass" label="Evaluate"  onClick={() => {}} />
        <Btn icon="fa-window-maximize" label="Watch Win"  onClick={() => {}} />
      </Group>
      <Group label="Calculation">
        <Btn icon="fa-play"      label="Calc Now"    onClick={() => {}} />
        <Btn icon="fa-forward"   label="Calc Sheet"  onClick={() => {}} />
        <Btn icon="fa-gear"      label="Calc Options" onClick={() => {}} />
      </Group>
      <Group label="Analyze">
        <AIButton />
      </Group>
    </>
  );

  const renderReview = () => (
    <>
      <Group label="Proofing">
        <Btn icon="fa-spell-check"   label="Spelling"    onClick={() => onReview.spelling?.()}   />
        <Btn icon="fa-book"          label="Thesaurus"   onClick={() => onReview.thesaurus?.()}  />
        <Btn icon="fa-calculator"    label="Workbook Stats" onClick={() => {}} />
      </Group>
      <Group label="Accessibility">
        <Btn icon="fa-universal-access" label="Check Access." onClick={() => {}} />
      </Group>
      <Group label="Insights">
        <Btn icon="fa-magnifying-glass-chart" label="Smart Lookup" onClick={() => {}} />
      </Group>
      <Group label="Comments">
        <Btn icon="fa-comment-plus"  label="New Comment" onClick={() => onReview.newComment?.()}  />
        <Btn icon="fa-comments"      label="Show All"    onClick={() => onReview.showComments?.()}/>
        <Btn icon="fa-chevron-left"  label="Previous"    onClick={() => {}} />
        <Btn icon="fa-chevron-right" label="Next"        onClick={() => {}} />
        <Btn icon="fa-trash"         label="Delete"      onClick={() => {}} />
      </Group>
      <Group label="Protect">
        <Btn icon="fa-lock"          label="Protect Sheet"    onClick={() => onReview.protectSheet?.()}    />
        <Btn icon="fa-book-lock"     label="Protect Workbook" onClick={() => onReview.protectWorkbook?.()}/>
        <Btn icon="fa-share-nodes"   label="Share"            onClick={() => onReview.share?.()}          />
      </Group>
      <Group label="Analyze">
        <AIButton />
      </Group>
    </>
  );

  const renderView = () => (
    <>
      <Group label="Workbook Views">
        <Btn icon="fa-table-cells"    label="Normal"       onClick={() => onView.normal?.()}      />
        <Btn icon="fa-file"           label="Page Layout"  onClick={() => onView.pageLayout?.()}  />
        <Btn icon="fa-print"          label="Page Break"   onClick={() => {}} />
        <Btn icon="fa-eye"            label="Custom Views" onClick={() => {}} />
      </Group>
      <Group label="Show">
        <Btn icon="fa-border-all"     label="Gridlines"    onClick={() => onView.gridlines?.()}   />
        <Btn icon="fa-text-height"    label="Formula Bar"  onClick={() => onView.formulaBar?.()}  />
        <Btn icon="fa-heading"        label="Headings"     onClick={() => onView.headings?.()}    />
        <Btn icon="fa-ruler"          label="Ruler"        onClick={() => {}} />
      </Group>
      <Group label="Zoom">
        <Btn icon="fa-search-plus"    label="Zoom In"      onClick={() => onView.zoomIn?.()}      />
        <Btn icon="fa-search-minus"   label="Zoom Out"     onClick={() => onView.zoomOut?.()}     />
        <Btn icon="fa-compress"       label="100%"         onClick={() => onView.zoom100?.()}     />
        <Btn icon="fa-crop"           label="Selection"    onClick={() => {}} />
      </Group>
      <Group label="Window">
        <Btn icon="fa-window-restore" label="New Window"   onClick={() => {}} />
        <Btn icon="fa-table-columns"  label="Arrange All"  onClick={() => {}} />
        <Btn icon="fa-snowflake"      label="Freeze Panes" onClick={() => onView.freezePanes?.()}/>
        <Btn icon="fa-split"          label="Split"        onClick={() => {}} />
        <Btn icon="fa-arrows-to-circle" label="Reset"      onClick={() => {}} />
      </Group>
      <Group label="Analyze">
        <AIButton />
      </Group>
    </>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'home':     return renderHome();
      case 'insert':   return renderInsert();
      case 'data':     return renderData();
      case 'formulas': return renderFormulas();
      case 'review':   return renderReview();
      case 'view':     return renderView();
      default:         return renderHome();
    }
  };

  return (
    <div style={{
      background: 'var(--surface)',
      borderBottom: '1px solid var(--border)',
      flexShrink: 0,
      userSelect: 'none',
    }}>
      {/* Tab bar */}
      <div style={{
        display: 'flex', alignItems: 'center',
        padding: '0 8px',
        borderBottom: '1px solid var(--border)',
        gap: 2,
        height: 28,
      }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '0 12px', height: '100%',
              background: 'none', border: 'none',
              borderBottom: activeTab === tab.id ? '2px solid var(--accent)' : '2px solid transparent',
              borderRadius: 0,
              cursor: 'pointer',
              fontSize: 12, fontWeight: activeTab === tab.id ? 600 : 400,
              color: activeTab === tab.id ? 'var(--accent)' : 'var(--text-muted)',
              fontFamily: "'DM Sans', sans-serif",
              transition: 'all 0.1s',
              whiteSpace: 'nowrap',
            }}
            onMouseEnter={e => { if (activeTab !== tab.id) e.currentTarget.style.color = 'var(--text)'; }}
            onMouseLeave={e => { if (activeTab !== tab.id) e.currentTarget.style.color = 'var(--text-muted)'; }}
          >
            {tab.label}
          </button>
        ))}

        {/* Spacer then AI button always in tab bar too */}
        <div style={{ flex: 1 }} />
        <button
          onClick={onAIToggle}
          style={{
            display: 'flex', alignItems: 'center', gap: 5,
            padding: '0 10px', height: 22,
            background: aiPanelOpen
              ? 'linear-gradient(135deg, #6366f1, #8b5cf6)'
              : 'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(139,92,246,0.1))',
            border: '1px solid ' + (aiPanelOpen ? 'transparent' : 'rgba(99,102,241,0.3)'),
            borderRadius: 11,
            cursor: 'pointer',
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 11, fontWeight: 600,
            color: aiPanelOpen ? '#fff' : '#6366f1',
            transition: 'all 0.15s',
          }}
        >
          <svg viewBox="0 0 12 12" width="11" height="11" fill="none">
            <path d="M6 1.5L7.12 4.88L10.5 6L7.12 7.12L6 10.5L4.88 7.12L1.5 6L4.88 4.88L6 1.5Z"
              fill={aiPanelOpen ? '#fff' : '#6366f1'} />
          </svg>
          {aiPanelOpen ? 'Close AI' : 'AI Assistant'}
        </button>
      </div>

      {/* Ribbon content */}
      <div style={{
        display: 'flex',
        alignItems: 'stretch',
        padding: '2px 6px',
        flexWrap: 'nowrap',     // 🔥 IMPORTANT
        overflow: 'hidden',   // 🔥 remove scroll
        height: 'auto',       // 🔥 allow expansion
        gap: 4,
      }}>
        {renderContent()}
      </div>
    </div>
  );
};

export default Toolbar;