import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ClipboardList,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { cn } from '../lib/utils';
import { Button } from './ui/Button';

export function AdminLayout() {
  const navigate = useNavigate();
  const { admin, logout } = useAdminAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      navigate('/admin/login', { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  };

  const navItemClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors',
      isActive
        ? 'bg-primary text-white shadow-sm'
        : 'text-gray-600 hover:bg-gray-100 hover:text-secondary'
    );

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="flex items-center justify-between px-2 pb-6 pt-1">
          <Link to="/admin" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white shadow-sm">
              <UtensilsCrossed className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <span className="text-lg font-extrabold tracking-tight text-secondary">
                Kantin<span className="text-primary">Ku</span>
              </span>
              <p className="text-[11px] font-semibold text-gray-400">
                Panel Admin
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden rounded-lg p-1.5 text-gray-500 hover:bg-gray-100"
            aria-label="Tutup sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1.5">
          <NavLink
            to="/admin"
            end
            className={navItemClass}
            onClick={() => setSidebarOpen(false)}
          >
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </NavLink>
          <NavLink
            to="/admin/orders"
            className={navItemClass}
            onClick={() => setSidebarOpen(false)}
          >
            <ClipboardList className="h-4 w-4" />
            Manajemen Pesanan
          </NavLink>
          <NavLink
            to="/admin/products"
            className={navItemClass}
            onClick={() => setSidebarOpen(false)}
          >
            <UtensilsCrossed className="h-4 w-4" />
            Manajemen Produk
          </NavLink>
        </nav>
      </div>

      <div className="border-t border-border pt-4 space-y-2">
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-gray-500 hover:bg-gray-100 hover:text-secondary transition-colors"
        >
          <ExternalLink className="h-4 w-4" />
          Lihat Halaman Customer
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background text-secondary">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-border bg-surface">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="fixed inset-0 bg-black/40" />
          <aside
            className="relative z-10 w-64 bg-surface shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-white/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex lg:hidden h-9 w-9 items-center justify-center rounded-xl border border-border text-secondary hover:bg-gray-100"
              aria-label="Buka menu admin"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-bold text-secondary lg:hidden">
              KantinKu Admin
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right leading-tight">
              <p className="text-sm font-bold text-secondary">{admin?.name}</p>
              <p className="text-xs text-gray-400">{admin?.email}</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              disabled={isLoggingOut}
            >
              <LogOut className="h-4 w-4" />
              {isLoggingOut ? 'Keluar...' : 'Keluar'}
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
