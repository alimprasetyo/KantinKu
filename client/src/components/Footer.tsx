import { Link } from 'react-router-dom';
import { UtensilsCrossed, MapPin, Clock } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-border bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
                <UtensilsCrossed className="h-4 w-4" />
              </span>
              <span className="text-lg font-extrabold text-secondary">
                Kantin<span className="text-primary">Ku</span>
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-gray-500">
              Pesan makanan dan minuman kantin kampus lebih cepat tanpa perlu
              antre panjang di jam istirahat kuliah.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-secondary">Navigasi Cepat</h3>
            <ul className="mt-3 space-y-2 text-sm text-gray-500">
              <li>
                <Link to="/" className="hover:text-primary transition-colors">
                  Beranda & Menu
                </Link>
              </li>
              <li>
                <Link to="/keranjang" className="hover:text-primary transition-colors">
                  Keranjang Belanja
                </Link>
              </li>
              <li>
                <Link to="/pesanan" className="hover:text-primary transition-colors">
                  Cek Status Pesanan
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-secondary">Info Kantin</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-gray-500">
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span>Gedung Student Center Lt. 1, Area Kantin Utama</span>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span>Senin – Jumat, 07.30 – 17.00 WIB</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-border pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-400">
          <p>© {new Date().getFullYear()} KantinKu. Proyek Sistem Pemesanan Kantin Kampus.</p>
          <p>Pembayaran: Tunai saat Ambil di Kantin</p>
        </div>
      </div>
    </footer>
  );
}
