import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Flame,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';
import {
  createAdminProductApi,
  deleteAdminProductApi,
  extractApiErrorMessage,
  fetchAdminProductsApi,
  fetchCategories,
  toggleAdminProductAvailabilityApi,
  updateAdminProductApi,
  type AdminProductPayload,
} from '../services/api';
import type { Category, Product } from '../types';
import { formatRupiah } from '../utils/format';
import { AdminProductFormModal } from '../components/AdminProductFormModal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Button } from '../components/ui/Button';
import { FoodImage } from '../components/ui/FoodImage';

export function AdminProductsPage() {
  const { token } = useAdminAuth();

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const loadData = useCallback(async () => {
    if (!token) return;
    setIsLoading(true);
    setError(null);
    try {
      const [catsData, prodsData] = await Promise.all([
        fetchCategories(),
        fetchAdminProductsApi(token, {
          search: search.trim() || undefined,
          category: categoryFilter !== 'all' ? categoryFilter : undefined,
          availability:
            availabilityFilter !== 'all' ? availabilityFilter : undefined,
        }),
      ]);
      setCategories(catsData);
      setProducts(prodsData);
    } catch (err) {
      setError(
        extractApiErrorMessage(err, 'Gagal memuat daftar produk kantin.')
      );
    } finally {
      setIsLoading(false);
    }
  }, [token, search, categoryFilter, availabilityFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 250);
    return () => clearTimeout(timer);
  }, [loadData]);

  const handleSaveProduct = async (
    payload: AdminProductPayload,
    existingId?: number
  ) => {
    if (!token) return;
    if (existingId) {
      const updated = await updateAdminProductApi(token, existingId, payload);
      setProducts((prev) =>
        prev.map((p) => (p.id === existingId ? updated : p))
      );
      setFeedbackMessage(`Produk "${updated.name}" berhasil diperbarui.`);
    } else {
      const created = await createAdminProductApi(token, payload);
      setFeedbackMessage(`Produk "${created.name}" berhasil ditambahkan.`);
      await loadData();
    }
  };

  const handleToggleAvailability = async (product: Product) => {
    if (!token) return;
    setTogglingId(product.id);
    try {
      const updated = await toggleAdminProductAvailabilityApi(
        token,
        product.id,
        !product.isAvailable
      );
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? updated : p))
      );
      setFeedbackMessage(
        updated.isAvailable
          ? `"${updated.name}" diaktifkan kembali.`
          : `"${updated.name}" dinonaktifkan dari menu customer.`
      );
    } catch (err) {
      setError(
        extractApiErrorMessage(err, 'Gagal mengubah ketersediaan produk.')
      );
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!token || !productToDelete) return;
    try {
      const res = await deleteAdminProductApi(token, productToDelete.id);
      setFeedbackMessage(res.message);
      setProductToDelete(null);
      await loadData();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Gagal menghapus produk.'));
      setProductToDelete(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-secondary">
            Manajemen Produk
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Tambah, ubah, dan atur ketersediaan menu makanan serta minuman KantinKu.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={loadData}
            disabled={isLoading}
          >
            <RefreshCw
              className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`}
            />
            Muat Ulang
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setEditingProduct(null);
              setFormModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Tambah Produk
          </Button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedbackMessage && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{feedbackMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackMessage(null)}
            className="text-emerald-600 hover:text-emerald-800"
            aria-label="Tutup pesan"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama produk..."
            className="h-10 w-full rounded-xl border border-border bg-white pl-10 pr-3.5 text-sm text-secondary placeholder:text-gray-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter kategori produk"
          className="h-10 rounded-xl border border-border bg-white px-3.5 text-sm text-secondary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        >
          <option value="all">Semua Kategori</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          value={availabilityFilter}
          onChange={(e) => setAvailabilityFilter(e.target.value)}
          aria-label="Filter ketersediaan produk"
          className="h-10 rounded-xl border border-border bg-white px-3.5 text-sm text-secondary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        >
          <option value="all">Semua Status</option>
          <option value="available">Tersedia</option>
          <option value="unavailable">Tidak Tersedia</option>
        </select>
      </div>

      {/* Error State */}
      {error && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50/70 px-6 py-10 text-center">
          <AlertCircle className="h-8 w-8 text-red-600" />
          <p className="mt-2 text-sm font-semibold text-red-700">{error}</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={loadData}
          >
            Coba Lagi
          </Button>
        </div>
      )}

      {/* Loading State */}
      {isLoading && !error && (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-20 rounded-2xl border border-border bg-surface animate-pulse"
            />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !error && products.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface px-6 py-14 text-center">
          <UtensilsCrossed className="h-10 w-10 text-primary/70" />
          <h2 className="mt-3 text-base font-bold text-secondary">
            Produk Tidak Ditemukan
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Coba ubah filter pencarian atau tambahkan produk baru.
          </p>
        </div>
      )}

      {/* Desktop Table */}
      {!isLoading && !error && products.length > 0 && (
        <>
          <div className="hidden lg:block overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-background text-xs font-semibold uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-3.5">Produk</th>
                    <th className="px-5 py-3.5">Kategori</th>
                    <th className="px-5 py-3.5">Harga</th>
                    <th className="px-5 py-3.5">Ketersediaan</th>
                    <th className="px-5 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-gray-50/70">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <FoodImage
                            src={product.imageUrl}
                            alt={product.name}
                            className="h-12 w-14 shrink-0 rounded-lg"
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-secondary">
                                {product.name}
                              </span>
                              {product.isPopular && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2 py-0.5 text-[11px] font-semibold text-primary">
                                  <Flame className="h-3 w-3 fill-primary text-primary" />
                                  Populer
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 text-xs text-gray-400 line-clamp-1 max-w-xs">
                              {product.description || 'Tanpa deskripsi'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-600 whitespace-nowrap">
                        {product.categoryName}
                      </td>
                      <td className="px-5 py-4 font-bold text-secondary whitespace-nowrap">
                        {formatRupiah(product.price)}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                            product.isAvailable
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              : 'border-gray-200 bg-gray-100 text-gray-600'
                          }`}
                        >
                          {product.isAvailable ? 'Tersedia' : 'Tidak Tersedia'}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={togglingId === product.id}
                            onClick={() => handleToggleAvailability(product)}
                          >
                            {product.isAvailable ? 'Nonaktifkan' : 'Aktifkan'}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setEditingProduct(product);
                              setFormModalOpen(true);
                            }}
                          >
                            <Edit3 className="h-4 w-4" />
                            Edit
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => setProductToDelete(product)}
                          >
                            <Trash2 className="h-4 w-4" />
                            Hapus
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards */}
          <div className="space-y-4 lg:hidden">
            {products.map((product) => (
              <article
                key={product.id}
                className="rounded-2xl border border-border bg-surface p-4 shadow-sm space-y-3"
              >
                <div className="flex items-start gap-3">
                  <FoodImage
                    src={product.imageUrl}
                    alt={product.name}
                    className="h-16 w-20 shrink-0 rounded-xl"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-gray-400">
                        {product.categoryName}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                          product.isAvailable
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-gray-200 bg-gray-100 text-gray-600'
                        }`}
                      >
                        {product.isAvailable ? 'Tersedia' : 'Nonaktif'}
                      </span>
                    </div>
                    <h3 className="mt-0.5 font-bold text-secondary truncate">
                      {product.name}
                    </h3>
                    <p className="text-sm font-extrabold text-primary">
                      {formatRupiah(product.price)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 border-t border-border pt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={togglingId === product.id}
                    onClick={() => handleToggleAvailability(product)}
                  >
                    {product.isAvailable ? 'Nonaktifkan' : 'Aktifkan'}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditingProduct(product);
                      setFormModalOpen(true);
                    }}
                  >
                    <Edit3 className="h-4 w-4" />
                    Edit
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => setProductToDelete(product)}
                  >
                    <Trash2 className="h-4 w-4" />
                    Hapus
                  </Button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {/* Create / Edit Modal */}
      <AdminProductFormModal
        open={formModalOpen}
        product={editingProduct}
        categories={categories}
        onClose={() => setFormModalOpen(false)}
        onSave={handleSaveProduct}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(productToDelete)}
        title="Hapus atau Nonaktifkan Produk?"
        description={
          productToDelete
            ? `Produk "${productToDelete.name}" akan dihapus permanen jika belum pernah dipesan, atau dinonaktifkan otomatis jika sudah ada di riwayat pesanan.`
            : ''
        }
        confirmLabel="Ya, Lanjutkan"
        onConfirm={handleConfirmDelete}
        onCancel={() => setProductToDelete(null)}
      />
    </div>
  );
}
