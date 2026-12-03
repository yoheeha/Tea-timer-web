# 茶韻計時 · 泡茶倒數器 (GitHub Pages 網頁版)

五泡功夫茶倒數計時器，純前端靜態網頁架構（無需後端或 API 金鑰），可直接部署於 **GitHub Pages** 執行。

## 主要功能

- **五泡功夫茶自訂計時**：第一泡至第五泡皆支援 `0–150` 秒自由調整，內建高山烏龍、凍頂烏龍、東方美人、鐵觀音、生普洱預設配方，設定自動儲存於瀏覽器。
- **茶壺蒸氣與發光光暈動畫**：沖泡倒數時呈現柔和茶霧蒸氣與翡翠光暈，茶湯完成時切換暖琥珀光環提示出湯。
- **純 Web Audio 國樂提示音**：內建古箏五聲、編鐘雅韻、竹笛清音三種五聲音階合成音效，無外部音檔依賴，離線亦可正常發聲。
- **一鍵下載單檔 HTML**：於網頁右上角點擊「下載單檔 HTML」，即可取得零依賴、單一檔案的 `index.html`，上傳至 GitHub 即可直接作為網頁運行。

## 部署至 GitHub Pages

### 方法一：GitHub Actions 自動部署（本專案已配置完成）

1. 將整個專案推送到你的 GitHub 儲存庫（預設分支為 `main`）。
2. 前往儲存庫的 **Settings → Pages**。
3. 在 **Build and deployment → Source** 選擇 **GitHub Actions**。
4. 每次推送到 `main` 分支時，`.github/workflows/deploy-pages.yml` 會自動執行 `npm run build` 並發布到 GitHub Pages。

### 方法二：零建置單檔上傳（無需 Node.js）

1. 在網頁中點擊 **下載單檔 HTML** 取得 `index.html`。
2. 在 GitHub 建立新儲存庫並直接上傳該 `index.html`。
3. 前往 **Settings → Pages → Source** 選擇 **Deploy from a branch**，分支選擇 `main` 與 `/ (root)` 儲存即可。

## 本地開發

```bash
npm install
npm run dev
```

建置靜態網頁檔案（輸出於 `dist/`）：

```bash
npm run build
```
