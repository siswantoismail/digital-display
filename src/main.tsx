import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import AdminPage from './AdminPage.tsx';
import './index.css';

// Halaman admin ada di /admin; selain itu tampilkan layar display publik.
const isAdminRoute = /^\/admin\/?$/.test(window.location.pathname);

createRoot(document.getElementById('root')!).render(
  isAdminRoute ? <AdminPage /> : <App />,
);
