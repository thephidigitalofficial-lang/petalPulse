import { useState } from 'react';
import { Plus, Edit2, Trash2, UserCircle } from 'lucide-react';
import { useCrud } from '../hooks/useCrud';
import * as usersApi from '../api/users';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import Table from '../components/ui/Table';

const ROLES = ['admin', 'customer'];

const emptyForm = {
  name: '',
  email: '',
  password: '',
  role: 'customer',
  phone: '',
  isActive: true,
};

export default function Users() {
  const { items, loading, error, createItem, updateItem, removeItem } = useCrud(usersApi);

  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [formError, setFormError] = useState('');

  function openCreate() {
    setEditTarget(null);
    setForm(emptyForm);
    setFormError('');
    setModalOpen(true);
  }

  function openEdit(user) {
    setEditTarget(user);
    setForm({
      name: user.name ?? '',
      email: user.email ?? '',
      password: '',
      role: user.role ?? 'customer',
      phone: user.phone ?? '',
      isActive: user.isActive ?? true,
    });
    setFormError('');
    setModalOpen(true);
  }

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) { setFormError('Name is required.'); return; }
    if (!form.email.trim()) { setFormError('Email is required.'); return; }
    if (!editTarget && !form.password) { setFormError('Password is required for new users.'); return; }

    const payload = { ...form };
    if (editTarget && !payload.password) delete payload.password;

    setSaving(true);
    setFormError('');
    try {
      if (editTarget) {
        await updateItem(editTarget._id, payload);
      } else {
        await createItem(payload);
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(err.response?.data?.message ?? err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    setDeleteId(id);
    try {
      await removeItem(id);
    } catch (err) {
      alert('Delete failed: ' + (err.response?.data?.message ?? err.message));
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
            <span className="text-xs font-semibold text-emerald-700">
              {(row.name ?? '?')[0].toUpperCase()}
            </span>
          </div>
          <span className="font-medium text-gray-900">{row.name}</span>
        </div>
      ),
    },
    { key: 'email', label: 'Email', render: (row) => <span className="text-gray-600">{row.email}</span> },
    {
      key: 'role',
      label: 'Role',
      render: (row) => (
        <Badge variant={row.role === 'admin' ? 'info' : 'default'}>
          {row.role ?? 'customer'}
        </Badge>
      ),
    },
    {
      key: 'phone',
      label: 'Phone',
      render: (row) => <span className="text-gray-500 text-sm">{row.phone || '—'}</span>,
    },
    {
      key: 'isActive',
      label: 'Status',
      render: (row) => (
        <Badge variant={row.isActive ? 'success' : 'danger'}>
          {row.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" icon={Edit2} onClick={() => openEdit(row)} />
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
          <h2 className="text-2xl font-bold text-gray-900">Users</h2>
          <p className="text-sm text-gray-500 mt-0.5">{items.length} total users</p>
        </div>
        <Button icon={Plus} onClick={openCreate}>Add User</Button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          Error: {error}
        </div>
      )}

      <Table columns={columns} data={items} loading={loading} />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editTarget ? 'Edit User' : 'Add User'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button loading={saving} onClick={handleSubmit}>
              {editTarget ? 'Save Changes' : 'Create'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{formError}</p>
          )}

          <Input
            label="Name *"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Full name"
          />

          <Input
            label="Email *"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="user@example.com"
          />

          {!editTarget && (
            <Input
              label="Password *"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="••••••••"
            />
          )}

          {editTarget && (
            <Input
              label="New Password (leave blank to keep current)"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="••••••••"
            />
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Role</label>
              <select
                name="role"
                value={form.role}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white"
              >
                {ROLES.map(r => (
                  <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>
                ))}
              </select>
            </div>

            <Input
              label="Phone"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="+1 555 000 0000"
            />
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              name="isActive"
              checked={form.isActive}
              onChange={handleChange}
              className="w-4 h-4 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500"
            />
            <span className="text-sm font-medium text-gray-700">Active</span>
          </label>
        </form>
      </Modal>
    </div>
  );
}
