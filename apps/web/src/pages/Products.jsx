import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit2, Trash2, ImageOff } from 'lucide-react';
import * as productsApi from '../api/products';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Table from '../components/ui/Table';
import Pagination from '../components/ui/Pagination';

const PAGE_LIMIT = 12;

export default function Products() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const fetchProducts = useCallback(async (p) => {
    setLoading(true);
    setError(null);
    try {
      const res = await productsApi.getAll({ page: p, limit: PAGE_LIMIT });
      setItems(res.data ?? []);
      setTotal(res.total ?? 0);
      setTotalPages(res.totalPages ?? 1);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts(page);
  }, [page, fetchProducts]);

  async function handleDelete(id) {
    if (!window.confirm('Delete this product?')) return;
    setDeleteId(id);
    try {
      await productsApi.remove(id);
      await fetchProducts(page);
    } catch (err) {
      alert('Delete failed: ' + (err.response?.data?.message ?? err.message));
    } finally {
      setDeleteId(null);
    }
  }

  function handlePageChange(p) {
    setPage(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const columns = [
    {
      key: 'image',
      label: 'Image',
      render: (row) => {
        const src = Array.isArray(row.images) ? row.images[0] : null;
        return src ? (
          <img src={src} alt={row.name} className="w-10 h-10 rounded-lg object-cover border border-gray-200" />
        ) : (
          <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center border border-gray-200">
            <ImageOff className="w-4 h-4 text-gray-400" />
          </div>
        );
      },
    },
    {
      key: 'name',
      label: 'Name',
      render: (row) => <span className="font-medium text-gray-900">{row.name}</span>,
    },
    {
      key: 'categories',
      label: 'Categories',
      render: (row) => (
        <span className="text-gray-600 text-sm">
          {Array.isArray(row.categories) && row.categories.length > 0
            ? row.categories.map(c => c?.name).filter(Boolean).join(', ')
            : '—'}
        </span>
      ),
    },
    {
      key: 'basePrice',
      label: 'Base Price',
      render: (row) => (
        <span className="font-semibold text-gray-800">
          ${parseFloat(row.basePrice ?? 0).toFixed(2)}
        </span>
      ),
    },
    {
      key: 'variants',
      label: 'Variants',
      render: (row) => (
        <span className="text-gray-600">
          {Array.isArray(row.variants) ? row.variants.length : 0}
        </span>
      ),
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
          <Button
            variant="ghost"
            size="sm"
            icon={Edit2}
            onClick={() => navigate(`/products/${row._id}/edit`)}
          />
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
          <h2 className="text-2xl font-bold text-gray-900">Products</h2>
          <p className="text-sm text-gray-500 mt-0.5">{total} total products</p>
        </div>
        <Button icon={Plus} onClick={() => navigate('/products/new')}>
          Add Product
        </Button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          Error: {error}
        </div>
      )}

      <Table columns={columns} data={items} loading={loading} />

      <Pagination
        page={page}
        totalPages={totalPages}
        total={total}
        limit={PAGE_LIMIT}
        onPageChange={handlePageChange}
      />
    </div>
  );
}
