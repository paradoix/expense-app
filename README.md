# Expense 記帳 - PWA 版本

一個基於 Material Design 3 的記帳應用程式，現已支援 PWA（Progressive Web App），可安裝到 Android/iOS 手機主畫面，像原生 App 一樣使用！

## ✨ 主要功能

- 📝 **記帳管理** - 完整的記帳表單與計算機功能
- 📊 **月度現況** - 累計淨流量折線圖 + 收支圓餅圖分析
- 🔍 **查詢分析** - 強大的資料查詢與 AG Grid 表格
- 🛒 **待購清單** - 獨立的購物清單管理
- 📱 **PWA 支援** - 可安裝到手機主畫面
- 🔌 **離線瀏覽** - Service Worker 快取支援

## 🚀 快速開始

### 在手機安裝（推薦）

1. 使用 Chrome 瀏覽器開啟應用程式
2. 點擊頁面下方的「**安裝**」提示
3. 或從選單選擇「**新增至主畫面**」
4. 完成！現在可以像原生 App 一樣使用

### 本地測試

```bash
# 使用 Python 簡易伺服器
python -m http.server 8000
```

然後開啟：`http://localhost:8000/expense.html`

## 📁 檔案結構

```
Expense - Android/
├── expense.html         # 主要應用程式（含 PWA 整合）
├── manifest.json        # PWA 設定檔（新增）
├── sw.js                # Service Worker（新增）
├── Code.gs              # Google Apps Script 後端
├── favicon.png          # App 圖示
└── README.md            # 本說明檔
```

## 🛠️ 技術架構

### 前端
- **HTML/CSS/JavaScript** (Vanilla)
- **Material Design 3** (Violet 配色)
- **Chart.js** 4.4.1 - 圖表視覺化
- **AG Grid** 32.3.3 - 資料表格
- **PWA** - Progressive Web App

### 後端
- **Google Apps Script** - RESTful API
- **Google Sheets** - 資料儲存

## 📱 PWA 功能

- ✅ 可安裝到手機主畫面
- ✅ 全螢幕顯示（無瀏覽器 UI）
- ✅ 離線瀏覽支援
- ✅ 觸控按鈕優化（最小 44x44px）
- ✅ iPhone 安全區域支援
- ✅ 自動安裝提示

## 📖 部署指南

詳細部署步驟請參考：
- 📄 [PWA 部署與使用指南](../../.gemini/antigravity/brain/90e29106-7d92-4f2f-81ad-c610fcfddb35/pwa_deployment_guide.md)

### 快速部署到 GitHub Pages

```bash
git init
git add .
git commit -m "Initial commit: PWA Expense App"
git remote add origin https://github.com/YOUR_USERNAME/expense-app.git
git push -u origin main
```

啟用 GitHub Pages 後，記得更新 Service Worker 路徑為相對路徑：
```javascript
navigator.serviceWorker.register('./sw.js')
```

## 🧪 測試清單

- [ ] 在 Chrome 手機瀏覽器測試
- [ ] 驗證安裝提示顯示
- [ ] 測試安裝到主畫面
- [ ] 確認離線瀏覽功能
- [ ] 測試所有核心功能

## 🔧 自訂設定

### 修改 App 名稱
編輯 `manifest.json`:
```json
{
  "name": "我的記帳本",
  "short_name": "記帳"
}
```

### 更換主題色
編輯 `manifest.json`:
```json
{
  "theme_color": "#6750A4",
  "background_color": "#FEF7FF"
}
```

## 📊 資料結構

### Expense 工作表
- Date, Amount, Category, Subcategory, Store, Payment, Note

### Shopping 工作表
- Date, Item, Status, Est. Amount, Category, Link, Note, Target Date

### Setup 工作表
- stores, payments, main_category, sub_category

## 🎨 設計系統

- **Primary**: #6750A4 (紫羅蘭)
- **Secondary**: #625B71
- **Surface**: Material Design 3 色階
- **Typography**: Roboto + Material Symbols Rounded

## 📞 問題排解

### Service Worker 未註冊？
檢查 Console 錯誤訊息，確認 `sw.js` 路徑正確。

### 安裝提示未出現？
需要使用 HTTPS（GitHub Pages 或 localhost）。

### 離線時 API 無法使用？
Google Apps Script API 需要網路連線，離線僅能瀏覽快取內容。

## 📄 授權

此專案為個人記帳工具，基於 Material Design 3 設計系統。

---

**享受您的 PWA 記帳體驗！** 💰📱
