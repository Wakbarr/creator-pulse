# Creator Pulse

Aplikasi pribadi untuk memantau perkembangan video yang sudah diupload ke **TikTok**, **YouTube**, dan **Instagram**.

Aplikasi ini tidak menyimpan file video. Yang disimpan hanya link video dan catatan statistik (views, likes, komentar, share, simpan) yang dicatat secara berkala.

## Fitur

- Login satu akun admin (username, bukan email).
- Daftar video: cari judul, filter platform, urutkan berdasarkan views atau tanggal update terakhir.
- Halaman detail video: grafik perkembangan views, riwayat statistik dengan kenaikan per catatan, form catat statistik. Catatan di tanggal yang sama akan menimpa catatan sebelumnya.
- Dashboard:
  - Total views, likes, dan engagement rate untuk periode 7 hari, 30 hari, 90 hari, atau 1 tahun.
  - Grafik akumulasi views, total atau per platform.
  - Ringkasan per platform.
  - Video dengan kenaikan views terbanyak dan top 5 video.
  - Daftar video yang statistiknya belum diupdate lebih dari 7 hari.

Statistik diisi manual, disalin dari aplikasi masing-masing platform.

## Stack

- Laravel 13, Fortify
- Inertia.js 3 + React 19 + TypeScript
- Tailwind CSS 4, shadcn/ui, Recharts
- MySQL 8

## Instalasi

Butuh PHP 8.2+, Composer, Node.js 22+, dan MySQL.

```bash
git clone https://github.com/Wakbarr/creator-pulse.git
cd creator-pulse
composer install
npm install
cp .env.example .env
php artisan key:generate
```

Buat database dan user MySQL, lalu isi `DB_DATABASE`, `DB_USERNAME`, dan `DB_PASSWORD` di `.env`:

```sql
CREATE DATABASE monev_konten CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'monev'@'%' IDENTIFIED BY 'ganti-password-ini';
GRANT ALL PRIVILEGES ON monev_konten.* TO 'monev'@'%';
```

Jalankan migrasi dan seeder. Seeder membuat akun `admin` dengan password `admin`:

```bash
php artisan migrate --seed
```

Opsional, isi data contoh supaya dashboard langsung terisi:

```bash
php artisan db:seed --class=DemoSeeder
```

Build aset dan jalankan server:

```bash
npm run build
php artisan serve
```

Buka http://127.0.0.1:8000 lalu login dengan `admin` / `admin`. Ganti password setelah login pertama lewat menu **Settings > Security**.

Untuk development, `composer run dev` menjalankan server Laravel, queue, dan Vite sekaligus.

## Tes

```bash
php artisan test
```
