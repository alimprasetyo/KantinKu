import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ShoppingBag, UtensilsCrossed, Menu, X, ClipboardList } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { cn } from '../lib/utils';

export function Navbar() {
  const { totalItems } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'text-sm font-medium transition-colors px-3 py-2 rounded-lg',
      isActive
        ? 'text-primary bg-primary-light'
        : 'text-gray-600 hover:text-secondary hover:bg-gray-100'
    );

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2.5 text-secondary hover:opacity-90 transition-opacity"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white shadow-sm">
            <UtensilsCrossed className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <span className="text-lg font-extrabold tracking-tight text-secondary">
              Kantin<span className="text-primary">Ku</span>
            </span>
            <p className="hidden sm:block text-[11px] font-medium text-gray-400">
              Kantin Kampus Digital
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-2">
          <NavLink to="/" end className={navLinkClass}>
            Menu Kantin
          </NavLink>
          <NavLink to="/pesanan" className={navLinkClass}>
            Pesanan Saya
          </NavLink>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Link
            to="/keranjang"
            className="relative inline-flex items-center gap-2 rounded-xl border border-border bg-white px-3.5 py-2 text-sm font-semibold text-secondary shadow-sm hover:border-primary/40 hover:bg-orange-50/40 transition-colors"
            aria-label="Buka keranjang belanja"
          >
            <ShoppingBag className="h-4 w-4 text-primary" />
            <span className="hidden sm:inline">Keranjang</span>
            {totalItems > 0 && (
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1.5 text-xs font-bold text-white">
                {totalItems}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-xl border border-border text-secondary hover:bg-gray-100"
            aria-label="Toggle navigasi"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-border bg-white px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1">
            <NavLink
              to="/"
              end
              className={navLinkClass}
              onClick={() => setMobileOpen(false)}
            >
              Menu Kantin
            </NavLink>
            <NavLink
              to="/pesanan"
              className={navLinkClass}
              onClick={() => setMobileOpen(false)}
            >
              <span className="inline-flex items-center gap-2">
                <ClipboardList className="h-4 w-4" />
                Pesanan Saya
              </span>
            </NavLink>
          </nav>
        </div>
      )}
    </header>
  );
}
