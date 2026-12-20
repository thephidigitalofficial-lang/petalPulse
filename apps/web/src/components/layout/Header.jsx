import { useLocation, Link } from 'react-router-dom';
import { Bell } from 'lucide-react';

const pageTitles = {
  '/': 'Dashboard',
  '/products': 'Products',
  '/categories': 'Categories',
  '/orders': 'Orders',
  '/users': 'Users',
  '/profile': 'Profile',
};

export default function Header() {
  const { pathname } = useLocation();
  const title = pageTitles[pathname] ?? 'Admin';

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 sticky top-0 z-20">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        <button className="relative p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-emerald-500 rounded-full" />
        </button>

        <Link
          to="/profile"
          title="Profile & change password"
          className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center hover:bg-emerald-200 transition-colors"
        >
          <span className="text-sm font-semibold text-emerald-700">A</span>
        </Link>
      </div>
    </header>
  );
}
