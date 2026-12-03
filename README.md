# Blue Haven — Interactive Aquarium

Website akuarium virtual interaktif berbasis HTML, CSS, dan JavaScript murni.

## Fitur
- Ikan berenang dengan animasi Canvas.
- Ikan mengikuti arah pointer mouse atau sentuhan.
- Ketuk area akuarium untuk menjatuhkan makanan.
- Tombol beri makan, jeda animasi, dan layar penuh.
- Gelembung, tanaman laut, efek cahaya, dan suara sederhana opsional.
- Layout responsif untuk desktop, tablet, dan ponsel.
- Tidak memakai API key, backend, atau framework.

## Struktur
```text
interactive-aquarium/
├── index.html
├── style.css
├── script.js
├── README.md
└── assets/
```

## Menjalankan
Buka `index.html` di browser. Untuk pengalaman terbaik, jalankan melalui server lokal atau hosting HTTPS.

## Deploy ke GitHub dan Vercel
1. Buat repository baru di GitHub.
2. Unggah semua isi folder proyek ini ke root repository (jangan mengunggah folder ZIP-nya saja).
3. Di Vercel, pilih **Add New → Project**, lalu import repository GitHub.
4. Pilih Framework Preset **Other**.
5. Kosongkan Build Command. Output Directory dapat dikosongkan atau diisi `.` jika diminta.
6. Klik **Deploy**. Vercel akan memberikan URL HTTPS.
7. Setiap commit/push ke branch yang terhubung akan memicu deployment baru.

## Agar tampilan konsisten
- Pertahankan nama file `index.html`, `style.css`, dan `script.js`.
- Jangan mengubah path relatif `./style.css` dan `./script.js` tanpa menyesuaikan file.
- Upload seluruh isi folder proyek, bukan hanya file HTML.
- Tidak ada proses build sehingga Vercel menyajikan file statis secara langsung.
- Font Google bersifat tambahan; jika tidak tersedia, website memakai font fallback sistem.
