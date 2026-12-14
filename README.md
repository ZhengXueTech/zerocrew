# Zero Crew｜中正創客社　社團入口與短網址

新北市立中正國中創客社（Zero Crew，中正 Zero 空間）的公開入口：招生、成果、公開文件，以及社團專用的短網址和 QR Code。

## 檔案
| 檔案 | 用途 | 常改嗎 |
|---|---|---|
| `config.js` | 網站設定：名稱、Logo、GAS 網址、社員專區開關 | 偶爾 |
| `links.js` | 短網址清單（`網站網址/代碼`） | 常改 |
| `docs/docs.js` | 公開文件清單 | 常改 |
| `index.html` | 入口首頁（我想報名／我們的成果／社員專區） | 很少 |
| `404.html` | 短網址轉址；找不到的網址也會顯示這頁 | 不用改 |
| `links.html` | 短網址管理頁：新增、檢查重複、產生 QR Code（可加 Logo、上下文字） | 不用改 |
| `docs/index.html` | 公開文件索引頁 | 不用改 |
| `lib/qrcode.js` | QR code 元件（qrcode-generator，MIT 授權） | 不用改 |
| `logo.png` | 主 Logo（0Z 火箭，深底用），首頁使用 | — |
| `logo-qr.png` | 精簡版立體 Z（淺底用），QR Code 中間使用 | — |
| `icon.png` | 網頁小圖示（精簡版，深底用） | — |
| `assets/brand.css`、`assets/fonts/` | 品牌配色與英文字體（SIL OFL 授權檔附在同資料夾） | — |

Logo 使用規則：不可拉長、壓扁、旋轉、換色、加陰影或漸層；深底用深底版、淺底用淺底版。

## 規則
- 這個 repo 是公開的，修改紀錄也會永久保留。**不放學生姓名、照片或個資，也不放隊內資料夾的連結。**
- 資料正本在 Google 試算表；這裡只放門面、轉址和公開文件索引。
- 程式不寫死 repo 名稱，改名或交接後仍可使用。

## 架構
GitHub（門面、短網址）→ GAS（資料出口、密碼）→ Google 試算表（資料正本）

## 活動頁
- `events/openday-2026.html`：2026 Open Day 頁。短網址 `openday`（桌牌 QR 用）。
  - 一般版：手機、電腦瀏覽
  - 大螢幕輪播：網址後加 `?screen`（預設每頁 12 秒；`?screen=8` 改成 8 秒）
  - 平板測驗：網址後加 `?quiz`（只顯示測驗，做完 20 秒自動重來）
  - 預備隊與個人推薦的文字、表單網址：改頁面最上方的 `OD` 設定
  - 活動結束後：把 links.js 的 `openday` 改指向報名頁，桌牌可以繼續用
  - 嵌入 Google Sites：網址後加 `?embed=區塊`，可用 paths（三條路線）、beyond（不只是比賽）、awards（成果牆）、quiz（測驗）、join（加入兩條路）、parent（給家長）；
    多個區塊用逗號，例如 `?embed=awards,join`；加 `&notitle` 隱藏區塊標題（用 Sites 自己的標題時）
