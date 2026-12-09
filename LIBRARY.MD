# LIBRARY.MD — DANH MỤC THƯ VIỆN ĐƯỢC PHÉP SỬ DỤNG TRONG DỰ ÁN

## 1. Android Client (`apps/android/`)
- **Kotlin Standard Library & Coroutines:** `org.jetbrains.kotlin:kotlin-stdlib:1.9.24`, `kotlinx-coroutines-android:1.8.1`
- **Jetpack Compose (BOM 2024.06.00):**
  - `androidx.compose.ui:ui`
  - `androidx.compose.ui:ui-graphics`
  - `androidx.compose.ui:ui-tooling-preview`
  - `androidx.compose.material3:material3`
  - `androidx.activity:activity-compose:1.9.0`
  - `androidx.lifecycle:lifecycle-viewmodel-compose:2.8.2`
- **Serialization & Networking:** `org.jetbrains.kotlinx:kotlinx-serialization-json:1.6.3`
- **Unit Testing:** `junit:junit:4.13.2`

## 2. Backend & CMS (`Backend/`)
- **Runtime:** Node.js `v20.x`, TypeScript `5.x`
- **Core Built-in Modules & SQLite3:** `http`, `fs`, `path`, `crypto`, `net`, `sqlite3` / `node:sqlite` / SQLite CLI bridge, `express` (hoặc zero-dependency HTTP router + Express-compatible middleware)

## 3. Web Game Portal (`apps/web/`)
- **HTML5 Canvas 2D API**, **Web Audio API**, **ES2022 Modules**, **CSS3 Glassmorphism**
