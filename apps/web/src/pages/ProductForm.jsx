import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Plus, Trash2, ArrowLeft, Save, Clock } from 'lucide-react';
import * as productsApi from '../api/products';
import * as categoriesApi from '../api/categories';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import ImageUpload from '../components/ui/ImageUpload';
import Spinner from '../components/ui/Spinner';
import CategorySelect from '../components/ui/CategorySelect';

const emptyVariant = () => ({ name: '', sku: '', price: '', images: [] });

const emptyShift = () => ({
  label: '',
  icon: '🌸',
  startTime: '09:00',
  endTime: '12:00',
  bookBefore: 15,
  isActive: true,
});

const PRESET_SHIFTS = [
  { label: 'Early Morning', icon: '🌅', startTime: '06:00', endTime: '09:00', bookBefore: 15, isActive: true },
  { label: 'Morning',       icon: '☀️', startTime: '09:00', endTime: '12:00', bookBefore: 15, isActive: true },
  { label: 'Afternoon',     icon: '🌤️', startTime: '12:00', endTime: '15:00', bookBefore: 15, isActive: true },
  { label: 'Evening',       icon: '🌆', startTime: '18:00', endTime: '21:00', bookBefore: 15, isActive: true },
  { label: 'Midnight',      icon: '🌙', startTime: '23:00', endTime: '24:00', bookBefore: 60, isActive: true },
];

const emptyForm = { name: '', description: '', basePrice: '', categories: [], isActive: true };

function fmt12(t = '') {
  const [hh, mm] = t.split(':').map(Number);
  if (isNaN(hh)) return t;
  const ampm = hh < 12 ? 'AM' : 'PM';
  const h = hh % 12 || 12;
  return mm ? `${h}:${String(mm).padStart(2, '0')} ${ampm}` : `${h} ${ampm}`;
}

export default function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState(emptyForm);
  const [images, setImages] = useState([]);
  const [variants, setVariants] = useState([emptyVariant()]);
  const [shifts, setShifts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    categoriesApi.getAll()
      .then(data => setCategories(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    productsApi.getOne(id)
      .then(p => {
        setForm({
          name: p.name ?? '',
          description: p.description ?? '',
          basePrice: p.basePrice ?? '',
          categories: Array.isArray(p.categories)
            ? p.categories.map(c => (typeof c === 'object' ? c._id : c)?.toString()).filter(Boolean)
            : [],
          isActive: p.isActive ?? true,
        });
        setImages(Array.isArray(p.images) ? p.images : []);
        setVariants(
          Array.isArray(p.variants) && p.variants.length > 0
            ? p.variants.map(v => ({
                name: v.name ?? '',
                sku: v.sku ?? '',
                price: v.price ?? '',
                images: Array.isArray(v.images) ? v.images : [],
              }))
            : [emptyVariant()]
        );
        setShifts(
          Array.isArray(p.shifts) ? p.shifts.map(s => ({
            label: s.label ?? '',
            icon: s.icon ?? '🌸',
            startTime: s.startTime ?? '09:00',
            endTime: s.endTime ?? '12:00',
            bookBefore: s.bookBefore ?? 15,
            isActive: s.isActive ?? true,
          })) : []
        );
      })
      .catch(() => setError('Failed to load product'))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  }

  function handleVariantField(idx, field, value) {
    setVariants(prev => prev.map((v, i) => i === idx ? { ...v, [field]: value } : v));
  }

  function handleShiftField(idx, field, value) {
    setShifts(prev => prev.map((s, i) => i === idx ? { ...s, [field]: value } : s));
  }

  function addPresetShifts() {
    const existingLabels = new Set(shifts.map(s => s.label.toLowerCase()));
    const toAdd = PRESET_SHIFTS.filter(p => !existingLabels.has(p.label.toLowerCase()));
    if (toAdd.length === 0) return;
    setShifts(prev => [...prev, ...toAdd]);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) { setError('Product name is required.'); return; }
    if (!form.basePrice) { setError('Base price is required.'); return; }

    for (const s of shifts) {
      if (!s.label.trim()) { setError('Each shift must have a label.'); return; }
      if (!s.startTime || !s.endTime) { setError('Each shift must have start and end times.'); return; }
    }

    const payload = {
      ...form,
      basePrice: parseFloat(form.basePrice),
      images,
      variants: variants
        .filter(v => v.name.trim())
        .map(v => ({ ...v, price: parseFloat(v.price) || 0 })),
      shifts: shifts.map(s => ({
        ...s,
        bookBefore: parseInt(s.bookBefore, 10) || 0,
      })),
    };

    setSaving(true);
    setError('');
    try {
      if (isEdit) await productsApi.update(id, payload);
      else await productsApi.create(payload);
      navigate('/products');
    } catch (err) {
      setError(err.response?.data?.message ?? err.message);
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="flex justify-center items-center h-64"><Spinner /></div>;
  }

  return (
    <div className="max-w-3xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/products')}
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            {isEdit ? 'Edit Product' : 'Add Product'}
          </h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {isEdit ? 'Update product details' : 'Create a new product listing'}
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Basic info */}
        <section className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
          <h3 className="font-semibold text-gray-800">Basic Information</h3>

          <Input
            label="Name *"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="e.g. Red Roses Bouquet"
          />

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              placeholder="Describe the product..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent hover:border-gray-400 transition-colors resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Base Price *"
              name="basePrice"
              value={form.basePrice}
              onChange={handleChange}
              placeholder="0.00"
              type="number"
              min="0"
              step="0.01"
            />
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Categories</label>
              <CategorySelect
                categories={categories}
                value={form.categories}
                onChange={val => setForm(f => ({ ...f, categories: val }))}
                placeholder="Select categories"
                multiple
              />
            </div>
          </div>

          <label className="flex items-center gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              name="isActive"
              checked={form.isActive}
              onChange={handleChange}
              className="w-4 h-4 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500"
            />
            <span className="text-sm font-medium text-gray-700">Active (visible in store)</span>
          </label>
        </section>

        {/* Product-level images */}
        <section className="bg-white border border-gray-200 rounded-xl p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Product Images</h3>
          <ImageUpload value={images} onChange={setImages} maxFiles={8} />
        </section>

        {/* Delivery Shifts */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-800">Delivery Shifts</h3>
              <p className="text-xs text-gray-400 mt-0.5">
                Time slots customers can select. <strong>Book Before</strong> = minutes before shift starts that booking must be placed.
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={addPresetShifts}
              >
                Use Presets
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                icon={Plus}
                onClick={() => setShifts(prev => [...prev, emptyShift()])}
              >
                Add Shift
              </Button>
            </div>
          </div>

          {shifts.length === 0 && (
            <div className="bg-gray-50 border border-dashed border-gray-200 rounded-xl p-8 text-center">
              <Clock className="w-8 h-8 text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-400">No shifts added yet.</p>
              <p className="text-xs text-gray-300 mt-1">Click "Use Presets" to add common slots, or "Add Shift" for custom.</p>
            </div>
          )}

          {shifts.map((s, idx) => (
            <div key={idx} className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
              {/* Shift header */}
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <span className="text-base">{s.icon || '🌸'}</span>
                  {s.label || `Shift ${idx + 1}`}
                  {s.startTime && s.endTime && (
                    <span className="text-gray-400 font-normal text-xs">
                      {fmt12(s.startTime)} – {fmt12(s.endTime)}
                    </span>
                  )}
                </span>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={s.isActive}
                      onChange={e => handleShiftField(idx, 'isActive', e.target.checked)}
                      className="w-4 h-4 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500"
                    />
                    <span className="text-xs text-gray-500">Active</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setShifts(prev => prev.filter((_, i) => i !== idx))}
                    className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 hover:bg-red-50 px-2.5 py-1.5 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>
              </div>

              {/* Shift fields */}
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Label *"
                  value={s.label}
                  onChange={e => handleShiftField(idx, 'label', e.target.value)}
                  placeholder="e.g. Morning"
                />
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-gray-700">Icon (emoji)</label>
                  <input
                    type="text"
                    value={s.icon}
                    onChange={e => handleShiftField(idx, 'icon', e.target.value)}
                    placeholder="🌸"
                    maxLength={4}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent hover:border-gray-400 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-gray-700">Start Time *</label>
                  <input
                    type="time"
                    value={s.startTime}
                    onChange={e => handleShiftField(idx, 'startTime', e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent hover:border-gray-400 transition-colors"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-gray-700">End Time *</label>
                  <input
                    type="time"
                    value={s.endTime}
                    onChange={e => handleShiftField(idx, 'endTime', e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent hover:border-gray-400 transition-colors"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-gray-700">Book Before (min)</label>
                  <input
                    type="number"
                    min="0"
                    value={s.bookBefore}
                    onChange={e => handleShiftField(idx, 'bookBefore', e.target.value)}
                    placeholder="15"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent hover:border-gray-400 transition-colors"
                  />
                  {s.bookBefore > 0 && s.startTime && (
                    <p className="text-xs text-gray-400 mt-0.5">
                      Must book by {fmt12(
                        (() => {
                          const [hh, mm] = s.startTime.split(':').map(Number);
                          const d = new Date(0, 0, 0, hh, mm - parseInt(s.bookBefore, 10));
                          return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
                        })()
                      )}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* Variants */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-800">Variants</h3>
              <p className="text-xs text-gray-400 mt-0.5">
                Each variant has its own price and images
              </p>
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              icon={Plus}
              onClick={() => setVariants(prev => [...prev, emptyVariant()])}
            >
              Add Variant
            </Button>
          </div>

          {variants.map((v, idx) => (
            <div key={idx} className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
              {/* Variant header */}
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-700">
                  Variant {idx + 1}
                  {v.name && <span className="text-gray-400 font-normal"> — {v.name}</span>}
                </span>
                {variants.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setVariants(prev => prev.filter((_, i) => i !== idx))}
                    className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 hover:bg-red-50 px-2.5 py-1.5 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                )}
              </div>

              {/* Variant fields */}
              <div className="grid grid-cols-3 gap-3">
                <Input
                  label="Name"
                  value={v.name}
                  onChange={e => handleVariantField(idx, 'name', e.target.value)}
                  placeholder="e.g. Small"
                />
                <Input
                  label="SKU"
                  value={v.sku}
                  onChange={e => handleVariantField(idx, 'sku', e.target.value)}
                  placeholder="e.g. ROSE-SM"
                />
                <Input
                  label="Price (₹)"
                  value={v.price}
                  onChange={e => handleVariantField(idx, 'price', e.target.value)}
                  placeholder="0.00"
                  type="number"
                  min="0"
                  step="0.01"
                />
              </div>

              {/* Per-variant image upload */}
              <div className="pt-1">
                <ImageUpload
                  value={v.images}
                  onChange={val => handleVariantField(idx, 'images', val)}
                  maxFiles={4}
                />
              </div>
            </div>
          ))}
        </section>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 pb-8">
          <Button type="button" variant="secondary" onClick={() => navigate('/products')}>
            Cancel
          </Button>
          <Button type="submit" icon={Save} loading={saving}>
            {isEdit ? 'Save Changes' : 'Create Product'}
          </Button>
        </div>
      </form>
    </div>
  );
}
