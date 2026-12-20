import { useState, useEffect, useCallback } from 'react';
import { Trash2, Plus, Minus, ShoppingCart, PackageOpen } from 'lucide-react';
import * as cartApi from '../api/cart';
import * as usersApi from '../api/users';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';

const DEMO_USER_KEY = 'cart_demo_userId';

export default function Cart() {
  const [cart, setCart] = useState(null);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(() => localStorage.getItem(DEMO_USER_KEY) ?? '');
  const [loading, setLoading] = useState(false);
  const [actionId, setActionId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    usersApi.getAll().then(data => setUsers(Array.isArray(data) ? data : [])).catch(() => { });
  }, []);

  const fetchCart = useCallback(async (userId) => {
    if (!userId) return;
    setLoading(true);
    setError('');
    try {
      const data = await cartApi.getCart(userId);
      setCart(data);
    } catch (err) {
      setError(err.response?.data?.message ?? err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedUser) {
      localStorage.setItem(DEMO_USER_KEY, selectedUser);
      fetchCart(selectedUser);
    } else {
      setCart(null);
    }
  }, [selectedUser, fetchCart]);

  async function handleQuantity(itemId, delta) {
    const item = cart.items.find(i => i._id === itemId);
    if (!item) return;
    const next = item.quantity + delta;
    if (next < 1) return handleRemove(itemId);
    setActionId(itemId);
    try {
      const updated = await cartApi.updateItem(selectedUser, itemId, { quantity: next });
      setCart(updated);
    } catch (err) {
      setError(err.response?.data?.message ?? err.message);
    } finally {
      setActionId(null);
    }
  }

  async function handleRemove(itemId) {
    setActionId(itemId);
    try {
      const updated = await cartApi.removeItem(selectedUser, itemId);
      setCart(updated);
    } catch (err) {
      setError(err.response?.data?.message ?? err.message);
    } finally {
      setActionId(null);
    }
  }

  async function handleClear() {
    setActionId('clear');
    try {
      const { cart: updated } = await cartApi.clearCart(selectedUser);
      setCart(updated);
    } catch (err) {
      setError(err.response?.data?.message ?? err.message);
    } finally {
      setActionId(null);
    }
  }

  const itemCount = cart?.items?.reduce((s, i) => s + i.quantity, 0) ?? 0;

  return (
    <div className="space-y-5 max-w-3xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Cart</h2>
          <p className="text-sm text-gray-500 mt-0.5">{itemCount} item{itemCount !== 1 ? 's' : ''}</p>
        </div>
        {cart?.items?.length > 0 && (
          <Button
            variant="danger"
            size="sm"
            loading={actionId === 'clear'}
            onClick={handleClear}
          >
            Clear Cart
          </Button>
        )}
      </div>

      {/* User selector */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-3">
        <label className="text-sm font-medium text-gray-700 whitespace-nowrap">View cart for</label>
        <select
          value={selectedUser}
          onChange={e => setSelectedUser(e.target.value)}
          className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white"
        >
          <option value="">— select a user —</option>
          {users.map(u => (
            <option key={u._id} value={u._id}>{u.name} ({u.email})</option>
          ))}
        </select>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* States */}
      {!selectedUser && (
        <div className="bg-white border border-gray-200 rounded-xl p-12 text-center text-gray-400">
          <ShoppingCart className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p className="text-sm">Select a user to view their cart</p>
        </div>
      )}

      {selectedUser && loading && (
        <div className="bg-white border border-gray-200 rounded-xl p-12 flex justify-center">
          <Spinner />
        </div>
      )}

      {selectedUser && !loading && cart?.items?.length === 0 && (
        <div className="bg-white border border-gray-200 rounded-xl p-12 text-center text-gray-400">
          <PackageOpen className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p className="text-sm font-medium">Cart is empty</p>
          <p className="text-xs mt-1">Items added from the storefront will appear here</p>
        </div>
      )}

      {/* Cart items */}
      {!loading && cart?.items?.length > 0 && (
        <div className="space-y-3">
          {cart.items.map(item => {
            const product = item.product;
            const imgSrc = Array.isArray(product?.images) ? product.images[0] : null;
            const busy = actionId === item._id;

            return (
              <div
                key={item._id}
                className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-4"
              >
                {/* Product image */}
                <div className="w-16 h-16 rounded-lg border border-gray-100 bg-gray-50 overflow-hidden flex-shrink-0">
                  {imgSrc ? (
                    <img src={imgSrc} alt={product?.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300">
                      <ShoppingCart className="w-6 h-6" />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 truncate">{product?.name ?? 'Unknown product'}</p>
                  {item.variantName && (
                    <p className="text-xs text-gray-500 mt-0.5">{item.variantName}</p>
                  )}
                  <p className="text-sm text-emerald-600 font-medium mt-0.5">
                    ${parseFloat(item.unitPrice).toFixed(2)} each
                  </p>
                </div>

                {/* Quantity controls */}

                {/* Line total */}
                <div className="w-20 text-right flex-shrink-0">
                  <p className="font-bold text-gray-900">
                    ${(item.unitPrice * item.quantity).toFixed(2)}
                  </p>
                </div>


              </div>
            );
          })}


        </div>
      )}
    </div>
  );
}
