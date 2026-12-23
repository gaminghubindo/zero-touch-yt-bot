# Panduan Menghubungkan Akun YouTube (Sekali Setup)

Supaya video hasil render Remotion bisa ter-upload otomatis setiap hari ke channel YouTube Anda tanpa klik manual di browser, Anda hanya perlu login OAuth **1 kali** lewat Google Cloud Console (gratis).

## Langkah 1: Buat Project & Aktifkan YouTube Data API v3
1. Buka [Google Cloud Console](https://console.cloud.google.com/).
2. Klik **Select a project** -> **New Project** (beri nama bebas, misalnya `youtube-auto-shorts`) -> **Create**.
3. Di menu kiri, buka **APIs & Services** -> **Library**.
4. Cari **`YouTube Data API v3`**, klik, lalu tekan **Enable**.

## Langkah 2: Atur OAuth Consent Screen & Test User
1. Buka **APIs & Services** -> **OAuth consent screen** (atau **Google Auth Platform** -> **Audience**).
2. Pilih **External**, isi nama aplikasi (misal `Auto Shorts Uploader`), email support, dan developer email Anda.
3. Di bagian **Test users** (jika status aplikasi masih *Testing*), klik **Add users** dan masukkan **alamat Gmail akun YouTube Anda** yang akan menerima upload video.

## Langkah 3: Buat Kredensial OAuth Client ID (`Desktop App`)
1. Buka **APIs & Services** -> **Credentials** -> **Create Credentials** -> **OAuth client ID** (atau di Google Auth Platform: **Clients** -> **Create Client**).
2. Pada **Application type**, pilih **Desktop app** (beri nama bebas, lalu **Create**).
3. Di dialog **OAuth client created**, scroll ke bagian paling bawah untuk tombol **Download JSON** (atau jika dialog tidak menampilkan tombol unduh, cukup salin **Client ID** dan **Client secret** lalu isi ke template file):
   `c:\xampp\htdocs\Agen ai ag up youtube otomatis\vid-remotion\secrets\client_secret.json`
   ```json
   {
     "installed": {
       "client_id": "<CLIENT_ID_ANDA>",
       "auth_uri": "https://accounts.google.com/o/oauth2/auth",
       "token_uri": "https://oauth2.googleapis.com/token",
       "client_secret": "<CLIENT_SECRET_ANDA>",
       "redirect_uris": ["http://localhost", "http://127.0.0.1:53682/oauth2callback"]
     }
   }
   ```

## Langkah 4: Login 1x via Terminal
Buka terminal di folder `vid-remotion`, lalu jalankan:
```powershell
npm run youtube:auth
```
Terminal akan menampilkan URL login Google. Buka URL tersebut di browser, login pakai akun YouTube Anda, lalu klik **Allow / Izinkan**. Setelah muncul pesan *"Login YouTube Berhasil!"*, token akan otomatis tersimpan di `secrets\youtube-token.json`.

## Langkah 5: Uji Upload Pertama (Disarankan Private/Unlisted Dulu)
Untuk mencoba meng-upload Episode 1 (`ep01-kedip-utang.mp4` yang sudah selesai dirender) sebagai video **unlisted** (tidak tampil publik dulu sebelum Anda cek):
```powershell
node scripts\youtube-upload.mjs data\rendered\ep01-kedip-utang-props.json out\ep01-kedip-utang.mp4 --privacy=unlisted
```
Jika sudah yakin hasilnya oke, nanti jalankan `daily:run` atau biarkan otomatisasi harian meng-upload dengan status `public` (atau `private`/`unlisted` sesuai `YOUTUBE_PRIVACY`).
