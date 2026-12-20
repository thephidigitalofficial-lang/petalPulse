import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Categories from './pages/Categories';
import Orders from './pages/Orders';
import Users from './pages/Users';
import Cart from './pages/Cart';
import ProductForm from './pages/ProductForm';
import PaymentConfig from './pages/PaymentConfig';
import AddOns from './pages/AddOns';
import AddOnCategories from './pages/AddOnCategories';
import Profile from './pages/Profile';
import Contacts from './pages/Contacts';
import Refunds from './pages/Refunds';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'products', element: <Products /> },
      { path: 'products/new', element: <ProductForm /> },
      { path: 'products/:id/edit', element: <ProductForm /> },
      { path: 'categories', element: <Categories /> },
      { path: 'orders', element: <Orders /> },
      { path: 'users', element: <Users /> },
      { path: 'cart', element: <Cart /> },
      { path: 'payment-config', element: <PaymentConfig /> },
      { path: 'add-ons', element: <AddOns /> },
      { path: 'add-on-categories', element: <AddOnCategories /> },
      { path: 'contacts', element: <Contacts /> },
      { path: 'refunds', element: <Refunds /> },
      { path: 'profile', element: <Profile /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
