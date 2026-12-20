import { useState, useEffect } from 'react';
import { Package, ShoppingCart, Users, Tag, TrendingUp, ArrowUpRight } from 'lucide-react';
import * as productsApi from '../api/products';
import * as ordersApi from '../api/orders';
import * as usersApi from '../api/users';
import * as categoriesApi from '../api/categories';
import Spinner from '../components/ui/Spinner';

const statCards = [
  {
    key: 'products',
    label: 'Total Products',
    icon: Package,
    color: 'bg-emerald-50 text-emerald-600',
    border: 'border-emerald-100',
    iconBg: 'bg-emerald-100',
    api: productsApi,
  },
  {
    key: 'orders',
    label: 'Total Orders',
    icon: ShoppingCart,
    color: 'bg-blue-50 text-blue-600',
    border: 'border-blue-100',
    iconBg: 'bg-blue-100',
    api: ordersApi,
  },
  {
    key: 'users',
    label: 'Total Users',
    icon: Users,
    color: 'bg-purple-50 text-purple-600',
    border: 'border-purple-100',
    iconBg: 'bg-purple-100',
    api: usersApi,
  },
  {
    key: 'categories',
    label: 'Categories',
    icon: Tag,
    color: 'bg-orange-50 text-orange-600',
    border: 'border-orange-100',
    iconBg: 'bg-orange-100',
    api: categoriesApi,
  },
];

function StatCard({ label, icon: Icon, color, border, iconBg, count, loading }) {
  return (
    <div className={`bg-white rounded-2xl border ${border} p-6 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow`}>
      <div className={`w-14 h-14 rounded-xl ${iconBg} flex items-center justify-center flex-shrink-0`}>
        <Icon className={`w-7 h-7 ${color.split(' ')[1]}`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-500 font-medium">{label}</p>
        {loading ? (
          <div className="h-8 w-16 bg-gray-100 rounded animate-pulse mt-1" />
        ) : (
          <p className="text-3xl font-bold text-gray-900 mt-0.5">{count}</p>
        )}
      </div>
      <div className="text-gray-300">
        <ArrowUpRight className="w-5 h-5" />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [counts, setCounts] = useState({ products: 0, orders: 0, users: 0, categories: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCounts() {
      try {
        const [products, orders, users, categories] = await Promise.all([
          productsApi.getAll(),
          ordersApi.getAll(),
          usersApi.getAll(),
          categoriesApi.getAll(),
        ]);
        setCounts({
          products: Array.isArray(products) ? products.length : 0,
          orders: Array.isArray(orders) ? orders.length : 0,
          users: Array.isArray(users) ? users.length : 0,
          categories: Array.isArray(categories) ? categories.length : 0,
        });
      } catch (e) {
        console.error('Failed to fetch dashboard stats:', e);
      } finally {
        setLoading(false);
      }
    }
    fetchCounts();
  }, []);

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <div className="bg-gradient-to-r from-emerald-600 to-emerald-500 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex items-center gap-3 mb-1">
          <TrendingUp className="w-6 h-6" />
          <h2 className="text-xl font-semibold">Welcome back!</h2>
        </div>
        <p className="text-emerald-100 text-sm">Here's what's happening with your flower shop today.</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <StatCard
            key={card.key}
            {...card}
            count={counts[card.key]}
            loading={loading}
          />
        ))}
      </div>

      {/* Quick tip */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
        <h3 className="font-semibold text-gray-800 mb-2">Quick Actions</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Add Product', href: '/products', icon: Package },
            { label: 'View Orders', href: '/orders', icon: ShoppingCart },
            { label: 'Manage Users', href: '/users', icon: Users },
            { label: 'Add Category', href: '/categories', icon: Tag },
          ].map(({ label, href, icon: Icon }) => (
            <a
              key={href}
              href={href}
              className="flex flex-col items-center gap-2 p-4 rounded-xl bg-gray-50 hover:bg-emerald-50 hover:text-emerald-700 text-gray-600 transition-colors group"
            >
              <Icon className="w-6 h-6 group-hover:text-emerald-600" />
              <span className="text-xs font-medium text-center">{label}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
