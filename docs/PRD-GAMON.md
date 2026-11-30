\<div align="center"\>

\<img src="banner.svg" alt="GAMON — On-Demand Web Performance, Server \& UX Audit" width="100%"\>

### Product Requirements Document (PRD)

[Platform](https://developers.google.com/apps-script) [License: MIT](https://github.com/abyfromheaven/GAMON) [PRD Version](#) [Status](#) [Frontend](#6-data-model--tech-stack) [Processing](#1-problem--goal) [APIs](#api-reference) [No%20Database](#3-scope--non-goals)

**Audit performa website, kesehatan server web, dan kualitas UX — sekali klik, tanpa login, tanpa kuota GAS.**

\</div\>

---

## 📑 Daftar Isi

1. [Problem \& Goal](#1-problem--goal)
2. [Target User \& Roles](#2-target-user--roles)
3. [Scope \& Non-Goals](#3-scope--non-goals)
4. [User Flow](#4-user-flow)
5. [Functional Requirements](#5-functional-requirements)
6. [Data Model \& Tech Stack](#6-data-model--tech-stack)
7. [API Reference](#api-reference)
- [A. Edge Cases \& Error Handling](#a-edge-cases--error-handling)
- [B. UI/UX Guidelines \& Design System](#b-uiux-guidelines--design-system)
- [C. Struktur File Project](#c-struktur-file-project)
- [D. Topologi Sistem \& Alur Pemrosesan Data](#d-topologi-sistem--alur-pemrosesan-data)
- [E. Spesifikasi Lingkungan GAS \& Browser Sandbox](#e-spesifikasi-lingkungan-google-apps-script--browser-sandbox)
8. [📸 Screenshots](#-screenshots)
9. [📜 License](#-license)

---

## 1. Problem \& Goal

|  |  |
| --- | --- |
| **Problem** | Siswa pengembang web (RPL) pemula dan guru penguji sering kesulitan mengevaluasi kualitas teknis website secara menyeluruh—mulai dari kecepatan muat (*Core Web Vitals*), respons server (*TTFB* \& SSL), lokasi hosting, hingga kelayakan UX di perangkat mobile—karena alat audit yang ada tersebar di berbagai layanan dan menyajikan laporan yang terlalu rumit. |
| **Goal** | Membangun aplikasi web evaluasi **Performa Website, Server Web, dan UX** berbasis *On-Demand* (sekali klik) yang di-hosting secara *serverless* di Google Apps Script (GAS) dan menjalankan **100% pemrosesan jaringan Layer 7 (HTTP/HTTPS) langsung dari browser pengguna** tanpa database maupun perantara server backend, sehingga bebas batas kuota GAS dan menyajikan skor serta saran perbaikan visual secara instan. |

---

## 2. Target User \& Roles

**User Persona:** Siswa jurusan RPL/TKJ pemula yang sedang mengembangkan atau menguji proyek website, guru penguji proyek web, serta operator NOC pemula yang membutuhkan alat inspeksi cepat kualitas performa dan hosting website publik.

| Role | Permissions |
| --- | --- |
| `Public Auditor` <br>*(Single Role / Tanpa Login)* | Dapat memasukkan URL atau domain website publik target, menjalankan audit *on-demand*, melihat skor dan metrik 3 pilar (Performa, Server Web, UX), beralih tema (*Light/Dark Mode*), serta mengunduh laporan hasil audit ke perangkat lokal. |

---

## 3. Scope \& Non-Goals

\<details\> \<summary\>\<b\>✅ In-Scope (MVP)\</b\>\</summary\>

- Hosting antarmuka aplikasi web tunggal (`Index.html`) melalui Google Apps Script (`Code.gs` tipe `webapp`).
- Audit *On-Demand* (sekali klik) langsung dari browser klien ke API publik menggunakan `fetch()`.
- **Pilar 1 — Performa Frontend:** Skor Performa Lighthouse (`0–100`), *Core Web Vitals* (*LCP*, *FCP*), serta total bobot ukuran halaman.
- **Pilar 2 — Kesehatan Server Web:** Ketersediaan (*Online/Offline*) \& waktu respons server (*TTFB / Latency*), status HTTPS \& masa berlaku sertifikat SSL (indikator warna sisa hari), serta deteksi *Hosting Provider*, lokasi server, IP publik, dan DNS utama (`A` / `CNAME`).
- **Pilar 3 — Kualitas UX \& Mobile Readiness:** Skor *Accessibility \& UX* (`0–100`), stabilitas tata letak visual (*CLS*), kelayakan tampilan mobile, dan daftar saran perbaikan prioritas dalam bahasa sederhana.
- *Dark Mode toggle* (tersimpan di `localStorage`) dan fitur *Export* hasil audit ke file `.json`.

\</details\>

\<details\> \<summary\>\<b\>❌ Out-of-Scope (Non-Goals)\</b\>\</summary\>

- Fitur keamanan ofensif / infrastruktur mendalam yang tidak relevan bagi pengembang web pemula: *Port Scanner* \& *CVE Lookup* (Shodan), *Email Security* (SPF/DKIM/DMARC), *Subdomain Enumeration*, serta *DNSSEC*.
- Pemantauan berkelanjutan secara otomatis (*real-time background monitoring* / *interval polling*).
- Pemindaian jaringan lokal/LAN (`localhost` atau IP privat seperti `192.168.x.x`).
- Penggunaan database eksternal maupun spreadsheet (SQLite, MySQL, Google Sheets).
- Sistem autentikasi pengguna (*Login/Register*) atau notifikasi pihak ketiga (Telegram/Email).

\</details\>

---

## 4. User Flow

```
sequenceDiagram
    actor U as Pengguna
    participant B as Browser (Client)
    participant G as Google Apps Script
    participant A as API Publik (4 provider)

    U->>G: Buka URL Web App
    G-->>U: Render Index.html (sekali saja)
    U->>B: Masukkan URL website + klik "Mulai Gamon"
    B->>B: Validasi & normalisasi URL<br/>(blokir IP lokal/privat)
    par Tahap 1 — Paralel (4 Task)
        B->>A: HTTP Reachability (no-cors, 5s timeout)
        B->>A: Cloudflare DoH — DNS A & CNAME
        B->>A: crt.sh — Info Sertifikat SSL (Issuer & Masa Berlaku)
        B->>A: Google PageSpeed Insights v5 — Performa, TTFB & UX
    end
    B->>B: Ekstrak IPv4 pertama dari DNS A
    alt IPv4 ditemukan
        B->>A: Tahap 2 — ipapi.co (Hosting Provider, ASN, Lokasi Server)
    else tanpa record A
        B->>B: Lewati Tahap 2 dengan rapi
    end
    B->>B: Tahap 3 — Agregasi auditResult (in-memory)
    B-->>U: Render Bento Grid 3 Pilar + aktifkan Export JSON
    U->>B: Unduh laporan .json / audit URL baru
```

---

## 5. Functional Requirements

### Fitur 1 — Static Web Hosting via Google Apps Script

> Menyajikan file frontend tunggal dari server Google Apps Script.

- \[x\] Fungsi `doGet()` di `Code.gs` merender `Index.html` menggunakan `HtmlService` dengan pengaturan `XFrameOptionsMode.ALLOWALL` dan meta tag viewport responsif agar tampilan utuh di dalam *iframe* Google.

### Fitur 2 — Input Normalization \& Validation

> Membersihkan dan memvalidasi input URL/domain dari pengguna sebelum audit dimulai.

- \[x\] Otomatis menambahkan protokol `https://` jika pengguna hanya mengetikkan domain (misal `vercel.app`), serta mengekstrak *bare domain* untuk kebutuhan query DNS dan SSL.
- \[x\] Menolak input kosong atau alamat IP privat (`127.0.0.1`, `192.168.*`, `10.*`) dengan pesan validasi yang jelas.

### Fitur 3 — Pilar 1: Audit Performa Website (*Frontend Speed \& Core Web Vitals*)

> Mengukur seberapa cepat website dimuat dan dirasakan oleh pengunjung.

- \[x\] Memanggil **Google PageSpeed Insights API v5** (`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=<encodedUrl>&category=performance&category=accessibility&strategy=mobile`) tanpa API Key — **atau** dengan API key Google pribadi **opsional** (lihat Fitur 10).
- \[x\] Menampilkan **Skor Performa (`0–100`)**, **LCP (*Largest Contentful Paint*)**, **FCP (*First Contentful Paint*)**, dan total ukuran aset halaman (*Total Byte Weight*).

### Fitur 4 — Pilar 2: Audit Server Web, SSL \& Infrastruktur Hosting

> Mengevaluasi kesiapan dan kesehatan server tempat website di-hosting.

- \[x\] **Ketersediaan \& Waktu Respons Server:** Mengukur status *Online/Offline* dan *Latency* via `fetch()` (`no-cors`, *timeout* 5000ms) serta mengambil metrik **TTFB (*Time to First Byte*)** dari hasil Lighthouse.
- \[x\] **Status HTTPS \& Masa Berlaku SSL:** Mengecek protokol HTTPS aktif serta mengambil informasi *Issuer* dan tanggal kedaluwarsa sertifikat SSL dari entri terbaru `https://crt.sh/?q=<domain>&output=json` dengan indikator warna sisa hari (`> 30 hari` hijau, `< 30 hari` kuning, kedaluwarsa merah).
- \[x\] **Deteksi Hosting Provider \& Lokasi Server:** Mengambil record DNS `A` dan `CNAME` via **Cloudflare DoH**, lalu menggunakan IPv4 dari record `A` untuk memanggil `https://ipapi.co/<ip>/json/` guna menampilkan nama penyedia hosting/CDN (misal: Vercel, Cloudflare, Netlify), ASN, kota, dan negara server.

### Fitur 5 — Pilar 3: Audit UX \& Mobile Readiness

> Mengevaluasi kenyamanan antarmuka pengguna dan memberikan rekomendasi perbaikan praktis.

- \[x\] Menampilkan **Skor UX \& Accessibility (`0–100`)** dari kategori `accessibility` Lighthouse.
- \[x\] Menampilkan metrik **Visual Stability (*CLS — Cumulative Layout Shift*)** untuk mendeteksi apakah tata letak elemen bergeser saat halaman dimuat.
- \[x\] Mengekstrak 3–5 **Saran Perbaikan Prioritas** dari daftar audit Lighthouse yang gagal/berbobot tinggi dalam bahasa yang mudah dipahami siswa RPL pemula.

### Fitur 6 — Client-Side Audit Report Export \& Theme Toggle

> Mengekspor laporan hasil evaluasi website ke perangkat pengguna.

- \[x\] Menggunakan `Blob API` bawaan browser untuk mengunduh file `.json` berisi seluruh hasil audit 3 pilar (muncul setelah proses audit selesai).
- \[x\] Menyediakan tombol *Dark Mode / Light Mode toggle* dengan preferensi tersimpan di `localStorage` (default: *Light Mode*).

### Fitur 7 — Responsive Design *(PC, Laptop, Tablet, HP)*

> Tampilan aplikasi harus nyaman di semua ukuran layar tanpa halaman terpisah.

- \[x\] Layout *fluid* berbasis breakpoint Tailwind (`1 / 2 / 3 kolom` mengikuti lebar layar): HP 1 kolom, tablet 2 kolom, laptop/PC 3 kolom.
- \[x\] Input font-size minimal `16px` agar iOS tidak auto-zoom saat fokus.
- \[x\] Target sentuh *(touch target)* chip & tombol diperbesar di layar kecil (`touch-manipulation`).
- \[x\] Progress steps menyesuaikan kolom: 2 (HP) → 3 (tablet) → 6 (desktop).
- \[x\] Nav, footer, dan kartu hasil menumpuk vertikal di HP, melebar mulai breakpoint `sm`/`md`/`lg`.

### Fitur 8 — Export Laporan PDF

> Menyediakan unduhan laporan dalam format PDF selain `.json`.

- \[x\] Tombol **PDF** muncul bersama tombol *Export JSON* setelah audit selesai.
- \[x\] Menggunakan `window.print()` + `@media print` bawaan browser *(zero dependency)* — pengguna memilih *Save as PDF* di dialog print.
- \[x\] Stylesheet cetak menyembunyikan nav, form, progress, idle state & toast; hasil audit dicetak rapi dengan kontras terang.

### Fitur 9 — Perbandingan Skor Mobile vs Desktop *(PageSpeed `strategy`)*

> Melihat selisih performa website di HP dibanding laptop/PC.

- \[x\] Memanggil PageSpeed Insights v5 **dua kali**: `strategy=mobile` lebih dulu; `strategy=desktop` **hanya dijalankan kalau mobile sukses** (menghemat kuota anonim yang gampang habis).
- \[x\] Menampilkan skor HP & Desktop berdampingan di kartu Performance beserta badge selisih (`Desktop +12`, dll).
- \[x\] Skor utama kartu Performance tetap **mobile** (sesuai fokus PRD); skor desktop adalah pembanding.
- \[x\] Kegagalan salah satu strategy tidak membatalkan audit — skor yang tersedia tetap ditampilkan.

### Fitur 10 — API Key Opsional, Cache \& Fallback API *(ketahanan data)*

> Menjaga seluruh data tetap tampil walau ada API publik yang rate-limit atau flaky.

- \[x\] **API key Google opsional** — input muncul di bawah kolom URL (*"Punya API key Google?"*). Key disimpan di `localStorage` (`gamon-ps-key`, dibungkus try/catch), **hanya** dikirim ke Google (`&key=`), tidak pernah ke endpoint lain.
- \[x\] **Cache Lighthouse** — hasil PageSpeed mentah disimpan di `localStorage` per `URL+strategy` selama **10 menit**, sehingga klik ulang tidak membakar kuota lagi.
- \[x\] **Fallback geo** — rantai `ipapi.co` → `ipwho.is` → `ipinfo.io` (semua CORS `*`); lanjut otomatis kalau salah satu 429/gagal.
- \[x\] **Fallback SSL** — `crt.sh` (timeout 20 detik, 1× retry) → **Cert Spotter** (`api.certspotter.com`).
- \[x\] **Badge error eksak** — kartu Performance/UX menampilkan *"Rate limit — coba ~1 menit lagi"* / *"PageSpeed gak bisa diakses"* alih-alih hanya *"Data gak tersedia"*.

---

## 6. Data Model \& Tech Stack

### Core Entities — In-Memory JavaScript Object *(sesaat per sesi audit)*

```
{
  "auditResult": {
    "auditedAt": "ISOString",
    "targetUrl": "string (e.g., https://example.com)",
    "domain": "string (e.g., example.com)",
    "performance": {
      "score": "number (0-100, strategy=mobile)",
      "lcp": "string (e.g., 1.8 s)",
      "fcp": "string (e.g., 0.9 s)",
      "totalSizeKb": "number",
      "strategy": {
        "mobile":  { "score": "number|null", "error": "string|null" },
        "desktop": { "score": "number|null", "error": "string|null" }
      }
    },
    "serverWeb": {
      "status": "online | offline",
      "latencyMs": "number",
      "ttfb": "string (e.g., 210 ms)",
      "isHttps": "boolean",
      "ssl": {
        "issuer": "string",
        "validUntil": "ISOString",
        "daysRemaining": "number"
      },
      "hosting": {
        "ip": "string",
        "provider": "string",
        "asn": "string",
        "location": "string",
        "dnsRecords": ["string"]
      }
    },
    "uxQuality": {
      "accessibilityScore": "number (0-100)",
      "cls": "string (e.g., 0.02)",
      "recommendations": [
        {
          "title": "string",
          "savings": "string"
        }
      ]
    }
  }
}
```

### Tech Stack \& Aturan Coding

| Layer | Teknologi |
| --- | --- |
| **Backend Host** | Google Apps Script (`Code.gs` — maksimal **15 baris** kode hanya untuk menyajikan HTML) |
| **Frontend** | Single-file HTML (`Index.html`) — Vanilla JavaScript (ES6+ `async/await` \& `Promise.allSettled`) + Tailwind CSS via CDN |
| **Grafik** | Tidak memerlukan library grafik eksternal — gunakan *progress bar* / cincin skor CSS/SVG ringan ala Apple |

> ⚠️ **Aturan Keras:** Dilarang menggunakan `google.script.run` atau `UrlFetchApp` untuk memanggil API eksternal. Seluruh permintaan jaringan keluar **wajib** dieksekusi langsung melalui `fetch()` di dalam browser klien.

---

## API Reference

Semua endpoint dipanggil langsung dari browser. Tanpa API Key pun jalan (kuota anonim per-IP); PageSpeed bisa dioptimalkan dengan API key Google pribadi **opsional**.

| # | Provider | Endpoint | Kegunaan | CORS |
| --- | --- | --- | --- | --- |
| 1 | **Google PageSpeed Insights v5** | `…&category=performance&category=accessibility&strategy=mobile` **dan** `…&strategy=desktop` | Skor Performa, UX/Accessibility, LCP, FCP, CLS, TTFB, \& saran perbaikan | ✅ `*` |
| 2 | **Cloudflare DoH** | `https://cloudflare-dns.com/dns-query?name=<domain>&type=<TYPE>` <br>Header: `Accept: application/dns-json` | Record DNS utama (`A` dan `CNAME`) | ✅ `*` |
| 3 | **crt.sh** *(retry 20s)* | `https://crt.sh/?q=<domain>&output=json` | Info penerbit (*issuer*) dan masa berlaku sertifikat SSL | ✅ `*` |
| 3b | **Cert Spotter** *(fallback)* | `https://api.certspotter.com/v1/issuances?domain=<domain>&include_subdomains=false&expand=dns_names` | Cadangan info SSL kalau crt.sh flaky | ✅ `*` |
| 4 | **ipapi.co** *(utama)* | `https://ipapi.co/<ip>/json/` | Deteksi Hosting Provider/ISP, ASN, kota, dan negara server | ✅ |
| 4b | **ipwho.is** *(fallback 1)* | `https://ipwho.is/<ip>` | Cadangan provider/ASN/lokasi kalau ipapi 429 | ✅ `*` |
| 4c | **ipinfo.io** *(fallback 2)* | `https://ipinfo.io/<ip>/json` | Cadangan terakhir provider/ASN/lokasi | ✅ `*` |

---

## Aspek Pendukung (Product, UX \& System Design)

### A. Edge Cases \& Error Handling

1. **Isolasi Kegagalan API (`Promise.allSettled`)** — Jika salah satu API publik gagal merespons atau terkena *rate limit*, proses audit tidak boleh gagal total. Kartu modul terkait menampilkan status ringkas *"Data tidak tersedia"* sementara modul lainnya tetap tampil normal.
2. **Kuota Anonim PageSpeed API Penuh (HTTP 429)** — Karena pemanggilan tanpa API key memakai kuota IP pengguna, jika PageSpeed mengembalikan status `429 Too Many Requests`, sistem menampilkan pesan ramah *"L lagi rame — coba lagi 1 menit lagi, atau pasang API key Google"* sementara hasil pengecekan Server Web, SSL, dan Hosting tetap ditampilkan utuh. Desktop strategy otomatis dilewati kalau mobile gagal (hemat 1 kuota), dan hasil Lighthouse di-cache 10 menit agar klik ulang tidak membakar kuota.
3. **Deteksi CDN / Edge Hosting** — Jika penyedia hosting terdeteksi sebagai Cloudflare, Vercel, atau Netlify, tampilkan label informatif bahwa website berjalan di jaringan *Edge/CDN* modern.

### B. UI/UX Guidelines \& Design System

**Filosofi:** Minimalis ala *Apple Human Interface Guidelines* dan *Google Material You*. **Dilarang keras** menggunakan dekorasi cyberpunk, efek neon glow berlebihan, ilustrasi robot/hacker, matriks kode bergerak, atau elemen visual hiperbola (*AI slop*). Fokus utama: kejelasan informasi, *whitespace* lega, dan kemudahan membaca bagi siswa pemula.

#### Palet Warna \& Glassmorphism

| Peran | Nilai | Token |
| --- | --- | --- |
| Latar utama *(Light Mode — default)* | `#F5F5F7` | `bg-zinc-100` |
| Latar utama *(Dark Mode — toggle)* | `#000000` | `bg-zinc-950` |
| Permukaan kartu *(frosted glass)* | Putih/hitam transparan + blur | `bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl` |
| Border kartu | Nyaris tak terlihat | `border-black/5 dark:border-white/10` + `shadow-sm` |
| Sudut kartu / tombol \& pill | Membulat konsisten | `rounded-2xl` / `rounded-full` |
| **Aksen utama** | Apple Blue | `#0071E3` |
| Semantik — Optimal / Aman (`90–100`) | Tenang | `emerald-600` |
| Semantik — Perlu Optimasi (`50–89`) | Tenang | `amber-600` |
| Semantik — Lambat / Bermasalah (`< 50`) | Tenang | `rose-600` |

#### Tipografi \& Visualisasi Data *(Anti-Wall of Text)*

- **Font:** *System font stack* (`-apple-system, BlinkMacSystemFont, "Inter", sans-serif`) untuk teks umum; `font-mono` **hanya** untuk angka IP, waktu (`ms`/`s`), dan DNS Record.
- **Hierarki Visual:** *Inverted Pyramid* — angka skor dan metrik utama tampil besar \& tebal, diikuti label dan penjelasan singkat di bawahnya.
- **Interaksi \& Aksesibilitas:** Mendukung *press effect* halus pada tombol, menghormati preferensi sistem `prefers-reduced-motion`, dan menampilkan indikator progres bertahap selama PageSpeed API memproses halaman (5–10 detik).

#### Tata Letak \& Interaksi

- **Top Navigation \& Hero Search:** Header super ringkas berisi nama **GAMON**, tombol *Dark Mode toggle*, tombol *GitHub*, dan tombol *Export JSON* *(muncul setelah audit selesai)*. Di bawahnya kolom pencarian lebar berbentuk kapsul (*pill search bar*) dengan tombol **"Mulai Gamon"** dan 3 *quick chips* contoh website.
- **Bento Grid 3 Pilar:**
    - *Baris Atas (3 Kartu Skor Utama):* **Skor Performa**, **Status Server \& SSL**, dan **Skor UX \& Mobile**.
    - *Baris Bawah (2 Kolom Detail):* Kolom kiri berisi **Metrik Server \& Hosting** (*TTFB*, *Hosting Provider*, Lokasi Server, Masa Berlaku SSL); Kolom kanan berisi **Core Web Vitals \& Saran Perbaikan Praktis** (*LCP*, *FCP*, *CLS*, dan daftar rekomendasi).

### C. Struktur File Project

```
/ (Root Project GAS)
├── README.md          # README utama repo
├── docs/
│   ├── banner.svg     # Banner header README/PRD
│   └── PRD-GAMON.md # Dokumen ini
├── appsscript.json    # Manifest GAS (V8 runtime, webapp)
├── .clasp.json        # Konfigurasi clasp
├── Code.gs            # Entry point doGet() — hanya menyajikan Index.html
└── Index.html         # Single-page UI (Tailwind) + Client-Side Audit Engine
```

### D. Topologi Sistem \& Alur Pemrosesan Data

Seluruh beban pemrosesan, pengujian server, dan pengambilan data API terjadi **100% di sisi klien (Browser Pengguna)**. Server Google Apps Script hanya berperan sebagai pengirim file statis (`Index.html`) pada permintaan awal.

```
flowchart TB
    subgraph load["1 · Initial Load — 1× Request"]
        B["🌐 Browser Pengguna"] -->|"HTTP GET"| G["Code.gs · doGet()"]
        G -->|"Render Index.html"| B
    end

    subgraph pipeline["2 · On-Demand Audit Pipeline — 100% Client-Side · Zero Quota"]
        IN["Input URL Website"] --> V{"Validasi<br/>(blokir IP privat)"}
        V -->|OK| P1 & P2 & P3 & P4

        P1["⏱ HTTP Reachability<br/>fetch no-cors · 5s"]:::c1
        P2["☁️ Cloudflare DoH<br/>DNS A & CNAME"]:::c2
        P3["🔒 crt.sh SSL Info<br/>Issuer & Sisa Hari"]:::c2
        P4["⚡ PageSpeed API v5<br/>Performa · TTFB · UX"]:::c3

        P1 --> AGG
        P2 -->|"Ekstrak IPv4 pertama"| S2
        P3 --> AGG
        P4 --> AGG

        S2{"Ada IP A?"}
        S2 -->|Ya| Q1["📍 ipapi.co<br/>Hosting · ASN · Lokasi"]:::c4
        S2 -->|Tidak| SKIP["Lewati Tahap 2<br/>tanpa error"]:::skip

        Q1 --> AGG
        SKIP --> AGG
    end

    AGG["📦 Agregasi State Memori<br/>auditResult — tanpa DB"]:::agg
    AGG --> UI["🧱 Render Bento Grid 3 Pilar"]
    AGG --> EXP["⬇️ Export Laporan .JSON"]

    classDef c1 fill:#E8F1FD,stroke:#0071E3,color:#1d1d1f
    classDef c2 fill:#F0F9FF,stroke:#38BDF8,color:#1d1d1f
    classDef c3 fill:#FFF7ED,stroke:#F59E0B,color:#1d1d1f
    classDef c4 fill:#ECFDF5,stroke:#10B981,color:#1d1d1f
    classDef agg fill:#EEF2FF,stroke:#6366F1,color:#1d1d1f
    classDef skip fill:#F4F4F5,stroke:#A1A1AA,color:#71717A
```

#### Urutan Proses Eksekusi (Execution Pipeline)

1. **Tahap 1 — Eksekusi Paralel Awal (`Promise.allSettled`):** Begitu tombol **"Mulai Gamon"** diklik, browser menjalankan 4 tugas secara bersamaan:
    - Mengukur keterjangkauan \& *latency* HTTP ke `targetUrl` (`mode: 'no-cors'`).
    - Mengambil DNS Records (`A`, `CNAME`) dari **Cloudflare DoH**.
    - Mengambil informasi penerbit dan masa berlaku sertifikat SSL dari **crt.sh**.
    - Menjalankan audit performa, *TTFB*, *Core Web Vitals*, dan *UX/Accessibility* melalui **Google PageSpeed Insights API v5**.
2. **Tahap 2 — Resolusi IP \& Deteksi Hosting:**
    - Sistem membaca alamat IPv4 pertama dari hasil DNS record `A` pada Tahap 1.
    - Jika IP ditemukan, browser memanggil **ipapi.co** untuk mendeteksi nama penyedia hosting/CDN, ASN, dan lokasi geografis server.
    - Jika DNS record `A` tidak ditemukan, Tahap 2 dilewati dengan rapi tanpa menyebabkan *error*.
3. **Tahap 3 — Agregasi \& Penyajian:**
    - Seluruh hasil Tahap 1 \& 2 digabung menjadi satu objek JSON di memori RAM browser, dirender ke dalam tata letak *Bento Grid 3 Pilar*, dan mengaktifkan tombol *Export JSON*.

### E. Spesifikasi Lingkungan Google Apps Script \& Browser Sandbox

#### 1. Lingkungan Eksekusi (GAS Iframe Sandbox)

- **Rendering Mode:** `Code.gs` wajib menggunakan `HtmlService.createHtmlOutputFromFile('Index')` dengan `.setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)` dan `.addMetaTag('viewport', 'width=device-width, initial-scale=1')`.
- **Isolasi Iframe:** Karena aplikasi berjalan di dalam *sandboxed iframe* (`*.googleusercontent.com`), kode JavaScript **dilarang** menggunakan `window.history.pushState()` dan wajib membungkus akses `localStorage` (untuk tema *Dark Mode*) di dalam blok `try-catch` agar tidak memicu *SecurityError* pada mode *Incognito* atau browser ketat.

#### 2. Kebijakan CORS \& Network Pipeline

| Jenis Permintaan | Mode `fetch` | Keterangan |
| --- | --- | --- |
| Target Reachability \& Latency | `no-cors` + `cache: 'no-store'` | Dihitung dengan `performance.now()`; tetap terukur meski target memblokir CORS |
| 4 API Audit Publik | `cors` (standar) | Google PageSpeed Insights v5, Cloudflare DoH, crt.sh, dan ipapi.co mengizinkan akses lintas domain |

#### 3. Spesifikasi Deployment (GAS Web App)

- **Hosting Platform:** Google Apps Script Web App (`script.google.com`) dengan tipe proyek `clasp` `webapp`.
- **Access Policy:** *Execute as: Me (Owner)* · *Who has access: Anyone (Anonymous/Public)* — pengguna dapat langsung memakai aplikasi tanpa login akun Google.
- **Environment Variables:** Tidak ada `.env` atau *secrets* (`PropertiesService` tidak digunakan) — seluruh API bersifat publik tanpa autentikasi.
