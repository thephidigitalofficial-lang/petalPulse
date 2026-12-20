import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight, Percent, IndianRupee } from 'lucide-react';
import { getCharges, createCharge, updateCharge, deleteCharge } from '../api/paymentConfig';

const EMPTY_FORM = { label: '', type: 'percentage', value: '', isActive: true, order: 0 };

export default function PaymentConfig() {
  const [charges, setCharges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getCharges();
      setCharges(data);
    } catch {
      setError('Failed to load charges');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (charge) => {
    setEditing(charge);
    setForm({
      label: charge.label,
      type: charge.type,
      value: charge.value,
      isActive: charge.isActive,
      order: charge.order,
    });
    setError('');
    setModalOpen(true);
  };

  const closeModal = () => { setModalOpen(false); setEditing(null); setError(''); };

  const handleSave = async () => {
    if (!form.label.trim()) { setError('Label is required'); return; }
    if (form.value === '' || isNaN(Number(form.value)) || Number(form.value) < 0) {
      setError('Enter a valid value (≥ 0)');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const payload = { ...form, value: Number(form.value), order: Number(form.order) || 0 };
      if (editing) {
        const updated = await updateCharge(editing._id, payload);
        setCharges((prev) => prev.map((c) => (c._id === updated._id ? updated : c)));
      } else {
        const created = await createCharge(payload);
        setCharges((prev) => [...prev, created]);
      }
      closeModal();
    } catch {
      setError('Save failed. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (charge) => {
    try {
      const updated = await updateCharge(charge._id, { isActive: !charge.isActive });
      setCharges((prev) => prev.map((c) => (c._id === updated._id ? updated : c)));
    } catch {
      setError('Toggle failed');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteCharge(deleteId);
      setCharges((prev) => prev.filter((c) => c._id !== deleteId));
    } catch {
      setError('Delete failed');
    } finally {
      setDeleteId(null);
    }
  };

  const fmt = (charge) =>
    charge.type === 'percentage' ? `${charge.value}%` : `₹${Number(charge.value).toLocaleString('en-IN')}`;

  return (
    <div className=" w-full mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payment Charges</h1>
          <p className="text-sm text-gray-500 mt-0.5">Configure GST, delivery fees, and other charges shown at checkout</p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Charge
        </button>
      </div>

      {error && !modalOpen && (
        <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>
      )}

      {loading ? (
        <div className="text-center py-20 text-gray-400 text-sm">Loading…</div>
      ) : charges.length === 0 ? (
        <div className="text-center py-20">
          <IndianRupee className="w-10 h-10 mx-auto text-gray-200 mb-3" />
          <p className="text-gray-400 text-sm">No charges configured yet.</p>
          <button
            onClick={openAdd}
            className="mt-4 text-emerald-600 text-sm font-medium hover:underline"
          >
            Add your first charge
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-5 py-3 font-semibold text-gray-600">Label</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">Type</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">Value</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">Order</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">Status</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {charges.map((charge, i) => (
                <tr
                  key={charge._id}
                  className={`border-b border-gray-50 ${i % 2 === 0 ? '' : 'bg-gray-50/40'}`}
                >
                  <td className="px-5 py-3 font-medium text-gray-900">{charge.label}</td>
                  <td className="px-5 py-3">
                    <span className="inline-flex items-center gap-1 text-gray-500">
                      {charge.type === 'percentage' ? (
                        <><Percent className="w-3.5 h-3.5" /> Percentage</>
                      ) : (
                        <><IndianRupee className="w-3.5 h-3.5" /> Fixed</>
                      )}
                    </span>
                  </td>
                  <td className="px-5 py-3 font-semibold text-gray-800">{fmt(charge)}</td>
                  <td className="px-5 py-3 text-gray-500">{charge.order}</td>
                  <td className="px-5 py-3">
                    <button
                      onClick={() => handleToggle(charge)}
                      className="flex items-center gap-1.5 text-xs font-medium"
                    >
                      {charge.isActive ? (
                        <>
                          <ToggleRight className="w-5 h-5 text-emerald-500" />
                          <span className="text-emerald-600">Active</span>
                        </>
                      ) : (
                        <>
                          <ToggleLeft className="w-5 h-5 text-gray-300" />
                          <span className="text-gray-400">Inactive</span>
                        </>
                      )}
                    </button>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2 justify-end">
                      <button
                        onClick={() => openEdit(charge)}
                        className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-md transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteId(charge._id)}
                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={closeModal} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-5">
              {editing ? 'Edit Charge' : 'Add Charge'}
            </h2>

            {error && (
              <div className="mb-4 px-3 py-2.5 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Label</label>
                <input
                  type="text"
                  placeholder="e.g. GST, Delivery Charges"
                  value={form.label}
                  onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Type</label>
                <div className="grid grid-cols-2 gap-2">
                  {['percentage', 'fixed'].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, type: t }))}
                      className={`flex items-center justify-center gap-2 py-2.5 rounded-lg border text-sm font-medium transition-colors ${form.type === t
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                        : 'border-gray-200 text-gray-500 hover:border-gray-300'
                        }`}
                    >
                      {t === 'percentage' ? <Percent className="w-4 h-4" /> : <IndianRupee className="w-4 h-4" />}
                      {t === 'percentage' ? 'Percentage' : 'Fixed (₹)'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
                  Value {form.type === 'percentage' ? '(%)' : '(₹)'}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none">
                    {form.type === 'percentage' ? '%' : '₹'}
                  </span>
                  <input
                    type="number"
                    min="0"
                    step={form.type === 'percentage' ? '0.01' : '1'}
                    placeholder={form.type === 'percentage' ? '18' : '50'}
                    value={form.value}
                    onChange={(e) => setForm((f) => ({ ...f, value: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg pl-8 pr-3 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Display Order</label>
                <input
                  type="number"
                  min="0"
                  placeholder="0"
                  value={form.order}
                  onChange={(e) => setForm((f) => ({ ...f, order: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>

              <label className="flex items-center gap-3 cursor-pointer select-none">
                <div
                  onClick={() => setForm((f) => ({ ...f, isActive: !f.isActive }))}
                  className={`relative w-10 h-6 rounded-full transition-colors ${form.isActive ? 'bg-emerald-500' : 'bg-gray-200'}`}
                >
                  <span
                    className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.isActive ? 'translate-x-5' : 'translate-x-1'}`}
                  />
                </div>
                <span className="text-sm text-gray-700 font-medium">Active</span>
              </label>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={closeModal}
                className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors disabled:opacity-60"
              >
                {saving ? 'Saving…' : editing ? 'Update' : 'Add'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDeleteId(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-6">
            <h3 className="text-base font-bold text-gray-900 mb-2">Delete charge?</h3>
            <p className="text-sm text-gray-500 mb-6">This will remove the charge from checkout. This cannot be undone.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 py-2.5 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
