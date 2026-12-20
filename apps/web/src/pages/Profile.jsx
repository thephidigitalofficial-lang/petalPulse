import { useState } from 'react';
import {
  Lock, Bell, Eye, EyeOff, CheckCircle, Plus, Edit2, Trash2,
  Calendar, User, Clock, FileText, Sparkles, BellOff,
} from 'lucide-react';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import { useCrud } from '../hooks/useCrud';
import * as remindersApi from '../api/reminders';
import { changePassword } from '../api/users';

// ─── Occasion config ────────────────────────────────────────────────────────

const OCCASIONS = [
  'Birthday',
  'Anniversary',
  "Valentine's Day",
  "Mother's Day",
  "Father's Day",
  'Christmas',
  'New Year',
  'Other',
];

const OCCASION_META = {
  'Birthday':        { emoji: '🎂', accent: '!border-rose-400',   chip: '!bg-rose-50 !text-rose-600 !border-rose-200',   dot: '!bg-rose-400' },
  'Anniversary':     { emoji: '💍', accent: '!border-purple-400', chip: '!bg-purple-50 !text-purple-600 !border-purple-200', dot: '!bg-purple-400' },
  "Valentine's Day": { emoji: '❤️', accent: '!border-red-400',    chip: '!bg-red-50 !text-red-600 !border-red-200',     dot: '!bg-red-400' },
  "Mother's Day":    { emoji: '🌸', accent: '!border-pink-400',   chip: '!bg-pink-50 !text-pink-600 !border-pink-200',   dot: '!bg-pink-400' },
  "Father's Day":    { emoji: '👔', accent: '!border-blue-400',   chip: '!bg-blue-50 !text-blue-600 !border-blue-200',   dot: '!bg-blue-400' },
  'Christmas':       { emoji: '🎄', accent: '!border-emerald-500',chip: '!bg-emerald-50 !text-emerald-700 !border-emerald-200', dot: '!bg-emerald-500' },
  'New Year':        { emoji: '🎆', accent: '!border-amber-400',  chip: '!bg-amber-50 !text-amber-600 !border-amber-200',  dot: '!bg-amber-400' },
  'Other':           { emoji: '⭐', accent: '!border-gray-400',   chip: '!bg-gray-100 !text-gray-600 !border-gray-200',   dot: '!bg-gray-400' },
};

const REMINDER_DAYS = [1, 3, 7, 14, 30];

const EMPTY_REMINDER = {
  title: '',
  occasion: 'Birthday',
  recipientName: '',
  date: '',
  reminderDaysBefore: 7,
  note: '',
  isActive: true,
};

const EMPTY_PW = { email: '', currentPassword: '', newPassword: '', confirmPassword: '' };

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

function toInputDate(iso) {
  if (!iso) return '';
  return new Date(iso).toISOString().slice(0, 10);
}

// ─── Root ─────────────────────────────────────────────────────────────────────

export default function Profile() {
  const [activeTab, setActiveTab] = useState('password');

  return (
    <div className="!space-y-6">
      <div>
        <h2 className="!text-2xl !font-bold !text-gray-900">Profile</h2>
        <p className="!text-sm !text-gray-500 !mt-0.5">Manage your account settings and reminders</p>
      </div>

      {/* Tab bar */}
      <div className="!flex !gap-1 !bg-gray-100 !p-1 !rounded-xl !w-fit">
        <TabBtn active={activeTab === 'password'} onClick={() => setActiveTab('password')} icon={Lock}>
          Change Password
        </TabBtn>
        <TabBtn active={activeTab === 'reminders'} onClick={() => setActiveTab('reminders')} icon={Bell}>
          Reminders
        </TabBtn>
      </div>

      {activeTab === 'password' ? <ChangePasswordTab /> : <RemindersTab />}
    </div>
  );
}

function TabBtn({ active, onClick, icon: Icon, children }) {
  return (
    <button
      onClick={onClick}
      className={`!flex !items-center !gap-2 !px-4 !py-2 !rounded-lg !text-sm !font-medium !transition-all !duration-150 ${
        active
          ? '!bg-white !text-gray-900 !shadow-sm'
          : '!text-gray-500 hover:!text-gray-700'
      }`}
    >
      <Icon className="!w-4 !h-4 !flex-shrink-0" />
      {children}
    </button>
  );
}

// ─── Change Password Tab ──────────────────────────────────────────────────────

function ChangePasswordTab() {
  const [form, setForm] = useState(EMPTY_PW);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [apiError, setApiError] = useState('');
  const [show, setShow] = useState({ current: false, next: false, confirm: false });

  const toggle = (field) => setShow((s) => ({ ...s, [field]: !s[field] }));

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: '' }));
    setApiError('');
    setSuccess(false);
  };

  const validate = () => {
    const e = {};
    if (!form.email) e.email = 'Email is required.';
    if (!form.currentPassword) e.currentPassword = 'Current password is required.';
    if (!form.newPassword) e.newPassword = 'New password is required.';
    else if (form.newPassword.length < 6) e.newPassword = 'Must be at least 6 characters.';
    if (!form.confirmPassword) e.confirmPassword = 'Please confirm your new password.';
    else if (form.newPassword !== form.confirmPassword) e.confirmPassword = 'Passwords do not match.';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    setApiError('');
    try {
      await changePassword({ email: form.email, currentPassword: form.currentPassword, newPassword: form.newPassword });
      setSuccess(true);
      setForm(EMPTY_PW);
    } catch (err) {
      setApiError(err?.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="!max-w-lg">
      <div className="!bg-white !rounded-2xl !border !border-gray-200 !shadow-sm !overflow-hidden">
        <div className="!px-6 !py-5 !border-b !border-gray-100 !flex !items-center !gap-3">
          <div className="!w-9 !h-9 !rounded-full !bg-emerald-100 !flex !items-center !justify-center">
            <Lock className="!w-4 !h-4 !text-emerald-600" />
          </div>
          <div>
            <h2 className="!text-base !font-semibold !text-gray-900">Change Password</h2>
            <p className="!text-xs !text-gray-400 !mt-0.5">Verify your identity then set a new password</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="!px-6 !py-6 !flex !flex-col !gap-5">
          <PwField label="Account Email" name="email" type="email" value={form.email} onChange={handleChange} error={errors.email} placeholder="your@email.com" autoComplete="username" />

          <PwField label="Current Password" name="currentPassword" type={show.current ? 'text' : 'password'} value={form.currentPassword} onChange={handleChange} error={errors.currentPassword} placeholder="Your current password" autoComplete="current-password" showToggle onToggle={() => toggle('current')} visible={show.current} />

          <div className="!border-t !border-gray-100 !pt-4 !flex !flex-col !gap-5">
            <PwField label="New Password" name="newPassword" type={show.next ? 'text' : 'password'} value={form.newPassword} onChange={handleChange} error={errors.newPassword} placeholder="At least 6 characters" autoComplete="new-password" showToggle onToggle={() => toggle('next')} visible={show.next} />
            <PwField label="Confirm New Password" name="confirmPassword" type={show.confirm ? 'text' : 'password'} value={form.confirmPassword} onChange={handleChange} error={errors.confirmPassword} placeholder="Repeat new password" autoComplete="new-password" showToggle onToggle={() => toggle('confirm')} visible={show.confirm} />
          </div>

          {apiError && <p className="!text-sm !text-red-500 !bg-red-50 !rounded-lg !px-3 !py-2">{apiError}</p>}

          {success && (
            <div className="!flex !items-center !gap-2 !text-sm !text-emerald-700 !bg-emerald-50 !rounded-lg !px-3 !py-2">
              <CheckCircle className="!w-4 !h-4 !flex-shrink-0" />
              Password changed successfully.
            </div>
          )}

          <div className="!flex !justify-end !pt-1">
            <Button type="submit" loading={loading}>Update Password</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function PwField({ label, name, type, value, onChange, error, placeholder, autoComplete, showToggle, onToggle, visible }) {
  return (
    <div className="!flex !flex-col !gap-1">
      <label className="!text-sm !font-medium !text-gray-700">{label}</label>
      <div className="!relative">
        <input
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={`!w-full !rounded-lg !border !px-3 !py-2 !text-sm !text-gray-900 placeholder:!text-gray-400 !transition-colors focus:!outline-none focus:!ring-2 focus:!ring-emerald-500 focus:!border-transparent ${showToggle ? '!pr-10' : ''} ${error ? '!border-red-400 !bg-red-50' : '!border-gray-300 !bg-white'}`}
        />
        {showToggle && (
          <button type="button" onClick={onToggle} tabIndex={-1}
            className="!absolute !inset-y-0 !right-3 !flex !items-center !text-gray-400 hover:!text-gray-600 !transition-colors">
            {visible ? <EyeOff className="!w-4 !h-4" /> : <Eye className="!w-4 !h-4" />}
          </button>
        )}
      </div>
      {error && <p className="!text-xs !text-red-500">{error}</p>}
    </div>
  );
}

// ─── Reminders Tab ────────────────────────────────────────────────────────────

function RemindersTab() {
  const { items, loading, error, createItem, updateItem, removeItem } = useCrud(remindersApi);

  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState(EMPTY_REMINDER);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  function openCreate() {
    setEditTarget(null);
    setForm(EMPTY_REMINDER);
    setFormError('');
    setModalOpen(true);
  }

  function openEdit(r) {
    setEditTarget(r);
    setForm({
      title: r.title ?? '',
      occasion: r.occasion ?? 'Birthday',
      recipientName: r.recipientName ?? '',
      date: toInputDate(r.date),
      reminderDaysBefore: r.reminderDaysBefore ?? 7,
      note: r.note ?? '',
      isActive: r.isActive ?? true,
    });
    setFormError('');
    setModalOpen(true);
  }

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
    setFormError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) { setFormError('Title is required.'); return; }
    if (!form.date) { setFormError('Date is required.'); return; }

    setSaving(true);
    setFormError('');
    try {
      if (editTarget) {
        await updateItem(editTarget._id, form);
      } else {
        await createItem(form);
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(err.response?.data?.message ?? err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    setDeletingId(id);
    try {
      await removeItem(id);
    } catch (err) {
      alert('Delete failed: ' + (err.response?.data?.message ?? err.message));
    } finally {
      setDeletingId(null);
      setDeleteConfirm(null);
    }
  }

  const active = items.filter(r => r.isActive);
  const inactive = items.filter(r => !r.isActive);

  return (
    <div className="!space-y-6">
      {/* Header row */}
      <div className="!flex !items-center !justify-between">
        <div className="!flex !items-center !gap-3">
          <div className="!flex !items-center !gap-1.5 !bg-emerald-50 !border !border-emerald-200 !rounded-full !px-3 !py-1">
            <span className="!w-1.5 !h-1.5 !rounded-full !bg-emerald-500 !inline-block" />
            <span className="!text-xs !font-medium !text-emerald-700">{active.length} active</span>
          </div>
          {inactive.length > 0 && (
            <div className="!flex !items-center !gap-1.5 !bg-gray-100 !border !border-gray-200 !rounded-full !px-3 !py-1">
              <span className="!w-1.5 !h-1.5 !rounded-full !bg-gray-400 !inline-block" />
              <span className="!text-xs !font-medium !text-gray-500">{inactive.length} paused</span>
            </div>
          )}
        </div>
        <Button icon={Plus} onClick={openCreate}>Add Reminder</Button>
      </div>

      {error && (
        <div className="!bg-red-50 !border !border-red-200 !text-red-700 !px-4 !py-3 !rounded-xl !text-sm">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="!grid !grid-cols-1 md:!grid-cols-2 xl:!grid-cols-3 !gap-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="!h-52 !bg-gray-100 !rounded-2xl !animate-pulse" />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && items.length === 0 && (
        <div className="!flex !flex-col !items-center !justify-center !py-20 !text-center">
          <div className="!w-16 !h-16 !rounded-2xl !bg-emerald-50 !flex !items-center !justify-center !mb-4">
            <Sparkles className="!w-7 !h-7 !text-emerald-400" />
          </div>
          <p className="!text-base !font-semibold !text-gray-700 !mb-1">No reminders yet</p>
          <p className="!text-sm !text-gray-400 !mb-6 !max-w-xs">
            Add reminders for birthdays, anniversaries, and special occasions so you never forget.
          </p>
          <Button icon={Plus} onClick={openCreate}>Create your first reminder</Button>
        </div>
      )}

      {/* Cards grid */}
      {!loading && items.length > 0 && (
        <div className="!grid !grid-cols-1 md:!grid-cols-2 xl:!grid-cols-3 !gap-4">
          {items.map(r => (
            <ReminderCard
              key={r._id}
              reminder={r}
              onEdit={() => openEdit(r)}
              onDelete={() => setDeleteConfirm(r)}
              deleting={deletingId === r._id}
            />
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editTarget ? 'Edit Reminder' : 'New Reminder'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button loading={saving} onClick={handleSubmit}>
              {editTarget ? 'Save Changes' : 'Create Reminder'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="!space-y-4">
          {formError && (
            <p className="!text-sm !text-red-600 !bg-red-50 !px-3 !py-2 !rounded-lg">{formError}</p>
          )}

          {/* Title */}
          <div className="!flex !flex-col !gap-1">
            <label className="!text-sm !font-medium !text-gray-700">Title <span className="!text-red-400">*</span></label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Mom's Birthday"
              className="!w-full !rounded-lg !border !border-gray-300 !px-3 !py-2 !text-sm !text-gray-900 placeholder:!text-gray-400 focus:!outline-none focus:!ring-2 focus:!ring-emerald-500 focus:!border-transparent"
            />
          </div>

          {/* Occasion */}
          <div className="!flex !flex-col !gap-1">
            <label className="!text-sm !font-medium !text-gray-700">Occasion <span className="!text-red-400">*</span></label>
            <div className="!flex !flex-wrap !gap-2">
              {OCCASIONS.map(occ => {
                const meta = OCCASION_META[occ];
                const selected = form.occasion === occ;
                return (
                  <button
                    key={occ}
                    type="button"
                    onClick={() => setForm(f => ({ ...f, occasion: occ }))}
                    className={`!flex !items-center !gap-1.5 !px-3 !py-1.5 !rounded-full !text-xs !font-medium !border !transition-all !duration-150 ${
                      selected
                        ? `${meta.chip} !shadow-sm !scale-105`
                        : '!bg-white !text-gray-500 !border-gray-200 hover:!border-gray-300 hover:!text-gray-700'
                    }`}
                  >
                    <span>{meta.emoji}</span>
                    {occ}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="!grid !grid-cols-2 !gap-3">
            {/* Recipient */}
            <div className="!flex !flex-col !gap-1">
              <label className="!text-sm !font-medium !text-gray-700">Recipient Name</label>
              <input
                name="recipientName"
                value={form.recipientName}
                onChange={handleChange}
                placeholder="e.g. Mom"
                className="!w-full !rounded-lg !border !border-gray-300 !px-3 !py-2 !text-sm !text-gray-900 placeholder:!text-gray-400 focus:!outline-none focus:!ring-2 focus:!ring-emerald-500 focus:!border-transparent"
              />
            </div>

            {/* Date */}
            <div className="!flex !flex-col !gap-1">
              <label className="!text-sm !font-medium !text-gray-700">Date <span className="!text-red-400">*</span></label>
              <input
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                className="!w-full !rounded-lg !border !border-gray-300 !px-3 !py-2 !text-sm !text-gray-900 focus:!outline-none focus:!ring-2 focus:!ring-emerald-500 focus:!border-transparent"
              />
            </div>
          </div>

          {/* Remind days before */}
          <div className="!flex !flex-col !gap-1">
            <label className="!text-sm !font-medium !text-gray-700">Remind me</label>
            <div className="!flex !gap-2">
              {REMINDER_DAYS.map(d => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setForm(f => ({ ...f, reminderDaysBefore: d }))}
                  className={`!flex-1 !py-2 !rounded-lg !text-xs !font-semibold !border !transition-all !duration-150 ${
                    form.reminderDaysBefore === d
                      ? '!bg-emerald-600 !text-white !border-emerald-600'
                      : '!bg-white !text-gray-600 !border-gray-200 hover:!border-emerald-300 hover:!text-emerald-600'
                  }`}
                >
                  {d === 1 ? '1 day' : `${d} days`}
                  <span className="!block !text-[10px] !font-normal !opacity-75">before</span>
                </button>
              ))}
            </div>
          </div>

          {/* Note */}
          <div className="!flex !flex-col !gap-1">
            <label className="!text-sm !font-medium !text-gray-700">Note <span className="!text-xs !text-gray-400 !font-normal">(optional)</span></label>
            <textarea
              name="note"
              value={form.note}
              onChange={handleChange}
              rows={3}
              placeholder="Add a personal note or gift idea…"
              className="!w-full !rounded-lg !border !border-gray-300 !px-3 !py-2 !text-sm !text-gray-900 placeholder:!text-gray-400 focus:!outline-none focus:!ring-2 focus:!ring-emerald-500 focus:!border-transparent !resize-none"
            />
          </div>

          {/* Active toggle */}
          <label className="!flex !items-center !gap-3 !cursor-pointer !py-1">
            <div
              onClick={() => setForm(f => ({ ...f, isActive: !f.isActive }))}
              className={`!relative !w-10 !h-5 !rounded-full !transition-colors !duration-200 !cursor-pointer ${form.isActive ? '!bg-emerald-500' : '!bg-gray-300'}`}
            >
              <span className={`!absolute !top-0.5 !left-0.5 !w-4 !h-4 !bg-white !rounded-full !shadow !transition-transform !duration-200 ${form.isActive ? '!translate-x-5' : '!translate-x-0'}`} />
            </div>
            <span className="!text-sm !font-medium !text-gray-700">Active reminder</span>
          </label>
        </form>
      </Modal>

      {/* Delete confirmation */}
      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Delete Reminder"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
            <Button variant="danger" loading={!!deletingId} onClick={() => handleDelete(deleteConfirm._id)}>
              Delete
            </Button>
          </>
        }
      >
        <p className="!text-sm !text-gray-600">
          Are you sure you want to delete <span className="!font-semibold !text-gray-900">"{deleteConfirm?.title}"</span>? This action cannot be undone.
        </p>
      </Modal>
    </div>
  );
}

// ─── Reminder Card ────────────────────────────────────────────────────────────

function ReminderCard({ reminder, onEdit, onDelete, deleting }) {
  const meta = OCCASION_META[reminder.occasion] ?? OCCASION_META['Other'];

  return (
    <div className={`!relative !bg-white !rounded-2xl !border-2 !shadow-sm !flex !flex-col !overflow-hidden !transition-shadow hover:!shadow-md ${meta.accent}`}>
      {/* Top accent strip */}
      <div className={`!h-1 !w-full ${meta.dot}`} />

      <div className="!flex !flex-col !flex-1 !p-5 !gap-3">
        {/* Occasion row */}
        <div className="!flex !items-center !justify-between">
          <span className={`!inline-flex !items-center !gap-1.5 !text-xs !font-semibold !px-2.5 !py-1 !rounded-full !border ${meta.chip}`}>
            <span>{meta.emoji}</span>
            {reminder.occasion}
          </span>
          <span className={`!text-xs !font-medium !px-2 !py-0.5 !rounded-full !border ${reminder.isActive ? '!bg-emerald-50 !text-emerald-700 !border-emerald-200' : '!bg-gray-100 !text-gray-500 !border-gray-200'}`}>
            {reminder.isActive ? 'Active' : 'Paused'}
          </span>
        </div>

        {/* Title */}
        <h3 className="!text-base !font-bold !text-gray-900 !leading-snug">{reminder.title}</h3>

        {/* Meta info */}
        <div className="!flex !flex-col !gap-1.5">
          {reminder.recipientName && (
            <div className="!flex !items-center !gap-2 !text-sm !text-gray-500">
              <User className="!w-3.5 !h-3.5 !text-gray-400 !flex-shrink-0" />
              <span>{reminder.recipientName}</span>
            </div>
          )}
          <div className="!flex !items-center !gap-2 !text-sm !text-gray-500">
            <Calendar className="!w-3.5 !h-3.5 !text-gray-400 !flex-shrink-0" />
            <span>{formatDate(reminder.date)}</span>
          </div>
          <div className="!flex !items-center !gap-2 !text-sm !text-gray-500">
            <Clock className="!w-3.5 !h-3.5 !text-gray-400 !flex-shrink-0" />
            <span>Remind {reminder.reminderDaysBefore === 1 ? '1 day' : `${reminder.reminderDaysBefore} days`} before</span>
          </div>
        </div>

        {/* Note */}
        {reminder.note && (
          <div className="!flex !items-start !gap-2 !bg-gray-50 !rounded-lg !px-3 !py-2 !mt-auto">
            <FileText className="!w-3.5 !h-3.5 !text-gray-400 !flex-shrink-0 !mt-0.5" />
            <p className="!text-xs !text-gray-500 !italic !line-clamp-2">{reminder.note}</p>
          </div>
        )}
      </div>

      {/* Footer actions */}
      <div className="!flex !items-center !justify-end !gap-1 !px-4 !py-3 !border-t !border-gray-100 !bg-gray-50/50">
        <button
          onClick={onEdit}
          className="!flex !items-center !gap-1.5 !px-3 !py-1.5 !rounded-lg !text-xs !font-medium !text-gray-600 hover:!bg-white hover:!text-emerald-600 hover:!shadow-sm !transition-all !duration-150 !border !border-transparent hover:!border-emerald-200"
        >
          <Edit2 className="!w-3.5 !h-3.5" />
          Edit
        </button>
        <button
          onClick={onDelete}
          disabled={deleting}
          className="!flex !items-center !gap-1.5 !px-3 !py-1.5 !rounded-lg !text-xs !font-medium !text-gray-600 hover:!bg-white hover:!text-red-600 hover:!shadow-sm !transition-all !duration-150 !border !border-transparent hover:!border-red-200 disabled:!opacity-50"
        >
          <Trash2 className="!w-3.5 !h-3.5" />
          {deleting ? 'Deleting…' : 'Delete'}
        </button>
      </div>
    </div>
  );
}
