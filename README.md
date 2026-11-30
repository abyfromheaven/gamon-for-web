<div align="center">

<img src="docs/banner.svg" alt="GAMON — Know your site. In one click." width="100%"/>

# GAMON <br> (Gagal Move-on dari Website Lemot)

**Website performance, server health & UX audit — in one click.**

No login. No database. No quota. Runs **100% in your browser**, hosted free on Google Apps Script.

[![License: MIT](https://img.shields.io/badge/License-MIT-0071E3.svg)](LICENSE)
[![Apps Script](https://img.shields.io/badge/Google%20Apps%20Script-V8-4285F4.svg)](https://developers.google.com/apps-script)
[![Open Source](https://img.shields.io/badge/Open%20Source-♥-ff6b6b.svg)](https://github.com/abyfromheaven/GAMON)
[![PRD](https://img.shields.io/badge/PRD-Docs-blueviolet.svg)](docs/PRD-GAMON.md)
[![Client-Side](https://img.shields.io/badge/Processing-100%25%20client--side-brightgreen.svg)](#-how-it-works)

[Features](#-what-you-get) · [How it works](#-how-it-works) · [Quick start](#-quick-start) · [Tech](#️-tech-stack) · [Contributing](#-contributing)

</div>

---

## 🎯 What you get

<table>
<tr>
<td width="50%">

### ⚡ Pilar 1 — Performance
Lighthouse score **0–100**, Core Web Vitals (**LCP · FCP**), and total page weight — all from Google PageSpeed Insights v5.

### 🛡️ Pilar 2 — Server & SSL
Online/offline + latency, **TTFB**, HTTPS status, cert **issuer & days remaining** (color-coded), hosting provider, ASN, server location, DNS `A` / `CNAME`.

</td>
<td width="50%">

### 📱 Pilar 3 — UX & Mobile
Accessibility score, **CLS** (layout stability), and **top fix suggestions** written in plain language — no jargon walls.

### 🎁 Bonus
- 📱 **Responsive** — works on HP, tablet, laptop & PC (fluid 1→2→3 col grid)
- ⚖️ **HP vs Desktop score** — PageSpeed run twice (`strategy=mobile` + `strategy=desktop`) with delta badge
- 🌗 Dark / Light mode (persisted)
- ⬇️ **Export** as `.json` or **PDF** (print dialog → Save as PDF)
- 🚫 Private IPs & `localhost` blocked
- 🧩 One API failing ≠ whole audit fails (fallback chains: geo `ipapi→ipwho→ipinfo`, SSL `crt.sh→certspotter`)
- 🔑 Optional Google API key (localStorage) to dodge PageSpeed rate limits + 10-min Lighthouse cache

</td>
</tr>
</table>

---

## 🖼️ Preview

<img src="docs/ui-preview.svg" alt="GAMON bento grid UI preview" width="100%"/>

<sub>Clean bento grid · Apple-style typography · glassmorphism — no neon cyberpunk slop.</sub>

---

## ⚙️ How it works

<img src="docs/architecture.svg" alt="GAMON architecture diagram" width="100%"/>

**The golden rule:** Google Apps Script only serves `Index.html` **once**. After that, your browser does everything — so we never burn GAS `UrlFetchApp` quota (there is none to burn).

| # | Provider | What it gives us | Key needed? |
| - | -------- | ---------------- | ----------- |
| 1 | [PageSpeed Insights v5](https://developers.google.com/speed/docs/insights/v5/get-started) | Scores, CWV, TTFB, fixes — run with `strategy=mobile` + `strategy=desktop` | ❌ |
| 2 | [Cloudflare DoH](https://developers.cloudflare.com/1.1.1.1/dns-over-https/json-format/) | DNS `A` & `CNAME` | ❌ |
| 3 | [crt.sh](https://crt.sh/) | SSL issuer & expiry | ❌ |
| 4 | [ipapi.co](https://ipapi.co/) | Hosting, ASN, geo | ❌ |

**Pipeline:** validate URL → `Promise.allSettled` (5 parallel checks: reach, DNS, SSL, PageSpeed ×2) → extract IPv4 → geo lookup (optional) → aggregate in memory → render → export `.json` / PDF.

---

## 🚀 Quick start

### Prerequisites
- [Node.js](https://nodejs.org/) 18+
- A Google account
- [`clasp`](https://github.com/google/clasp) installed globally: `npm i -g @google/clasp`

### 1. Clone & login

```bash
git clone https://github.com/abyfromheaven/GAMON.git
cd GAMON
clasp login
```

### 2. Push the code

```bash
clasp push
```

> Already have your own script? Just overwrite `.clasp.json` with your `scriptId`.

### 3. Deploy as Web App

```bash
clasp deploy --description "GAMON"
```

Or via the editor: **Deploy → New deployment → Web app**
- **Execute as:** Me
- **Who has access:** Anyone

### 4. Open the URL 🎉

Paste any public site → hit **Start Audit** → read your scores → export JSON if you want.

---

## 🛠️ Tech stack

| Layer | Choice |
| ----- | ------ |
| Hosting | Google Apps Script Web App (`doGet` only) |
| Frontend | Single `Index.html` · Vanilla JS (ES6+) · Tailwind CDN |
| Network | Browser `fetch()` only — **never** `UrlFetchApp` |
| State | In-memory object · no DB · no Sheets |
| Design | Apple HIG–inspired · system fonts · glass surfaces |

```
GAMON/
├── Code.gs              # doGet() — serves Index.html (~7 lines)
├── Index.html           # UI + full client-side audit engine
├── appsscript.json      # Manifest (V8, Asia/Jakarta)
├── .clasp.json          # clasp project config
├── LICENSE              # MIT
├── docs/
│   ├── banner.svg
│   ├── architecture.svg
│   ├── ui-preview.svg
│   └── PRD-GAMON.md  # Full product requirements
└── README.md
```

---

## 📦 Export format

Audit result is a plain JSON object — easy to diff, store, or feed into other tools:

```json
{
  "auditedAt": "2026-01-15T10:30:00.000Z",
  "targetUrl": "https://example.com",
  "domain": "example.com",
  "performance": { "score": 86, "lcp": "1.8 s", "fcp": "0.9 s" },
  "serverWeb": {
    "status": "online",
    "latencyMs": 142,
    "ttfb": "210 ms",
    "isHttps": true,
    "ssl": { "issuer": "Let's Encrypt", "daysRemaining": 89 },
    "hosting": { "ip": "…", "provider": "Vercel", "location": "…" }
  },
  "uxQuality": {
    "accessibilityScore": 92,
    "cls": "0.02",
    "recommendations": [{ "title": "…", "savings": "Save ~0.4s" }]
  }
}
```

---

## 🧪 Error handling (by design)

| Situation | What you see |
| --------- | ------------|
| One API down / rate-limited | That card says *Data unavailable* — rest still works |
| PageSpeed **429** | Friendly toast: try again in a minute · server/SSL still shown |
| No DNS `A` record | Geo step skipped cleanly, no crash |
| Target offline | Red status + other checks still attempted |
| Private IP / localhost | Blocked at validation with a clear message |

---

## 🤝 Contributing

PRs, issues & ideas welcome — keep it **simple, client-side, and quota-free**.

1. Fork it
2. Create your branch: `git checkout -b feat/cool-thing`
3. Commit: `git commit -m "Add cool thing"`
4. Push & open a PR

Please keep the hard rules intact:
- ❌ No `UrlFetchApp` / `google.script.run` for external APIs
- ❌ No database, login, or monitoring loops
- ✅ Everything runs in the browser with `fetch()`

---

## 📄 License

Released under the [MIT License](LICENSE) — free to use, fork & ship.

```text
MIT · © GAMON contributors
```

---

<div align="center">

**GAMON** — pantau (to monitor) + in. Know your site, in one click.

<img src="docs/banner.svg" alt="GAMON" width="100%"/>

</div>
