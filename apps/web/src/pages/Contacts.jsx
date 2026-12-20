import { useState, useEffect, useCallback } from 'react';
import { Trash2, Eye, Search, X, Mail } from 'lucide-react';
import * as contactsApi from '../api/contacts';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Table from '../components/ui/Table';
import Modal from '../components/ui/Modal';
import Pagination from '../components/ui/Pagination';

const LIMIT = 20;

function statusBadge(status) {
  return <Badge variant={status === 'unread' ? 'warning' : 'default'}>{status}</Badge>;
}

function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function Contacts() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [searchInput, setSearchInput] = useState('');
  const [params, setParams] = useState({ page: 1, search: '', status: '' });

  const [selected, setSelected] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [markingId, setMarkingId] = useState(null);

  const fetchContacts = useCallback(async (query) => {
    setLoading(true);
    setError(null);
    try {
      const clean = Object.fromEntries(Object.entries(query).filter(([, v]) => v !== ''));
      const data = await contactsApi.getAll({ limit: LIMIT, ...clean });
      setContacts(data.contacts ?? []);
      setTotal(data.total ?? 0);
      setTotalPages(data.totalPages ?? 1);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchContacts(params); }, [params, fetchContacts]);

  function setParam(key, value) {
    setParams(p => ({ ...p, [key]: value, page: 1 }));
  }

  function handleSearch(e) {
    e.preventDefault();
    setParam('search', searchInput.trim());
  }

  function clearSearch() {
    setSearchInput('');
    setParam('search', '');
  }

  async function handleMarkRead(contact) {
    if (contact.status === 'read') return;
    setMarkingId(contact._id);
    try {
      const updated = await contactsApi.updateStatus(contact._id, 'read');
      setContacts(cs => cs.map(c => c._id === updated._id ? updated : c));
    } catch {
      // ignore
    } finally {
      setMarkingId(null);
    }
  }

  function openView(contact) {
    setSelected(contact);
    setModalOpen(true);
    if (contact.status === 'unread') handleMarkRead(contact);
  }

  async function handleDelete(id) {
    setDeleteId(id);
    try {
      await contactsApi.remove(id);
      setContacts(cs => cs.filter(c => c._id !== id));
      setTotal(t => t - 1);
      if (modalOpen && selected?._id === id) setModalOpen(false);
    } catch (e) {
      alert('Delete failed: ' + e.message);
    } finally {
      setDeleteId(null);
    }
  }

  const columns = [
    {
      key: 'name',
      label: 'Name',
      render: (row) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-semibold text-emerald-700">{(row.name ?? '?')[0].toUpperCase()}</span>
          </div>
          <span className="font-medium text-gray-900">{row.name}</span>
        </div>
      ),
    },
    { key: 'email', label: 'Email', render: (row) => <span className="text-gray-600 text-sm">{row.email}</span> },
    {
      key: 'subject',
      label: 'Subject',
      render: (row) => <span className="text-gray-600 text-sm">{row.subject || <span className="text-gray-400 italic">No subject</span>}</span>,
    },
    { key: 'status', label: 'Status', render: (row) => statusBadge(row.status) },
    { key: 'createdAt', label: 'Date', render: (row) => <span className="text-gray-500 text-sm">{formatDate(row.createdAt)}</span> },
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
          <h2 className="text-2xl font-bold text-gray-900">Contact Messages</h2>
          <p className="text-sm text-gray-500 mt-0.5">{total} total messages</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <form onSubmit={handleSearch} className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              placeholder="Search name, email, subject…"
              className="pl-9 pr-4 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent w-64"
            />
          </div>
          {params.search && (
            <button type="button" onClick={clearSearch} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100">
              <X className="w-4 h-4" />
            </button>
          )}
          <Button type="submit" variant="secondary" size="sm">Search</Button>
        </form>

        <select
          value={params.status}
          onChange={e => setParam('status', e.target.value)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
        >
          <option value="">All statuses</option>
          <option value="unread">Unread</option>
          <option value="read">Read</option>
        </select>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          Error: {error}
        </div>
      )}

      <Table columns={columns} data={contacts} loading={loading} />

      <Pagination
        page={params.page}
        totalPages={totalPages}
        total={total}
        limit={LIMIT}
        onPageChange={p => setParams(prev => ({ ...prev, page: p }))}
        label="messages"
      />

      {/* View Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Contact Message"
        footer={
          <div className="flex gap-2">
            <Button
              variant="danger"
              icon={Trash2}
              loading={deleteId === selected?._id}
              onClick={() => handleDelete(selected?._id)}
            >
              Delete
            </Button>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Close</Button>
          </div>
        }
      >
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">From</p>
                <p className="font-medium text-gray-900">{selected.name}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Email</p>
                <a href={`mailto:${selected.email}`} className="text-emerald-600 hover:underline">{selected.email}</a>
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Subject</p>
              <p className="text-gray-700">{selected.subject || <span className="italic text-gray-400">No subject</span>}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Message</p>
              <p className="text-gray-700 whitespace-pre-wrap bg-gray-50 rounded-lg px-4 py-3 border border-gray-100">{selected.message}</p>
            </div>
            <div className="flex items-center justify-between text-xs text-gray-400">
              <span>{formatDate(selected.createdAt)}</span>
              {statusBadge(selected.status)}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
