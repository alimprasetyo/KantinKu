/**
 * Memformat angka ke dalam format mata uang Rupiah (IDR).
 * Contoh: 15000 -> "Rp 15.000"
 */
export function formatRupiah(amount: number): string {
  return `Rp ${amount.toLocaleString('id-ID')}`;
}

/**
 * Memformat string tanggal ISO ke format lokal Indonesia yang mudah dibaca.
 */
export function formatDate(isoString: string): string {
  const date = new Date(isoString);
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}
