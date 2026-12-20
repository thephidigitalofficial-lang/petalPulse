import { useState, useEffect, useCallback } from 'react';
import { Eye, Trash2, Search, X, CheckCircle, XCircle, RotateCcw } from 'lucide-react';
import * as refundsApi from '../api/refunds';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import Table from '../components/ui/Table';
import Pagination from '../components/ui/Pagination';

const REFUND_STATUSES = ['pending', 'approved', 'rejected', 'processed'];
const REFUND_TYPES = ['refund', 'return'];
const LIMIT = 20;

const REASON_LABELS = {
  damaged: 'Item arrived damaged',
  wrong_item: 'Wrong item delivered',
  not_delivered: 'Item not received',
  quality_issue: 'Poor quality',
  changed_mind: 'Changed my mind',
  other: 'Other',
};

function statusBadge(status) {
  const map = { pending: 'warning', approved: 'success', rejected: 'danger', processed: 'info' };
  return <Badge variant={map[status] ?? 'default'}>{status}</Badge>;
}

function typeBadge(type) {
  return <Badge variant={type === 'return' ? 'info' : 'default'}>{type}</Badge>;
}

function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

const selectClass =
  'rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent hover:border-gray-400 transition-colors';

export default function Refunds() {
  const [refunds, setRefunds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [searchInput, setSearchInput] = useState('');
  const [params, setParams] = useState({
    page: 1,
    search: '',
    status: '',
    type: '',
    dateFrom: '',
    dateTo: '',
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [editStatus, setEditStatus] = useState('');
  const [editNote, setEditNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [deleteId, setDeleteId] = useState(null);

  const fetchRefunds = useCallback(async (query) => {
    setLoading(true);
    setError(null);
    try {
      const clean = Object.fromEntries(Object.entries(query).filter(([, v]) => v !== ''));
      const data = await refundsApi.getAll({ limit: LIMIT, ...clean });
      setRefunds(data.refunds ?? []);
      setTotal(data.total ?? 0);
      setTotalPages(data.totalPages ?? 1);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setParams(prev => ({ ...prev, page: 1, search: searchInput }));
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => { fetchRefunds(params); }, [params, fetchRefunds]);

  function handleFilter(key, value) {
    setParams(prev => ({ ...prev, page: 1, [key]: value }));
  }

  function clearFilters() {
    setSearchInput('');
    setParams({ page: 1, search: '', status: '', type: '', dateFrom: '', dateTo: '' });
  }

  const hasActiveFilters = searchInput || params.status || params.type || params.dateFrom || params.dateTo;

  function openView(row) {
    setSelected(row);
    setEditStatus(row.refund?.status ?? 'pending');
    setEditNote(row.refund?.adminNote ?? '');
    setSaveError('');
    setModalOpen(true);
  }

  async function handleSave() {
    setSaving(true);
    setSaveError('');
    try {
      const updated = await refundsApi.updateStatus(selected._id, {
        status: editStatus,
        adminNote: editNote,
      });
      setRefunds(prev => prev.map(r => (r._id === selected._id ? updated : r)));
      setSelected(updated);
      setSaveError('');
    } catch (err) {
      setSaveError(err.response?.data?.message ?? err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleQuickAction(action) {
    setSaving(true);
    setSaveError('');
    try {
      const updated = await refundsApi.updateStatus(selected._id, {
        status: action,
        adminNote: editNote,
      });
      setRefunds(prev => prev.map(r => (r._id === selected._id ? updated : r)));
      setSelected(updated);
      setEditStatus(updated.refund?.status ?? action);
    } catch (err) {
      setSaveError(err.response?.data?.message ?? err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    setDeleteId(id);
    try {
      await refundsApi.remove(id);
      setRefunds(prev => prev.filter(r => r._id !== id));
      setTotal(prev => prev - 1);
      if (modalOpen && selected?._id === id) setModalOpen(false);
    } catch (err) {
      alert('Delete failed: ' + (err.response?.data?.message ?? err.message));
    } finally {
      setDeleteId(null);
    }
  }

  const columns = [
    {
      key: '_id',
      label: 'Order ID',
      render: (row) => (
        <code className="text-xs bg-gray-100 px-1.5 py-0.5 rounded text-gray-700">
          #{row._id?.slice(-8)}
        </code>
      ),
    },
    {
      key: 'customer',
      label: 'Customer',
      render: (row) => (
        <div>
          <p className="font-medium text-gray-900 text-sm">{row.user?.name ?? '—'}</p>
          <p className="text-xs text-gray-400">{row.user?.email ?? ''}</p>
        </div>
      ),
    },
    {
      key: 'product',
      label: 'Product',
      render: (row) => (
        <div>
          <p className="text-sm text-gray-800 font-medium">{row.product?.name ?? '—'}</p>
          <p className="text-xs text-gray-400">₹{parseFloat(row.totalAmount ?? 0).toFixed(2)}</p>
        </div>
      ),
    },
    {
      key: 'type',
      label: 'Type',
      render: (row) => typeBadge(row.refund?.type),
    },
    {
      key: 'reason',
      label: 'Reason',
      render: (row) => (
        <span className="text-sm text-gray-600">{REASON_LABELS[row.refund?.reason] ?? row.refund?.reason}</span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => statusBadge(row.refund?.status),
    },
    {
      key: 'requestedAt',
      label: 'Requested',
      render: (row) => <span className="text-gray-500 text-sm">{formatDate(row.refund?.requestedAt)}</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" icon={Eye} onClick={() => openView(row)} />
          <Button
            variant="ghost"
            size="sm"
            icon={Trash2}
            loading={deleteId === row._id}
            onClick={() => handleDelete(row._id)}
            className="text-red-500 hover:bg-red-50"
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Refunds & Returns</h2>
          <p className="text-sm text-gray-500 mt-0.5">{total} total requests</p>
        </div>
      </div>

      {/* Filter bar */}
      <div className="bg-white border border-gray-200 rounded-xl p-4">
        <div className="flex flex-wrap gap-3 items-end">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search customer name or email…"
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              className={`w-full pl-9 ${selectClass}`}
            />
          </div>

          <select value={params.status} onChange={e => handleFilter('status', e.target.value)} className={selectClass}>
            <option value="">All statuses</option>
            {REFUND_STATUSES.map(s => (
              <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
            ))}
          </select>

          <select value={params.type} onChange={e => handleFilter('type', e.target.value)} className={selectClass}>
            <option value="">All types</option>
            {REFUND_TYPES.map(t => (
              <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
            ))}
          </select>

          <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-500 font-medium">From</label>
            <input
              type="date"
              value={params.dateFrom}
              onChange={e => handleFilter('dateFrom', e.target.value)}
              className={selectClass}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-500 font-medium">To</label>
            <input
              type="date"
              value={params.dateTo}
              onChange={e => handleFilter('dateTo', e.target.value)}
              className={selectClass}
            />
          </div>

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors px-2 py-2"
            >
              <X className="w-4 h-4" />
              Clear
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          Error: {error}
        </div>
      )}

      <Table columns={columns} data={refunds} loading={loading} />

      <Pagination
        page={params.page}
        totalPages={totalPages}
        total={total}
        limit={LIMIT}
        onPageChange={p => setParams(prev => ({ ...prev, page: p }))}
        label="requests"
      />

      {/* Detail Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`Refund Request — Order #${selected?._id?.slice(-8) ?? ''}`}
        footer={
          <div className="flex items-center gap-2 w-full">
            <Button
              variant="danger"
              icon={Trash2}
              size="sm"
              loading={deleteId === selected?._id}
              onClick={() => handleDelete(selected?._id)}
            >
              Delete
            </Button>
            <div className="flex-1" />
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Close</Button>
            <Button loading={saving} onClick={handleSave}>Save Note & Status</Button>
          </div>
        }
      >
        {selected && (
          <div className="space-y-5">
            {saveError && (
              <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{saveError}</p>
            )}

            {/* Customer */}
            <div className="bg-gray-50 rounded-xl p-4 space-y-1">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Customer</h3>
              <p className="text-sm font-semibold text-gray-900">{selected.user?.name ?? '—'}</p>
              <p className="text-xs text-gray-400">{selected.user?.email ?? '—'}</p>
              {selected.user?.phone && <p className="text-xs text-gray-400">{selected.user.phone}</p>}
            </div>

            {/* Order info */}
            <div className="bg-gray-50 rounded-xl p-4 space-y-2">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Order</h3>
              <div className="flex items-center gap-3">
                {selected.product?.images?.[0] && (
                  <img
                    src={selected.product.images[0]}
                    alt=""
                    className="w-12 h-12 rounded-lg object-contain bg-white border border-gray-100"
                  />
                )}
                <div>
                  <p className="text-sm font-semibold text-gray-900">{selected.product?.name ?? '—'}</p>
                  <p className="text-xs text-gray-400">₹{parseFloat(selected.totalAmount ?? 0).toFixed(2)}</p>
                  {selected.slot?.date && (
                    <p className="text-xs text-gray-400">Delivery: {selected.slot.date}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Refund details */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Type</p>
                {typeBadge(selected.refund?.type)}
              </div>
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Current Status</p>
                {statusBadge(selected.refund?.status)}
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 space-y-1">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Reason</p>
              <p className="text-sm text-gray-800">{REASON_LABELS[selected.refund?.reason] ?? selected.refund?.reason}</p>
              {selected.refund?.description && (
                <p className="text-sm text-gray-500 italic mt-1">{selected.refund.description}</p>
              )}
            </div>

            {selected.refund?.resolvedAt && (
              <p className="text-xs text-gray-400">Resolved: {formatDate(selected.refund.resolvedAt)}</p>
            )}

            {/* Proof images */}
            {selected.refund?.proofImages?.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Proof Photos</p>
                <div className="grid grid-cols-4 gap-2">
                  {selected.refund.proofImages.map((url, i) => (
                    <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="block aspect-square rounded-lg overflow-hidden border border-gray-100 hover:opacity-80 transition-opacity">
                      <img src={url} alt={`Proof ${i + 1}`} className="w-full h-full object-cover" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Quick actions */}
            {selected.refund?.status === 'pending' && (
              <div className="flex gap-2">
                <button
                  onClick={() => handleQuickAction('approved')}
                  disabled={saving}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-emerald-50 text-emerald-700 text-sm font-semibold border border-emerald-200 hover:bg-emerald-100 transition-colors disabled:opacity-50"
                >
                  <CheckCircle className="w-4 h-4" />
                  Approve
                </button>
                <button
                  onClick={() => handleQuickAction('rejected')}
                  disabled={saving}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-red-50 text-red-700 text-sm font-semibold border border-red-200 hover:bg-red-100 transition-colors disabled:opacity-50"
                >
                  <XCircle className="w-4 h-4" />
                  Reject
                </button>
              </div>
            )}
            {selected.refund?.status === 'approved' && (
              <button
                onClick={() => handleQuickAction('processed')}
                disabled={saving}
                className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-blue-50 text-blue-700 text-sm font-semibold border border-blue-200 hover:bg-blue-100 transition-colors disabled:opacity-50"
              >
                <RotateCcw className="w-4 h-4" />
                Mark as Processed
              </button>
            )}

            {/* Admin controls */}
            <div className="space-y-3 border-t border-gray-100 pt-4">
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">Update Status</label>
                <select
                  value={editStatus}
                  onChange={e => setEditStatus(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white"
                >
                  {REFUND_STATUSES.map(s => (
                    <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">Admin Note</label>
                <textarea
                  value={editNote}
                  onChange={e => setEditNote(e.target.value)}
                  rows={3}
                  placeholder="Add a note for the customer or for internal tracking…"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
                />
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
