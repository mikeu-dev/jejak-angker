# 👻 Ghostmapper

Ghostmapper adalah sebuah platform berbasis komunitas yang didedikasikan untuk memetakan dan mendokumentasikan lokasi-lokasi angker dan paranormal di seluruh Indonesia (dan sekitarnya!). Kami percaya bahwa setiap cerita seram, legenda lokal, dan pengalaman mistis layak untuk dibagikan.

Platform ini dibangun menggunakan Firebase Studio dan menampilkan peta interaktif tempat para penjelajah urban, penggemar paranormal, dan pencerita dapat berkontribusi dengan penemuan mereka.

## ✨ Fitur Utama

- **Peta Interaktif:** Jelajahi peta untuk menemukan lokasi-lokasi angker yang telah dikirimkan oleh komunitas.
- **Kirim Lokasi:** Masuk dengan akun Google Anda untuk mengirimkan lokasi baru, membagikan cerita, dan mengunggah foto.
- **Voting Komunitas:** Berikan suara apakah sebuah lokasi benar-benar "Serem" (menakutkan) atau hanya "Biasa" saja.
- **Cerita yang Dihasilkan AI:** Manfaatkan AI generatif untuk membantu menulis cerita seram yang menarik untuk lokasi yang Anda kirimkan.
- **Desain Gelap & Modern:** Antarmuka yang dibuat dengan indah menggunakan Tailwind CSS dan ShadCN/UI.

## 🛠️ Tumpukan Teknologi

Proyek ini dihidupkan menggunakan tumpukan teknologi modern yang kuat:

- **Next.js:** Sebagai kerangka kerja aplikasi web yang cepat dan tangguh.
- **Firebase:** Menangani basis data kami (Firestore), autentikasi pengguna (Auth), dan penyimpanan file (Storage).
- **OpenLayers:** Untuk menyediakan pengalaman pemetaan yang mulus dan interaktif.
- **Tailwind CSS & ShadCN/UI:** Untuk antarmuka pengguna yang dirancang dengan indah, modern, dan bernuansa seram.
- **Genkit (Google AI):** Memanfaatkan AI generatif untuk membantu pengguna membuat cerita seram yang menarik.

## 🚀 Memulai

1.  **Salin file `.env.local.example` ke `.env.local`:**
    ```bash
    cp .env.local.example .env.local
    ```
2.  **Isi variabel lingkungan:** Anda perlu mengisi konfigurasi proyek Firebase Anda di dalam file `.env.local`.
3.  **Instal dependensi:**
    ```bash
    npm install
    ```
4.  **Jalankan server pengembangan:**
    ```bash
    npm run dev
    ```

Aplikasi sekarang akan berjalan di `http://localhost:9002`.
