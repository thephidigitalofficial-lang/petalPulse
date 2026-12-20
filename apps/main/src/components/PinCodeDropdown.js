import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { PinCodes } from '@/lib/pinCode';

const M = { fontFamily: 'Manrope, sans-serif' };

/* Overhead: search bar (~64px) + footer (~38px) + borders */
const CHROME_H = 110;
const MIN_LIST_H = 120;
const MAX_LIST_H = 340;

function calcPanelStyle(triggerEl) {
  const r = triggerEl.getBoundingClientRect();
  const below = window.innerHeight - r.bottom - 8;
  const above = r.top - 8;
  const openUp = above > below && below < 200;
  const avail = openUp ? above : below;
  const panelMaxH = Math.min(CHROME_H + MAX_LIST_H, Math.max(CHROME_H + MIN_LIST_H, avail));
  return {
    panelStyle: {
      position: 'fixed',
      left: r.left,
      width: r.width,
      zIndex: 999999,
      ...(openUp
        ? { bottom: window.innerHeight - r.top + 6 }
        : { top: r.bottom + 6 }),
    },
    panelMaxH,
  };
}

export default function PinCodeDropdown({ value, onChange, error }) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [panelStyle, setPanelStyle] = useState({});
  const [panelMaxH, setPanelMaxH] = useState(CHROME_H + MAX_LIST_H);
  const wrapperRef = useRef(null);
  const panelRef = useRef(null);
  const triggerRef = useRef(null);
  const inputRef = useRef(null);

  const filtered = PinCodes.filter((p) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      p.pincode.includes(search) ||
      p.officename.toLowerCase().includes(q) ||
      p.district.toLowerCase().includes(q)
    );
  }).slice(0, 50);

  /* Close on outside click */
  useEffect(() => {
    const onOutside = (e) => {
      const inWrapper = wrapperRef.current?.contains(e.target);
      const inPanel = panelRef.current?.contains(e.target);
      if (!inWrapper && !inPanel) {
        setIsOpen(false);
        setSearch('');
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  /* Stop Lenis while dropdown is open so it doesn't hijack wheel/touch events */
  useEffect(() => {
    if (isOpen) {
      window.__lenis?.stop();
    } else {
      window.__lenis?.start();
    }
    return () => { window.__lenis?.start(); };
  }, [isOpen]);

  /* Reposition + recalculate list height on scroll/resize */
  useEffect(() => {
    if (!isOpen) return;
    const reposition = () => {
      if (!triggerRef.current) return;
      const { panelStyle: ps, panelMaxH: mh } = calcPanelStyle(triggerRef.current);
      setPanelStyle(ps);
      setPanelMaxH(mh);
    };
    reposition();
    window.addEventListener('scroll', reposition, true);
    window.addEventListener('resize', reposition);
    return () => {
      window.removeEventListener('scroll', reposition, true);
      window.removeEventListener('resize', reposition);
    };
  }, [isOpen]);

  const open = () => {
    if (isOpen) {
      setIsOpen(false);
      setSearch('');
      return;
    }
    if (!triggerRef.current) return;
    const { panelStyle: ps, panelMaxH: mh } = calcPanelStyle(triggerRef.current);
    setPanelStyle(ps);
    setPanelMaxH(mh);
    setIsOpen(true);
    setTimeout(() => inputRef.current?.focus(), 60);
  };

  const select = (pin) => {
    onChange(pin);
    setIsOpen(false);
    setSearch('');
  };

  const clear = (e) => {
    e.stopPropagation();
    onChange(null);
  };

  return (
    <div style={{ position: 'relative', width: '100%' }} ref={wrapperRef}>

      {/* ── Trigger ── */}
      <button
        ref={triggerRef}
        type="button"
        onClick={open}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '13px 16px',
          borderRadius: 12,
          border: error
            ? '2px solid #e8533a'
            : value
            ? '2px solid #92A31F'
            : isOpen
            ? '2px solid #92A31F'
            : '2px solid #d8d8d8',
          background: error ? '#fff5f2' : value ? '#f6fbe8' : '#fff',
          cursor: 'pointer',
          textAlign: 'left',
          transition: 'border-color 0.15s, background 0.15s',
          boxShadow: isOpen ? '0 0 0 3px rgba(146,163,31,0.12)' : 'none',
        }}
      >
        {/* Left icon */}
        <span style={{
          width: 36, height: 36, borderRadius: 9,
          background: error ? '#fce8e3' : value ? '#92A31F' : '#f2f2f2',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0, transition: 'background 0.15s',
        }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
            stroke={error ? '#e8533a' : value ? '#fff' : '#999'} strokeWidth="2.2"
            strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
        </span>

        {/* Label area */}
        <span style={{ flex: 1, minWidth: 0 }}>
          {value ? (
            <>
              <span style={{ display: 'block', ...M, fontSize: '0.85rem', fontWeight: 700, color: '#2d4a00', lineHeight: 1.3 }}>
                {value.pincode}
                <span style={{ fontWeight: 500, color: '#5a7a00', marginLeft: 6 }}>—</span>
                <span style={{ fontWeight: 500, color: '#5a7a00', marginLeft: 6 }}>{value.officename}</span>
              </span>
              <span style={{ display: 'block', ...M, fontSize: '0.68rem', color: '#92A31F', marginTop: 2 }}>
                {value.district}, {value.statename}
              </span>
            </>
          ) : (
            <span style={{ ...M, fontSize: '0.83rem', color: error ? '#e8533a' : '#888', fontWeight: 500 }}>
              {error ? 'Please select a pincode' : 'Select delivery pincode'}
            </span>
          )}
        </span>

        {/* Right controls */}
        <span style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
          {value && (
            <span
              onClick={clear}
              style={{
                width: 22, height: 22, borderRadius: '50%',
                background: '#e4e4e4', display: 'flex', alignItems: 'center',
                justifyContent: 'center', cursor: 'pointer',
                transition: 'background 0.12s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#ccc'}
              onMouseLeave={e => e.currentTarget.style.background = '#e4e4e4'}
            >
              <svg width="9" height="9" viewBox="0 0 24 24" fill="none"
                stroke="#555" strokeWidth="3" strokeLinecap="round">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </span>
          )}
          <svg
            style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}
            width="15" height="15" viewBox="0 0 24 24" fill="none"
            stroke="#999" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </span>
      </button>

      {/* ── Dropdown panel — portalled to body, height bounded by available viewport space ── */}
      {isOpen && createPortal(
        <div
          ref={panelRef}
          style={{
            ...panelStyle,
            background: '#fff',
            borderRadius: 16,
            border: '1.5px solid #e0e0e0',
            boxShadow: '0 12px 40px rgba(0,0,0,0.14), 0 2px 8px rgba(0,0,0,0.06)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            maxHeight: panelMaxH,
          }}
        >
          {/* Search bar */}
          <div style={{ padding: '12px 12px 8px', borderBottom: '1px solid #f0f0f0', flexShrink: 0 }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 14px',
              background: '#f7f7f7',
              borderRadius: 10,
              border: '1.5px solid #e0e0e0',
            }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                stroke="#888" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
              <input
                ref={inputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search pincode, area or district…"
                style={{
                  flex: 1, border: 'none', outline: 'none', background: 'transparent',
                  ...M, fontSize: '0.85rem', color: '#1a1a1a',
                  caretColor: '#92A31F',
                }}
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  style={{
                    width: 20, height: 20, borderRadius: '50%', border: 'none',
                    background: '#ddd', cursor: 'pointer', display: 'flex',
                    alignItems: 'center', justifyContent: 'center', flexShrink: 0, padding: 0,
                  }}
                >
                  <svg width="9" height="9" viewBox="0 0 24 24" fill="none"
                    stroke="#555" strokeWidth="3" strokeLinecap="round">
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {/* List — grows to fill panel, scrolls internally */}
          <div
            data-lenis-prevent
            onWheel={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
            style={{
              flex: 1,
              minHeight: 0,
              overflowY: 'auto',
              WebkitOverflowScrolling: 'touch',
              touchAction: 'pan-y',
            }}
          >
            {filtered.length === 0 ? (
              <div style={{ padding: '36px 20px', textAlign: 'center' }}>
                <svg style={{ margin: '0 auto 10px', display: 'block', opacity: 0.25 }}
                  width="30" height="30" viewBox="0 0 24 24" fill="none"
                  stroke="#333" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <path d="M21 21l-4.35-4.35" />
                </svg>
                <p style={{ ...M, fontSize: '0.82rem', color: '#999', margin: 0 }}>No results for "{search}"</p>
              </div>
            ) : (
              filtered.map((pin, idx) => {
                const active = value?.id === pin.id;
                return (
                  <button
                    key={pin.id}
                    type="button"
                    onClick={() => select(pin)}
                    style={{
                      width: '100%', display: 'flex', alignItems: 'center', gap: 12,
                      padding: '11px 14px',
                      border: 'none', background: active ? '#f4f9e6' : 'transparent',
                      cursor: 'pointer', textAlign: 'left',
                      borderLeft: active ? '3px solid #92A31F' : '3px solid transparent',
                      borderBottom: idx < filtered.length - 1 ? '1px solid #f5f5f5' : 'none',
                      transition: 'background 0.1s',
                    }}
                    onMouseEnter={e => { if (!active) e.currentTarget.style.background = '#fafafa'; }}
                    onMouseLeave={e => { if (!active) e.currentTarget.style.background = active ? '#f4f9e6' : 'transparent'; }}
                  >
                    <span style={{
                      ...M, fontSize: '0.78rem', fontWeight: 800,
                      color: active ? '#fff' : '#444',
                      background: active ? '#92A31F' : '#efefef',
                      padding: '4px 9px', borderRadius: 7,
                      letterSpacing: '0.02em', flexShrink: 0,
                      transition: 'background 0.1s, color 0.1s',
                    }}>
                      {pin.pincode}
                    </span>

                    <span style={{ flex: 1, minWidth: 0 }}>
                      <span style={{ display: 'block', ...M, fontSize: '0.82rem', fontWeight: 600, color: active ? '#2d4a00' : '#1a1a1a', lineHeight: 1.35, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {pin.officename}
                      </span>
                      <span style={{ display: 'block', ...M, fontSize: '0.67rem', color: '#999', marginTop: 1 }}>
                        {pin.district} · {pin.statename}
                      </span>
                    </span>

                    {active && (
                      <svg style={{ flexShrink: 0 }} width="15" height="15" viewBox="0 0 24 24"
                        fill="none" stroke="#92A31F" strokeWidth="2.8"
                        strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 6L9 17l-5-5" />
                      </svg>
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* Footer hint */}
          <div style={{
            padding: '8px 14px', borderTop: '1px solid #f0f0f0',
            background: '#fafafa',
            display: 'flex', alignItems: 'center', gap: 6,
            flexShrink: 0,
          }}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
              stroke="#bbb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span style={{ ...M, fontSize: '0.65rem', color: '#bbb' }}>
              {search
                ? `${filtered.length} result${filtered.length !== 1 ? 's' : ''} for "${search}"`
                : `${filtered.length} areas shown · type to filter`}
            </span>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
