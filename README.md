# My-Bookmarks: AI-Powered Bookmark Management Tool

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Angular](https://img.shields.io/badge/Angular-21+-DD0031?logo=angular)
![Node](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma)

### 📌 Project Overview
**My-Bookmarks** is a link management tool specifically designed for modern teams. More than just a list of links, it organizes your collective knowledge through a hierarchical taxonomy and automated information extraction.

---

### 🔥 Key Features

*   **✨ Automatic Metadata Extraction**: Paste a URL and let the system automatically fetch the title and description using web scraping.
*   **📂 Three-Tier Taxonomy**: Organize your links into folders, subfolders, and sub-subfolders for perfect classification.
*   **🌍 Multi-language Support (i18n)**: Fully localized interface in **English** and **Spanish**, with real-time switching.
*   **🔒 Per-Bookmark Privacy**: Toggle visibility between Private and Shared (Team/Tenant) for every link.
*   **🔍 Instant Search**: Real-time reactive filtering of bookmarks powered by Angular Signals.
*   **💅 Premium Design**: Modern UI following Vercel and Tailwind CSS 3 design principles with Glassmorphism effects.

---

### 🛠️ Tech Stack

#### Frontend
*   **Core**: Angular 21 (Standalone Components, Signals, Resource API).
*   **Styling**: Tailwind CSS 3 with a customized design system.
*   **i18n**: Transloco for translation management.
*   **Icons**: Ng-Icons (Lucide).

#### Backend
*   **API**: Node.js + Express + TypeScript.
*   **ORM**: Prisma.
*   **Database**: SQLite (Zero configuration needed).
*   **Metadata Engine**: Cheerio and Node-fetch for metadata scraping.

---

### 🚀 Installation & Setup

#### Prerequisites
*   Node.js 18 or higher.
*   NPM 10+.

#### 1. Clone the repository
```bash
git clone https://github.com/your-user/my-bookmarks.git
cd my-bookmarks
```

#### 2. Backend Configuration
```bash
cd backend
npm install
# Sync database schema (SQLite)
npx prisma db push
# Generate Prisma Client
npx prisma generate
# Start dev server (http://localhost:3000)
npm run dev
```

#### 3. Frontend Configuration
```bash
cd ../frontend
npm install
# Start local application (http://localhost:4200)
npm start
```

---

### 🏗️ Project Structure

```text
my-bookmarks/
├── frontend/           # Angular Application
│   ├── src/app/
│   │   ├── features/   # Bookmarks and Categories UI
│   │   ├── core/       # Services and i18n Loaders
│   │   └── shared/     # Common Components (Sidebar, Logo)
├── backend/            # Express REST API
│   ├── src/            # Controllers and Route Logic
│   └── prisma/         # DB Schema and SQLite database
└── walkthrough.md      # Detailed feature summary
```

---

### 📄 License
This project is for private use and technical demonstrations of full-stack development with Angular.

---
*Developed by Alfredo Sánchez Rodríguez*
