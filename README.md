# 6ixINVBot

![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=flat&logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-Vite-61DAFB?style=flat&logo=react&logoColor=black)
![Express](https://img.shields.io/badge/Express-5.x-000000?style=flat&logo=express&logoColor=white)
![Telegram](https://img.shields.io/badge/Telegram-Bot%20%2B%20Web%20App-26A5E4?style=flat&logo=telegram&logoColor=white)
![Google Sheets](https://img.shields.io/badge/Google%20Sheets-API%20v4-34A853?style=flat&logo=google-sheets&logoColor=white)
![Render](https://img.shields.io/badge/Hosted%20on-Render-46E3B7?style=flat&logo=render&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-yellow?style=flat)

A Telegram bot with a Web App for tracking inventory mismatches and managing stock. Staff submit end-of-shift counts through an in-Telegram form; the admin reviews and pushes updates directly to Google Sheets.

---

## Features

- **Telegram Web App** — multi-page form for submitting inventory counts, built with React
- **Mismatch Reporting** — only changed products are included in the report sent to the admin
- **Google Sheets Integration** — admin can push inventory updates from Telegram with one button
- **Restock Alerts** — automatically checks stock and notifies admin of items below threshold
- **Telegram InitData Validation** — form submissions are verified using HMAC to ensure they originate from Telegram

---

## Tech Stack

| Layer | Tech |
|---|---|
| Backend | Node.js, Express 5 |
| Frontend | React, Vite |
| Bot | node-telegram-bot-api |
| Data | Google Sheets API v4 |
| Hosting | Render |

---

## Architecture

```
Telegram Client
    │
    ├── /six command → inline keyboard
    │       ├── Start a Count → opens React Web App
    │       ├── Request Restock → checks sheet, alerts admin
    │       ├── Reset → clears session
    │       └── Help → usage instructions
    │
    └── Web App (React)
            │
            ├── GET /api/all-products → fetches product list from Google Sheets
            └── POST /form → submits count, sends Telegram message to admin
                                │
                                └── [Update Google Sheets] button → patches sheet rows
```

---

## Setup

### Prerequisites

- Node.js v18+
- A Telegram bot token from [@BotFather](https://t.me/BotFather)
- A Google Cloud service account with Sheets API enabled
- A public HTTPS URL (e.g. Render, ngrok for local dev)

### Install

```bash
npm run build
```

This installs backend and frontend dependencies and builds the React app.

### Environment Variables

Copy `.env.example` and fill in your values:

```bash
cp .env.example .env
```

| Variable | Description |
|---|---|
| `PORT` | Server port (default: 5000) |
| `TELEGRAM_TOKEN` | Bot token from BotFather |
| `PUBLIC_URL` | Your app's public HTTPS URL |
| `ADMIN_CHAT_ID` | Admin or admin group Telegram chat ID |
| `SHEET_ID` | Google Spreadsheet ID |
| `GOOGLE_SERVICE_ACCOUNT_BASE64` | Base64-encoded service account JSON |
| `SHEET_RANGE` | Sheet range to read (default: `Sheet1!A:D`) |
| `SHEET_NAME` | Sheet name for updates (default: `Sheet1`) |

To encode your service account credentials:

```bash
# Linux / Mac
cat credentials.json | base64
 
# Windows (PowerShell)
[Convert]::ToBase64String([IO.File]::ReadAllBytes("credentials.json"))
```

### Run

```bash
npm run start
```

### Local Development (Frontend)

```bash
cd frontend/tgbot_web
npm run dev
```

Vite proxies `/api` and `/form` to `http://localhost:5000`.

---

## Google Sheet Format

The sheet must have a header row as the first row:

| ProductID | SKU | Name | Quantity |
|---|---|---|---|
| 1001 | SKU-001 | Product A | 12 |

---

## Security Notes

- **Form submissions** are validated using Telegram's HMAC-based `initData` verification — only requests originating from the Telegram Web App are accepted in production
- **`/api/all-products`** is intentionally public — the product list is not sensitive data, and authentication on this endpoint caused reliability issues due to session state depending on bot activity
- **Sessions** are stored in-memory — they are cleared on server restart
- **Secrets** are never committed — `.env` and `.ckey` are in `.gitignore`
