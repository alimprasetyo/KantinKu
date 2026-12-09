import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  LogOut,
  ShieldCheck,
  UtensilsCrossed,
} from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { Button } from '../components/ui/Button';

export function AdminPage() {
  const navigate = useNavigate();
  const { admin, logout } = useAdminAuth();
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

  return (
    <div className="min-h-screen bg-background text-secondary">
      {/* Admin Header */}
      <header className="border-b border-border bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white shadow-sm">
              <UtensilsCrossed className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <span className="text-lg font-extrabold tracking-tight text-secondary">
                Kantin<span className="text-primary">Ku</span>
              </span>
              <p className="text-[11px] font-semibold text-gray-400">
                Area Admin
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="hidden sm:inline-block text-sm font-medium text-gray-500 hover:text-primary transition-colors"
            >
              Lihat Halaman Customer
            </Link>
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
        </div>
      </header>

      {/* Protected Admin Session Info */}
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-border bg-surface p-8 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Sesi Terautentikasi
              </span>
              <h1 className="mt-1 text-2xl font-extrabold text-secondary">
                Selamat Datang, {admin?.name ?? 'Admin'}
              </h1>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-border bg-background p-4 text-sm space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-500">Nama Akun</span>
              <span className="font-semibold text-secondary">{admin?.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Email</span>
              <span className="font-semibold text-secondary">{admin?.email}</span>
            </div>
          </div>

          <p className="mt-6 text-sm leading-relaxed text-gray-500">
            Halaman ini dilindungi oleh autentikasi admin. Fitur manajemen menu
            dan pengelolaan pesanan akan ditambahkan pada tahap pengembangan
            berikutnya.
          </p>
        </div>
      </main>
    </div>
  );
}
