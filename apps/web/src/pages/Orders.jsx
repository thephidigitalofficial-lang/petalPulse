import { useState, useEffect, useCallback } from 'react';
import { Eye, Trash2, Search, X } from 'lucide-react';
import * as ordersApi from '../api/orders';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import Table from '../components/ui/Table';
import Pagination from '../components/ui/Pagination';

const ORDER_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
const PAYMENT_STATUSES = ['pending', 'paid', 'failed', 'refunded'];
const LIMIT = 20;

function orderStatusBadge(status) {
  const map = {
    pending: 'warning',
    processing: 'info',
    shipped: 'info',
    delivered: 'success',
    cancelled: 'danger',
  };
  return <Badge variant={map[status] ?? 'default'}>{status}</Badge>;
}

function paymentBadge(status) {
  const map = {
    pending: 'warning',
    paid: 'success',
    failed: 'danger',
    refunded: 'default',
  };
  return <Badge variant={map[status] ?? 'default'}>{status}</Badge>;
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

const selectClass =
  'rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent hover:border-gray-400 transition-colors';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [searchInput, setSearchInput] = useState('');
  const [params, setParams] = useState({
    page: 1,
    search: '',
    status: '',
    paymentStatus: '',
    dateFrom: '',
    dateTo: '',
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [editStatus, setEditStatus] = useState('');
  const [editPayment, setEditPayment] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [saveError, setSaveError] = useState('');

  const fetchOrders = useCallback(async (query) => {
    setLoading(true);
    setError(null);
    try {
      const clean = Object.fromEntries(Object.entries(query).filter(([, v]) => v !== ''));
      const data = await ordersApi.getAll({ limit: LIMIT, ...clean });
      setOrders(data.orders ?? []);
      setTotal(data.total ?? 0);
      setTotalPages(data.totalPages ?? 1);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Debounce search input → params update
  useEffect(() => {
    const timer = setTimeout(() => {
      setParams(prev => ({ ...prev, page: 1, search: searchInput }));
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Fetch whenever params change
  useEffect(() => {
    fetchOrders(params);
  }, [params, fetchOrders]);

  function handleFilter(key, value) {
    setParams(prev => ({ ...prev, page: 1, [key]: value }));
  }

  function handlePageChange(p) {
    setParams(prev => ({ ...prev, page: p }));
  }

  function clearFilters() {
    setSearchInput('');
    setParams({ page: 1, search: '', status: '', paymentStatus: '', dateFrom: '', dateTo: '' });
  }

  const hasActiveFilters =
    searchInput || params.status || params.paymentStatus || params.dateFrom || params.dateTo;

  function openView(order) {
    setSelected(order);
    setEditStatus(order.status ?? 'pending');
    setEditPayment(order.paymentStatus ?? 'pending');
    setSaveError('');
    setModalOpen(true);
  }

  async function handleSave() {
    setSaving(true);
    setSaveError('');
    try {
      const updated = await ordersApi.update(selected._id, {
        status: editStatus,
        paymentStatus: editPayment,
      });
      setOrders(prev => prev.map(o => (o._id === selected._id ? updated : o)));
      setModalOpen(false);
    } catch (err) {
      setSaveError(err.response?.data?.message ?? err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    setDeleteId(id);
    try {
      await ordersApi.remove(id);
      setOrders(prev => prev.filter(o => o._id !== id));
      setTotal(prev => prev - 1);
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
          #{row._id?.slice(0, 8)}
        </code>
      ),
    },
    {
      key: 'customer',
      label: 'Customer',
      render: (row) => (
        <div>
          <p className="font-medium text-gray-900 text-sm">
            {row.user?.name ?? row.customerName ?? '—'}
          </p>
          <p className="text-xs text-gray-400">{row.user?.email ?? ''}</p>
        </div>
      ),
    },
    {
      key: 'total',
      label: 'Total',
      render: (row) => (
        <span className="font-semibold text-gray-800">
          ${parseFloat(row.total ?? row.totalAmount ?? 0).toFixed(2)}
        </span>
      ),
    },
    {
      key: 'addOns',
      label: 'Add-ons',
      render: (row) => {
        const addOns = row.addOns ?? [];
        if (!addOns.length) return <span className="text-gray-400 text-sm">—</span>;
        return (
          <div className="flex flex-wrap gap-1">
            {addOns.slice(0, 2).map((a, i) => (
              <span
                key={i}
                className="inline-block bg-emerald-50 text-emerald-700 text-xs px-2 py-0.5 rounded-full"
              >
                {a.name ?? a.addOn?.name ?? '—'}
              </span>
            ))}
            {addOns.length > 2 && (
              <span className="inline-block bg-gray-100 text-gray-500 text-xs px-2 py-0.5 rounded-full">
                +{addOns.length - 2}
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => orderStatusBadge(row.status),
    },
    {
      key: 'paymentStatus',
      label: 'Payment',
      render: (row) => paymentBadge(row.paymentStatus),
    },
    {
      key: 'createdAt',
      label: 'Date',
      render: (row) => (
        <span className="text-gray-500 text-sm">{formatDate(row.createdAt)}</span>
      ),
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
          <h2 className="text-2xl font-bold text-gray-900">Orders</h2>
          <p className="text-sm text-gray-500 mt-0.5">{total} total orders</p>
        </div>
      </div>

      {/* Filter bar */}
      <div className="bg-white border border-gray-200 rounded-xl p-4">
        <div className="flex flex-wrap gap-3 items-end">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search customer name or email..."
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              className={`w-full pl-9 ${selectClass}`}
            />
          </div>

          {/* Order status */}
          <select
            value={params.status}
            onChange={e => handleFilter('status', e.target.value)}
            className={selectClass}
          >
            <option value="">All statuses</option>
            {ORDER_STATUSES.map(s => (
              <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
            ))}
          </select>

          {/* Payment status */}
          <select
            value={params.paymentStatus}
            onChange={e => handleFilter('paymentStatus', e.target.value)}
            className={selectClass}
          >
            <option value="">All payments</option>
            {PAYMENT_STATUSES.map(s => (
              <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
            ))}
          </select>

          {/* Date from */}
          <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-500 font-medium">From</label>
            <input
              type="date"
              value={params.dateFrom}
              onChange={e => handleFilter('dateFrom', e.target.value)}
              className={selectClass}
            />
          </div>

          {/* Date to */}
          <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-500 font-medium">To</label>
            <input
              type="date"
              value={params.dateTo}
              onChange={e => handleFilter('dateTo', e.target.value)}
              className={selectClass}
            />
          </div>

          {/* Clear */}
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

      <Table columns={columns} data={orders} loading={loading} />

      <Pagination
        page={params.page}
        totalPages={totalPages}
        total={total}
        limit={LIMIT}
        onPageChange={handlePageChange}
        label="orders"
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`Order #${selected?._id?.slice(0, 8) ?? ''}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Close</Button>
            <Button loading={saving} onClick={handleSave}>Save Changes</Button>
          </>
        }
      >
        {selected && (
          <div className="space-y-5">
            {saveError && (
              <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{saveError}</p>
            )}

            {/* Customer info */}
            <div className="bg-gray-50 rounded-xl p-4 space-y-2">
              <h3 className="text-sm font-semibold text-gray-700">Customer</h3>
              <p className="text-sm text-gray-900">{selected.user?.name ?? selected.customerName ?? '—'}</p>
              <p className="text-xs text-gray-400">{selected.user?.email ?? '—'}</p>
            </div>

            {/* Product */}
            {selected.product && (
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-2">Product</h3>
                <div className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2">
                  <div>
                    <p className="text-sm font-medium text-gray-800">
                      {selected.product?.name ?? '—'}
                    </p>
                    {selected.variantName && (
                      <p className="text-xs text-gray-400">{selected.variantName}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-800">
                      ₹{parseFloat(selected.unitPrice ?? 0).toFixed(2)}
                    </p>
                    <p className="text-xs text-gray-400">×{selected.quantity ?? 1}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Add-ons */}
            {selected.addOns?.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-2">Add-ons</h3>
                <div className="space-y-2">
                  {selected.addOns.map((a, i) => (
                    <div key={i} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2">
                      <p className="text-sm font-medium text-gray-800">
                        {a.name ?? a.addOn?.name ?? '—'}
                      </p>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-gray-800">
                          ₹{parseFloat(a.unitPrice ?? 0).toFixed(2)}
                        </p>
                        <p className="text-xs text-gray-400">×{a.quantity ?? 1}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Delivery slot */}
            {selected.slot?.date && (
              <div className="bg-gray-50 rounded-xl p-4 space-y-1">
                <h3 className="text-sm font-semibold text-gray-700">Delivery Slot</h3>
                <p className="text-sm text-gray-800">
                  {selected.slot.date}{selected.slot.time ? ` · ${selected.slot.time}` : ''}
                </p>
              </div>
            )}

            {/* Shipping address */}
            {selected.shippingAddress?.street && (
              <div className="bg-gray-50 rounded-xl p-4 space-y-1">
                <h3 className="text-sm font-semibold text-gray-700">Delivery Address</h3>
                <p className="text-sm text-gray-800">
                  {selected.shippingAddress.name} · {selected.shippingAddress.phone}
                </p>
                <p className="text-sm text-gray-500">
                  {selected.shippingAddress.street}, {selected.shippingAddress.city},{' '}
                  {selected.shippingAddress.state} {selected.shippingAddress.zipCode}
                </p>
              </div>
            )}

            {/* Occasion & Special Note */}
            {(selected.occasion || selected.notes) && (
              <div className="bg-gray-50 rounded-xl p-4 space-y-2">
                <h3 className="text-sm font-semibold text-gray-700">Occasion & Message</h3>
                {selected.occasion && (
                  <p className="text-sm text-gray-800">
                    <span className="font-medium text-gray-500 mr-1">Occasion:</span>
                    {selected.occasion}
                  </p>
                )}
                {selected.notes && (
                  <p className="text-sm text-gray-800">
                    <span className="font-medium text-gray-500 mr-1">Note:</span>
                    {selected.notes}
                  </p>
                )}
              </div>
            )}

            {/* Group ID */}
            {selected.groupId && (
              <p className="text-xs text-gray-400">
                Session: <code className="bg-gray-100 px-1 rounded">{selected.groupId}</code>
              </p>
            )}

            {/* Total */}
            <div className="flex items-center justify-between py-2 border-t border-gray-100">
              <span className="font-semibold text-gray-700">Total</span>
              <span className="font-bold text-xl text-gray-900">
                ${parseFloat(selected.total ?? selected.totalAmount ?? 0).toFixed(2)}
              </span>
            </div>

            {/* Status dropdowns */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">Order Status</label>
                <select
                  value={editStatus}
                  onChange={e => setEditStatus(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white"
                >
                  {ORDER_STATUSES.map(s => (
                    <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">Payment Status</label>
                <select
                  value={editPayment}
                  onChange={e => setEditPayment(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white"
                >
                  {PAYMENT_STATUSES.map(s => (
                    <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
