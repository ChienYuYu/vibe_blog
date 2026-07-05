# Full-Stack Light-Weight Blog System 輕量級全端部落格系統

本專案是一個兼具高安全性、輕量化、極致排版還原與自適應現代網頁佈局的「個人技術部落格系統」。專案分為三大區塊：基於 Node.js + SQLite 的後端 RESTful API、基於 Vue 3 的 Admin 管理後台，以及基於 Vue 3 + Vue Router 的前端訪客公開瀏覽頁面。

這個專案是為了練習 **Vibe Coding** 的成果。開發過程中完全透過與 AI 進行自然語言對話，在短時間內快速修正程式碼、調整 CSS 排版、校正時區落差以及擴充功能，體驗「以直覺和想法驅動開發（Vibe Coding）」的現代化流程。

---

## 🎯 初始 Prompt (The First Vibe)

專案的一切起點源自於這段最核心的規格需求：

> 幫我寫個blog後端,使用nodejs+sqlite;
> 功能:
> #讀取文章(多筆&單筆)
> #新增文章
> #修改文章
> #刪除文章
> 
> 其中因應要做分頁, 讀取文章要能支援;
> 加上登入驗證權限才能新增、編輯、刪除;
> 只有一個admin使用者能做新增、編輯、刪除;

---

## 🚀 專案技術棧 (Tech Stack)

### 1. 後端 (Backend)
*   **執行環境:** Node.js
*   **框架:** Express.js (處理 RESTful API 路由與 Middleware)
*   **資料庫:** SQLite3 (輕量級嵌入式資料庫，支援記憶體調試與實體持久化儲存)
*   **身份驗證:** JSON Web Token (JWT) + `bcryptjs` 密碼雜湊加密
*   **檔案上傳:** `multer` (處理圖片靜態資源本地自動化管理)

### 2. Admin 管理後台 & 前端公開頁面 (Frontend)
*   **核心框架:** Vue 3 (全採用 Composition API `<script setup>`)
*   **路由管理:** Vue Router 4 (網址參數化與 HTML5 History 模式切換)
*   **HTTP 請求:** Axios (並於後台整合 Request 攔截器自動注入 JWT Token)
*   **切版與樣式:** 純 CSS Grid / Flexbox 現代響應式佈局 (解除任何第三方 UI 框架包袱)

---

## 💡 核心設計特點與技術亮點

1.  **純天然排版還原技術 (`pre-wrap` 應用)**
    無需引進繁重的 Markdown 編輯器或富文本套件。本專案在輸入與展示端徹底貫徹 CSS `white-space: pre-wrap;` 特性。管理員於後台輸入的任何 `Enter 換行`、`Tab 縮排`或`連續空格`，皆能原汁原味、百分之百精準呈現在外部讀者的瀏覽畫面上。
2.  **時區自動校正 (台灣地區 UTC+8)**
    克服 SQLite 預設 `CURRENT_TIMESTAMP` 為格林威治時間 (UTC 0) 的限制。後端資料庫結構在建立時，利用 `datetime('now', '+8 hours')` 機制進行底層修正，確保每篇文章的發布時間均完美對齊台灣本地生活時區。
3.  **無縫滿版自適應與表格滾動防護**
    後台捨棄生硬的固定長寬比例限制，改採用動態高寬（`100vh` / `100vw`）撐滿瀏覽器視窗。左側內文輸入區會隨著螢幕高度全自動縱向拉伸；右側表格區域則內建獨立滾動防護，不論文章多密集，皆能牢牢鎖定乾淨俐落的現代感版面。
4.  **權限分流與安全隔離**
    *   **訪客模式：** 呼叫 API 免 Token。後端內建安全隔離 Middleware，自動過濾非公開文章（草稿），訪客若硬猜 ID 查詢非公開文章，API 將直接回傳 404，確保隱私安全。
    *   **管理員模式 (Admin)：** 獨家簽發 1 天效期的管理員專屬 JWT Token。僅限 `admin` 使用者可進行新增、編輯、刪除、圖片上傳及查看所有非公開草稿。

---

## 🛠️ Vibe Coding 迭代與優化演進

本專案在初版基礎上，透過 Vibe Coding 快速響應並追加了多項實用功能，展現了高效率的開發迭代：

*   **UI 排版糾正：**
    *   *「我要滿版畫面，不要螢幕裡又包一個16:9畫面」* ── 解除原本 `aspect-ratio` 的物理框架限制，將 UI 完全推向 100% 全螢幕視窗填滿佈局。
    *   *「大小不一」* ── 即時修正因為 CSS 只限制 `[type="text"]` 導致 `type="password"` 樣式走鐘的 Bug，強制對齊所有輸入框的邊框半徑（`border-radius`）與留白 padding。
*   **時區與功能追加：**
    *   *「新增文章沒有+8時區」* ── 修改 SQLite 內部時間函數以支援台灣時區。
    *   *「追加一個功能, 要能記錄此文章是否為公開? 還是非公開?」* ── 修改資料表 Schema 並新增對應開關，實作草稿功能。
*   **多媒體與配置擴充：**
    *   *「增加可以設定個人公開資訊的功能...還要能設定開放頁面的大頭照跟網站banner照」* ── 在後台引進 Tab 頁籤切換功能。利用多個 `input[type="file"]` 結合 FormData 傳輸二進位流檔案，讓管理員可以隨時更新部落格名稱、Slogan、自我介紹大頭照與橫幅封面，且完全儲存在伺服器本地端。

---

## 📂 專案檔案結構 (Project Directory)

### 後端目錄結構
```text
backend/
├── uploads/               # 存放管理員上傳的大頭貼與 Banner 圖檔
├── server.js              # 後端核心主程式 (包含資料庫初始化、API 路由、Multer)
├── package.json           # 依賴套件配置檔 (express, sqlite3, jwt, multer 等)
└── blog.db                # 自動生成的 SQLite 實體資料庫檔案 (選用)

```

### 前端目錄結構(管理頁面)
```text
frontend_admin/
├── public/
├── src/
│   ├── api.js                # Axios 封裝（內建攔截器，自動在 Header 補上 JWT Token）
│   ├── App.vue               # 100% 全螢幕滿版管理介面（含登入卡片、Tabs 頁籤、文章與個人設定表單、列表）
│   └── main.js               # 管理後台進入點（直接掛載 App.vue）
├── index.html                # 管理後台主 HTML
├── package.json              # 依賴配置（含 axios, bcryptjs 等）
└── vite.config.js            # Vite 設定檔

```

### 前端目錄結構(公開頁面)
```text
frontend_public/
├── public/
├── src/
│   ├── views/
│   │   ├── PostList.vue      # 訪客看到的文章列表分頁元件（含 150 字摘要）
│   │   └── PostDetail.vue    # 訪客看的單篇文章全內容元件（有獨立網址 /posts/:id）
│   ├── api.js                # 基礎 Axios 封裝（指向 http://localhost:3000/api）
│   ├── router.js             # Vue Router 路由設定（管理 / 與 /posts/:id 路徑）
│   ├── App.vue               # 公開頁面外殼（頂部 Banner、右側關於我、底部 Footer）
│   └── main.js               # 專案進入點（註冊 router 並啟動）
├── index.html                # SPA 單頁應用程式主 HTML
├── package.json              # 依賴配置（含 vue-router, axios 等）
└── vite.config.js            # Vite 設定檔

```

---

## ⚙️ 快速啟動指南 (Quick Start)
#### 1. 後端啟動 ----------------------------------------------------------------------
```
Bash

cd backend
npm install
node server.js
```
# 伺服器將在 http://localhost:3000 運行

#### 2. 前端啟動 ----------------------------------------------------------------------
```
Bash

cd frontend_admin
npm install
npm run dev
```

# 前端管理頁面將在 http://localhost:5173 運行

```
cd frontend_public
npm install
npm run dev
```
# 前端公開頁面將在 http://localhost:5174 運行

#### 🔐 預設管理員帳號

    帳號: admin

    密碼: admin123
---
## 系統畫面
![image](pic/管理頁面_文章管理.png)
![image](pic/管理頁面_個人資訊設定.png)
![image](pic/公開頁面.png)