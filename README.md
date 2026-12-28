# EduPlanner Desktop

**オフライン授業計画デスクトップアプリ / Offline lesson planning app for educators**

---

## 日本語

### 概要

EduPlanner は、教員のためのオールインワン授業計画デスクトップアプリです。完全オフラインで動作し、すべてのデータはローカルの SQLite データベースに保存されます。クラウドアカウントやインターネット接続は不要です。

### 機能

- **生徒管理** -- 生徒名簿、プロフィール管理、CSV一括インポート
- **クラス管理** -- クラス作成、生徒の所属管理
- **出席管理** -- ワンタップで出席・欠席・遅刻を記録、出席率の自動集計
- **成績管理** -- 評価項目の作成、スコア入力、平均点の自動計算
- **授業計画** -- 目標・教材・手順を含む授業計画の作成、ステータス管理
- **時間割** -- 曜日別の週間スケジュール作成
- **タスク・プロジェクト** -- 個人タスクの優先度・期限・進捗管理
- **ノート** -- 生徒・クラス・授業に紐づくメモ、タグ・ピン留め対応
- **デイリープランナー** -- 日・週表示のカレンダー、タイムブロック管理
- **多言語対応** -- 日本語・英語 UI 切り替え
- **用語カスタマイズ** -- 教育機関タイプに合わせた用語設定（小中高・大学・専門学校・塾）
- **データエクスポート** -- JSON形式でのバックアップ

### 技術スタック

| 領域 | 技術 |
|------|------|
| フレームワーク | Electron 34 + Vite 6 |
| フロントエンド | React 19, TypeScript, Tailwind CSS 4 |
| UIコンポーネント | Radix UI (shadcn/ui) |
| データベース | SQLite (Prisma ORM) |
| 国際化 | i18next / react-i18next |
| ビルド | electron-builder |

### セットアップ

初回起動時にローカルの SQLite を自動で初期化します。既存のデータと分けて試すには、起動前に環境変数 `EDUPLANNER_DEV_USER_DATA` に空のディレクトリを指定してください。

```bash
# リポジトリをクローン
git clone https://github.com/koach08/eduplanner-desktop.git
cd eduplanner-desktop

# 依存関係をインストール
npm install

# 開発サーバーを起動
npm run dev

# ビルド（macOS）
npm run build:mac

# ビルド（Windows）
npm run build:win

# ビルド（Linux）
npm run build:linux
```

---

## English

### Overview

EduPlanner is an all-in-one lesson planning desktop app for educators. It works completely offline -- all data is stored in a local SQLite database. No cloud account or internet connection required.

### Features

- **Student Management** -- Student roster, profiles, and CSV bulk import
- **Class Management** -- Create classes and manage student enrollment
- **Attendance Tracking** -- One-tap attendance marking (present, absent, late, excused) with automatic rate calculation
- **Grade Management** -- Create grade topics, enter scores, auto-calculated averages
- **Lesson Planning** -- Create lesson plans with objectives, materials, and procedures; track status (Draft > Planned > Completed)
- **Timetable** -- Build a weekly class schedule by day
- **Tasks & Projects** -- Personal task management with priority, due dates, and progress tracking
- **Notes** -- Quick notes linked to students, classes, or lessons with tags and pinning
- **Daily Planner** -- Day and week calendar view with time blocks, events, reminders, and deadlines
- **Bilingual UI** -- Switch between Japanese and English
- **Custom Terminology** -- Adapt terms to your institution type (K-12, University, Vocational School, Cram School)
- **Data Export** -- Back up all data as a JSON file

### Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Electron 34 + Vite 6 |
| Frontend | React 19, TypeScript, Tailwind CSS 4 |
| UI Components | Radix UI (shadcn/ui) |
| Database | SQLite (Prisma ORM) |
| i18n | i18next / react-i18next |
| Build | electron-builder |

### Setup

The app initializes its local SQLite database on first launch. To try it without using your existing data, set `EDUPLANNER_DEV_USER_DATA` to an empty directory before starting development mode.

```bash
# Clone the repository
git clone https://github.com/koach08/eduplanner-desktop.git
cd eduplanner-desktop

# Install dependencies
npm install

# Start development server
npm run dev

# Build for macOS
npm run build:mac

# Build for Windows
npm run build:win

# Build for Linux
npm run build:linux
```

### Project Structure

```
eduplanner-desktop/
├── electron/           # Electron main process
│   ├── main.ts         # App entry point, window creation
│   ├── preload.ts      # Context bridge API
│   ├── database.ts     # Prisma + SQLite initialization
│   └── ipc/            # IPC handlers for each module
├── src/                # React renderer process
│   ├── components/     # UI components (layout, modules, shared, ui)
│   ├── pages/          # Route pages
│   ├── hooks/          # Custom React hooks
│   ├── i18n/           # i18next configuration
│   ├── messages/       # Translation files (en.json, ja.json)
│   └── types/          # TypeScript type definitions
├── prisma/             # Database schema and migrations
│   └── schema.prisma   # SQLite schema (14 models)
└── electron-builder.yml # Build configuration (macOS, Windows, Linux)
```

---

## License / ライセンス

[AGPL-3.0](LICENSE). Copyright (C) 2026 koach08. See [CONTRIBUTING.md](CONTRIBUTING.md) to contribute.
Versions published earlier under the MIT License remain available under MIT.

AGPL-3.0 で公開しています。協力方法は [CONTRIBUTING.md](CONTRIBUTING.md) をご覧ください。以前 MIT で公開した版は、引き続き MIT で利用できます。
