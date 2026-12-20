import { useState, useEffect, useRef } from 'react';
import { ChevronDown, Check, X } from 'lucide-react';
import { buildTree, flattenWithDepth, getDescendantIds } from '../../utils/categoryTree';

/**
 * A dropdown that renders categories as an indented tree.
 *
 * Props:
 *   categories  – flat array from the API
 *   value       – single mode: string id or ''; multiple mode: string[] of ids
 *   onChange    – single mode: (id: string) => void; multiple mode: (ids: string[]) => void
 *   excludeId   – category _id to hide (+ its descendants)
 *   placeholder – button label when nothing is selected
 *   nullable    – show a "No category" option (default true, ignored in multiple mode)
 *   multiple    – enable multi-select mode (default false)
 */
export default function CategorySelect({
  categories = [],
  value = '',
  onChange,
  excludeId = null,
  placeholder = 'Select category',
  nullable = true,
  multiple = false,
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const excludedIds = excludeId
    ? new Set([excludeId.toString(), ...getDescendantIds(categories, excludeId)])
    : new Set();

  const visible = flattenWithDepth(buildTree(categories)).filter(
    c => !excludedIds.has(c._id?.toString())
  );

  // Normalise value to a Set of strings for multi mode
  const selectedIds = multiple
    ? new Set((Array.isArray(value) ? value : []).map(String))
    : null;

  const selectedSingle = !multiple
    ? categories.find(c => c._id?.toString() === value?.toString())
    : null;

  const toggleMulti = (id) => {
    const sid = String(id);
    const next = new Set(selectedIds);
    if (next.has(sid)) next.delete(sid);
    else next.add(sid);
    onChange([...next]);
  };

  const select = (id) => {
    if (multiple) {
      toggleMulti(id);
    } else {
      onChange(id);
      setOpen(false);
    }
  };

  const clearAll = (e) => {
    e.stopPropagation();
    onChange([]);
  };

  const removeOne = (e, id) => {
    e.stopPropagation();
    const next = [...selectedIds].filter(s => s !== String(id));
    onChange(next);
  };

  // Button label for multi mode
  const multiLabel = () => {
    if (!selectedIds || selectedIds.size === 0) return null;
    if (selectedIds.size <= 2) {
      return [...selectedIds]
        .map(id => categories.find(c => c._id?.toString() === id)?.name)
        .filter(Boolean)
        .join(', ');
    }
    return `${selectedIds.size} categories selected`;
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-colors min-h-[38px]"
      >
        {multiple ? (
          <span className={selectedIds.size > 0 ? 'text-gray-900 truncate' : 'text-gray-400'}>
            {multiLabel() || placeholder}
          </span>
        ) : (
          <span className={selectedSingle ? 'text-gray-900' : 'text-gray-400'}>
            {selectedSingle ? selectedSingle.name : placeholder}
          </span>
        )}
        <div className="flex items-center gap-1 flex-shrink-0">
          {multiple && selectedIds.size > 0 && (
            <span
              role="button"
              tabIndex={0}
              onKeyDown={e => e.key === 'Enter' && clearAll(e)}
              onClick={clearAll}
              className="p-0.5 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </span>
          )}
          <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
        </div>
      </button>

      {/* Selected tags for multi mode */}
      {multiple && selectedIds.size > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-1.5">
          {[...selectedIds].map(id => {
            const cat = categories.find(c => c._id?.toString() === id);
            if (!cat) return null;
            return (
              <span
                key={id}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-xs font-medium border border-emerald-200"
              >
                {cat.name}
                <button
                  type="button"
                  onClick={e => removeOne(e, id)}
                  className="hover:text-emerald-900 transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            );
          })}
        </div>
      )}

      {open && (
        <div className="absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-xl shadow-lg max-h-64 overflow-y-auto">
          {!multiple && nullable && (
            <button
              type="button"
              onClick={() => select('')}
              className={`w-full text-left px-3 py-2.5 text-sm flex items-center justify-between border-b border-gray-100 transition-colors ${
                !value ? 'bg-gray-50 text-gray-500' : 'text-gray-400 hover:bg-gray-50'
              }`}
            >
              <span>— None —</span>
              {!value && <Check className="w-3.5 h-3.5 text-emerald-600" />}
            </button>
          )}

          {visible.length === 0 && (
            <p className="px-3 py-4 text-sm text-gray-400 text-center">No categories yet</p>
          )}

          {visible.map(cat => {
            const isSelected = multiple
              ? selectedIds.has(cat._id?.toString())
              : cat._id?.toString() === value?.toString();
            return (
              <button
                key={cat._id}
                type="button"
                onClick={() => select(cat._id)}
                style={{ paddingLeft: `${12 + cat.depth * 20}px` }}
                className={`w-full text-left py-2.5 pr-3 text-sm flex items-center justify-between gap-2 transition-colors ${
                  isSelected
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <span className="flex items-center gap-1.5 min-w-0">
                  {cat.depth > 0 && (
                    <span className="text-gray-300 select-none flex-shrink-0">{'└'}</span>
                  )}
                  <span className="truncate">{cat.name}</span>
                </span>
                {isSelected && <Check className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
