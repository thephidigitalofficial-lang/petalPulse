import { useState, useCallback } from 'react';
import { Plus, Edit2, Trash2, ChevronDown, ChevronRight, Loader2, FolderTree } from 'lucide-react';
import { useCrud } from '../hooks/useCrud';
import * as categoriesApi from '../api/categories';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import Spinner from '../components/ui/Spinner';
import CategorySelect from '../components/ui/CategorySelect';
import ImageUpload from '../components/ui/ImageUpload';
import { buildTree } from '../utils/categoryTree';

const DEPTH_DOT = ['bg-emerald-500', 'bg-blue-500', 'bg-violet-500', 'bg-orange-400', 'bg-pink-500'];

function slugify(str) {
  return str.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-');
}

const emptyForm = { name: '', slug: '', description: '', image: '', isActive: true, parent: '' };

// ─── Recursive tree node ────────────────────────────────────────────────────
function CategoryNode({ node, allCategories, depth, onAddChild, onEdit, onDelete, deletingId }) {
  const [expanded, setExpanded] = useState(true);
  const hasChildren = node.children?.length > 0;
  const dotColor = DEPTH_DOT[depth % DEPTH_DOT.length];
  const busy = deletingId === node._id;

  return (
    <div>
      <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl hover:bg-gray-50 group transition-colors">
        {/* Expand toggle */}
        <button
          type="button"
          onClick={() => setExpanded(e => !e)}
          className={`w-5 h-5 flex items-center justify-center rounded text-gray-300 hover:text-gray-500 transition-colors flex-shrink-0 ${hasChildren ? '' : 'invisible'}`}
        >
          {expanded
            ? <ChevronDown className="w-4 h-4" />
            : <ChevronRight className="w-4 h-4" />}
        </button>

        {/* Depth dot */}
        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${dotColor}`} />

        {/* Thumbnail */}
        {node.image ? (
          <img
            src={node.image}
            alt={node.name}
            className="w-7 h-7 rounded-md object-cover border border-gray-200 flex-shrink-0"
          />
        ) : (
          <div className="w-7 h-7 rounded-md bg-gray-100 flex-shrink-0" />
        )}

        {/* Name + slug */}
        <div className="flex-1 min-w-0 flex items-center gap-3">
          <span className="font-medium text-gray-800 truncate">{node.name}</span>
          <code className="text-xs text-gray-400 font-mono hidden md:block truncate">{node.slug}</code>
        </div>

        {/* Children count badge */}
        {hasChildren && (
          <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full hidden sm:block flex-shrink-0">
            {node.children.length} {node.children.length === 1 ? 'child' : 'children'}
          </span>
        )}

        {/* Status */}
        <Badge variant={node.isActive ? 'success' : 'danger'} className="hidden sm:flex flex-shrink-0">
          {node.isActive ? 'Active' : 'Inactive'}
        </Badge>

        {/* Action buttons — visible on hover */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
          <button
            type="button"
            onClick={() => onAddChild(node._id)}
            className="flex items-center gap-1 text-xs font-medium text-emerald-600 hover:bg-emerald-50 px-2 py-1.5 rounded-lg transition-colors"
          >
            <Plus className="w-3 h-3" /> Child
          </button>
          <button
            type="button"
            onClick={() => onEdit(node)}
            className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(node._id)}
            disabled={busy}
            className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
          >
            {busy
              ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
              : <Trash2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Children */}
      {expanded && hasChildren && (
        <div className="ml-8 border-l-2 border-gray-100 pl-3 mt-0.5 space-y-0.5">
          {node.children.map(child => (
            <CategoryNode
              key={child._id}
              node={child}
              allCategories={allCategories}
              depth={depth + 1}
              onAddChild={onAddChild}
              onEdit={onEdit}
              onDelete={onDelete}
              deletingId={deletingId}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Page ───────────────────────────────────────────────────────────────────
export default function Categories() {
  const { items, loading, error, createItem, updateItem, removeItem } = useCrud(categoriesApi);

  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [formError, setFormError] = useState('');

  const tree = buildTree(items);

  const openCreate = useCallback((parentId = '') => {
    setEditTarget(null);
    setForm({ ...emptyForm, parent: parentId });
    setFormError('');
    setModalOpen(true);
  }, []);

  const openEdit = useCallback((cat) => {
    setEditTarget(cat);
    setForm({
      name: cat.name ?? '',
      slug: cat.slug ?? '',
      description: cat.description ?? '',
      image: cat.image ?? '',
      isActive: cat.isActive ?? true,
      parent: cat.parent?._id ?? cat.parent ?? '',
    });
    setFormError('');
    setModalOpen(true);
  }, []);

  function handleNameChange(e) {
    const name = e.target.value;
    setForm(f => ({ ...f, name, slug: slugify(name) }));
  }

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) { setFormError('Name is required.'); return; }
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
      alert(err.response?.data?.message ?? 'Delete failed');
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Categories</h2>
          <p className="text-sm text-gray-500 mt-0.5">{items.length} total · infinite nesting</p>
        </div>
        <Button icon={Plus} onClick={() => openCreate()}>
          Add Category
        </Button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          Error: {error}
        </div>
      )}

      {/* Tree */}
      <div className="bg-white border border-gray-200 rounded-xl p-4">
        {loading ? (
          <div className="flex justify-center py-10"><Spinner /></div>
        ) : tree.length === 0 ? (
          <div className="flex flex-col items-center py-12 text-gray-400">
            <FolderTree className="w-10 h-10 mb-3 opacity-40" />
            <p className="text-sm font-medium">No categories yet</p>
            <p className="text-xs mt-1">Create your first category to get started</p>
          </div>
        ) : (
          <div className="space-y-0.5">
            {tree.map(node => (
              <CategoryNode
                key={node._id}
                node={node}
                allCategories={items}
                depth={0}
                onAddChild={openCreate}
                onEdit={openEdit}
                onDelete={handleDelete}
                deletingId={deletingId}
              />
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editTarget ? 'Edit Category' : 'Add Category'}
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
            onChange={handleNameChange}
            placeholder="e.g. Roses"
          />

          <Input
            label="Slug"
            name="slug"
            value={form.slug}
            onChange={handleChange}
            placeholder="auto-generated"
          />

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Parent Category</label>
            <CategorySelect
              categories={items}
              value={form.parent}
              onChange={val => setForm(f => ({ ...f, parent: val }))}
              excludeId={editTarget?._id}
              placeholder="— Root level —"
            />
            <p className="text-xs text-gray-400">Leave empty to create a top-level category</p>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={2}
              placeholder="Optional description..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent hover:border-gray-400 transition-colors resize-none"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Image</label>
            <ImageUpload
              value={form.image ? [form.image] : []}
              onChange={urls => setForm(f => ({ ...f, image: urls[0] ?? '' }))}
              maxFiles={1}
            />
          </div>

          <label className="flex items-center gap-3 cursor-pointer select-none">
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
