import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Package, Tag, ShoppingCart, Users, ShoppingBag, Settings2, Gift, Layers, Mail, RotateCcw } from 'lucide-react';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/products', label: 'Products', icon: Package },
  { to: '/categories', label: 'Categories', icon: Tag },
  { to: '/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/refunds', label: 'Refunds & Returns', icon: RotateCcw },
  { to: '/cart', label: 'Cart', icon: ShoppingBag },
  { to: '/users', label: 'Users', icon: Users },
  { to: '/payment-config', label: 'Payment Charges', icon: Settings2 },
  { to: '/add-ons', label: 'Add-Ons', icon: Gift },
  { to: '/add-on-categories', label: 'Add-On Categories', icon: Layers },
  { to: '/contacts', label: 'Contact Messages', icon: Mail },
];

export default function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-200 flex flex-col z-30">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-gray-100">
        <span className="text-2xl font-bold text-emerald-600">🌸 FlowerShop</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`
            }
          >
            <Icon className="w-5 h-5 flex-shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-gray-100 text-xs text-gray-400">
        FlowerShop Admin v1.0
      </div>
    </aside>
  );
}
