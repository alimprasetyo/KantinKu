import React, { useEffect, useState } from 'react';
import { AlertCircle, Loader2, X } from 'lucide-react';
import type { Category, Product } from '../types';
import {
  extractApiErrorMessage,
  type AdminProductPayload,
} from '../services/api';
import { Button } from './ui/Button';
import { FoodImage } from './ui/FoodImage';

interface FormErrors {
  name?: string;
  price?: string;
  categoryId?: string;
  imageUrl?: string;
}

interface AdminProductFormModalProps {
  open: boolean;
  product: Product | null;
  categories: Category[];
  onClose: () => void;
  onSave: (payload: AdminProductPayload, existingId?: number) => Promise<void>;
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function AdminProductFormModal({
  open,
  product,
  categories,
  onClose,
  onSave,
}: AdminProductFormModalProps) {
  const isEditing = Boolean(product);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [categoryId, setCategoryId] = useState<string>('');
  const [imageUrl, setImageUrl] = useState('');
  const [isAvailable, setIsAvailable] = useState(true);
  const [isPopular, setIsPopular] = useState(false);

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (product) {
      setName(product.name);
      setDescription(product.description);
      setPrice(String(product.price));
      setCategoryId(String(product.categoryId));
      setImageUrl(product.imageUrl);
      setIsAvailable(product.isAvailable);
      setIsPopular(product.isPopular);
    } else {
      setName('');
      setDescription('');
      setPrice('');
      setCategoryId(categories[0] ? String(categories[0].id) : '');
      setImageUrl('');
      setIsAvailable(true);
      setIsPopular(false);
    }
    setErrors({});
    setSubmitError(null);
  }, [open, product, categories]);

  if (!open) return null;

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};
    if (!name.trim() || name.trim().length < 2) {
      nextErrors.name = 'Nama produk wajib diisi (minimal 2 karakter).';
    }

    const parsedPrice = Number(price);
    if (
      !price.trim() ||
      !Number.isFinite(parsedPrice) ||
      parsedPrice <= 0 ||
      !Number.isInteger(parsedPrice)
    ) {
      nextErrors.price = 'Harga harus berupa angka bulat positif (> 0).';
    }

    if (!categoryId || Number(categoryId) <= 0) {
      nextErrors.categoryId = 'Kategori wajib dipilih.';
    }

    if (imageUrl.trim() && !isValidHttpUrl(imageUrl.trim())) {
      nextErrors.imageUrl =
        'URL gambar harus diawali http:// atau https:// yang valid.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await onSave(
        {
          name: name.trim(),
          description: description.trim(),
          price: Number(price),
          categoryId: Number(categoryId),
          imageUrl: imageUrl.trim(),
          isAvailable,
          isPopular,
        },
        product?.id
      );
      onClose();
    } catch (err) {
      setSubmitError(
        extractApiErrorMessage(err, 'Gagal menyimpan data produk.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-surface p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-border pb-4">
          <h2 className="text-xl font-extrabold text-secondary">
            {isEditing ? 'Edit Produk' : 'Tambah Produk Baru'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form produk"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-secondary hover:bg-gray-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {submitError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="product-name"
              className="block text-sm font-semibold text-secondary"
            >
              Nama Produk <span className="text-red-500">*</span>
            </label>
            <input
              id="product-name"
              type="text"
              value={name}
              disabled={isSubmitting}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
              }}
              placeholder="Contoh: Nasi Goreng Spesial"
              className="mt-1.5 h-10 w-full rounded-xl border border-border bg-white px-3.5 text-sm text-secondary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            {errors.name && (
              <p className="mt-1 text-xs font-medium text-red-600">
                {errors.name}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="product-price"
                className="block text-sm font-semibold text-secondary"
              >
                Harga (IDR) <span className="text-red-500">*</span>
              </label>
              <input
                id="product-price"
                type="number"
                min={1}
                step={500}
                value={price}
                disabled={isSubmitting}
                onChange={(e) => {
                  setPrice(e.target.value);
                  if (errors.price) setErrors((p) => ({ ...p, price: undefined }));
                }}
                placeholder="15000"
                className="mt-1.5 h-10 w-full rounded-xl border border-border bg-white px-3.5 text-sm text-secondary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              {errors.price && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.price}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="product-category"
                className="block text-sm font-semibold text-secondary"
              >
                Kategori <span className="text-red-500">*</span>
              </label>
              <select
                id="product-category"
                value={categoryId}
                disabled={isSubmitting}
                onChange={(e) => {
                  setCategoryId(e.target.value);
                  if (errors.categoryId) {
                    setErrors((p) => ({ ...p, categoryId: undefined }));
                  }
                }}
                className="mt-1.5 h-10 w-full rounded-xl border border-border bg-white px-3.5 text-sm text-secondary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {errors.categoryId && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.categoryId}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="product-description"
              className="block text-sm font-semibold text-secondary"
            >
              Deskripsi
            </label>
            <textarea
              id="product-description"
              rows={3}
              value={description}
              disabled={isSubmitting}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan komposisi atau cita rasa menu..."
              className="mt-1.5 w-full rounded-xl border border-border bg-white p-3 text-sm text-secondary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div>
            <label
              htmlFor="product-image"
              className="block text-sm font-semibold text-secondary"
            >
              URL Gambar
            </label>
            <input
              id="product-image"
              type="url"
              value={imageUrl}
              disabled={isSubmitting}
              onChange={(e) => {
                setImageUrl(e.target.value);
                if (errors.imageUrl) {
                  setErrors((p) => ({ ...p, imageUrl: undefined }));
                }
              }}
              placeholder="https://images.unsplash.com/..."
              className="mt-1.5 h-10 w-full rounded-xl border border-border bg-white px-3.5 text-sm text-secondary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            {errors.imageUrl && (
              <p className="mt-1 text-xs font-medium text-red-600">
                {errors.imageUrl}
              </p>
            )}
            {imageUrl.trim() && isValidHttpUrl(imageUrl.trim()) && (
              <div className="mt-2.5 overflow-hidden rounded-xl border border-border h-32 w-full bg-gray-50">
                <FoodImage
                  src={imageUrl.trim()}
                  alt={name || 'Preview'}
                  className="h-full w-full"
                />
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3 rounded-xl border border-border bg-background p-4 sm:flex-row sm:items-center sm:justify-between">
            <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-secondary">
              <input
                type="checkbox"
                checked={isAvailable}
                disabled={isSubmitting}
                onChange={(e) => setIsAvailable(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
              />
              <span>Tersedia untuk dipesan</span>
            </label>

            <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-secondary">
              <input
                type="checkbox"
                checked={isPopular}
                disabled={isSubmitting}
                onChange={(e) => setIsPopular(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
              />
              <span>Menu Populer</span>
            </label>
          </div>

          <div className="flex justify-end gap-2.5 border-t border-border pt-4">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Menyimpan...
                </>
              ) : isEditing ? (
                'Simpan Perubahan'
              ) : (
                'Tambah Produk'
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
