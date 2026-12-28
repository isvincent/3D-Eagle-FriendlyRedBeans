# 老鷹紅豆 3D 導覽

一包紅豆，為什麼叫老鷹？

這是一個在瀏覽器裡執行的 3D 食農與生態教學網站。從一隻中毒的黑鳶開始，走過研究站、紅豆田、選別場，最後走到一碗紅豆湯。網站內含臺灣語音導覽，可安裝成 App，第一次載入後可離線使用。

全站是靜態檔案，不需要建置、不需要伺服器程式，也不需要任何 API 金鑰。

## 導覽站點

| 站 | 名稱 | 學什麼 | 可以動手做 |
|---|---|---|---|
| 全 | 老鷹紅豆全景 | 黑鳶與紅豆是誰，兩者如何相連 | 點站牌飛往各站 |
| 1 | 鳥類生態研究站 | 白三號事件、2013 年死鳥調查、禁藥歷程 | 播放歷年黑鳶數量、看翼標 |
| 2 | 毒餌與食物鏈 | 農藥如何沿食物鏈傳到黑鳶 | 比較毒餌田與友善田 |
| 3 | 黑鳶夜棲林 | 黑鳶辨識、同步調查方法 | 夜棲數鳥挑戰、切換黃昏 |
| 4 | 紅豆品種館 | 高雄 8 號、9 號、10 號的差異 | 比較品種、看放大豆莢 |
| 5 | 機器播種田 | 真空播種機原理、播種量與成本 | 操作播種機、調整參數 |
| 6 | 九十四天生長田 | 發芽到成熟、灌溉、施肥、病蟲害 | 拖曳生長日數、控制灌溉 |
| 7 | 自然落葉採收田 | 為什麼不噴落葉劑、採收時機 | 調整落葉、開動收穫機 |
| 8 | 乾燥與選別場 | 乾燥、風選、色彩選別 | 倒入紅豆，調整色選靈敏度 |
| 9 | 農會市集 | 契作、商標與價格 | 拖曳木箱與籃子、和店員聊天 |

另有 11 位可以對話的人物、8 題測驗，以及屏東產地地圖。

## 操作方式

| 動作 | 電腦 | 手機、平板 |
|---|---|---|
| 旋轉視角 | 按住拖曳 | 單指滑動 |
| 縮放 | 滑鼠滾輪 | 雙指開合 |
| 平移 | 右鍵拖曳 | 雙指同時移動 |
| 與人物、機器互動 | 點一下 | 點一下 |
| 搬動木箱（第 9 站） | 按住木箱拖曳 | 按住木箱拖曳 |
| 回到全景 | 右上「全景」，或按 `H` | 上方第一個圖示 |
| 播放、暫停導覽 | 播放鍵，或空白鍵 | 播放鍵 |
| 上一站、下一站 | `←` `→` | 左右箭頭鍵 |

- **自動導覽**：按「開始語音導覽」，鏡頭、字幕和旁白會一起走完全部站點。
- **手動導覽**：按「自己逛」，或隨時點下方站點。

## 語音

旁白使用瀏覽器內建的語音合成（Web Speech API），預設優先選擇臺灣中文（`zh-TW`）語音。可在「設定」更換語音和語速。

實際聲音取決於裝置安裝了哪些語音：

- **Edge**：通常有較自然的線上臺灣語音，需要連網。
- **Windows Chrome**：使用系統語音，例如 Microsoft Yating。
- **iPhone、iPad**：使用系統的臺灣中文語音，可在「設定 → 輔助使用 → 朗讀內容」下載較高音質的版本。
- **找不到語音時**：仍會顯示字幕並自動前進。

## 檔案結構

```text
eagle-red-bean/
├─ index.html                首頁
├─ manifest.webmanifest      PWA 設定
├─ sw.js                     離線快取
├─ README.md
├─ .nojekyll                 讓 GitHub Pages 原樣發布
├─ .github/workflows/
│  └─ pages.yml              自動部署（選用）
├─ css/
│  └─ style.css              版面與 RWD
├─ js/
│  ├─ main.js                鏡頭、導覽、互動、主迴圈
│  ├─ content.js             所有教學文字、旁白、測驗、來源
│  ├─ ui.js                  說明面板、儀表板、設定
│  ├─ narrator.js            語音導覽
│  ├─ audio.js               Tone.js 音效與音樂
│  ├─ physics.js             Rapier 物理
│  ├─ map.js                 MapLibre 地圖
│  └─ world/
│     ├─ kit.js              材質與幾何工具
│     ├─ env.js              天空、地形、光線
│     ├─ models.js           人物、黑鳶、農機、作物模型
│     └─ stations.js         九個站點的場景
├─ icons/                    App 圖示
├─ vendor/                   第三方函式庫與字型（已內附）
└─ tools/
   └─ build_font.py          重建字型子集
```

## 上傳到 GitHub Pages

### 方法一：用網頁上傳（不需安裝任何程式）

1. 登入 GitHub，按右上角 **＋ → New repository**，輸入名稱，選 **Public**，按 **Create repository**。
2. 在新頁面按 **uploading an existing file**。
3. 打開 `eagle-red-bean` 資料夾，選取**裡面的**檔案和資料夾（`.github` 除外），拖進網頁。`index.html` 必須在儲存庫最上層。
4. 等全部上傳完，按 **Commit changes**。
5. 到 **Settings → Pages**，Source 選 **Deploy from a branch**，Branch 選 **main**、資料夾選 **/ (root)**，按 **Save**。
6. 稍等幾分鐘，網站會出現在 `https://你的帳號.github.io/儲存庫名稱/`。

### 方法二：用 GitHub Actions 自動部署

1. 先到 **Settings → Pages**，Source 選 **GitHub Actions**。
2. 上傳全部檔案，包含 `.github` 資料夾。
3. 之後每次更新 `main` 分支都會自動發布。

兩種方法擇一即可。用方法一時若也上傳了 `.github`，Actions 頁面可能出現部署失敗的訊息，刪除該資料夾即可。

## 在自己的電腦預覽

直接點開 `index.html` 無法執行，因為瀏覽器會擋下 `file://` 的模組載入。請在專案資料夾執行：

```powershell
python -m http.server 8000
```

再打開 <http://localhost:8000>。

## 安裝與離線

- **安裝**：電腦版 Chrome、Edge 按網址列的安裝圖示。Android 選「安裝應用程式」。iPhone 用 Safari 的「分享 → 加入主畫面」。
- **離線**：第一次載入完成後，3D 場景、導覽和測驗都可離線使用。地圖底圖需要連網。
- 安裝與離線功能需要 `https://`，GitHub Pages 已經提供。

## 修改內容

教學文字、旁白、測驗和來源都在 `js/content.js`。改完後：

1. 執行 `python tools/build_font.py`，重建只含網站用字的字型。這一步需要連網。略過也能顯示，但新字會改用系統字型。
2. 若 `vendor/fonts/` 的 `woff2` 檔案數量改變，更新 `sw.js` 的 `CORE` 清單。
3. 把 `sw.js` 的 `VERSION` 加一，例如 `erb-v2`，讓使用者拿到新版。

## 使用技術

| 技術 | 用途 |
|---|---|
| Three.js 0.170 | 3D 場景、光影、鏡頭 |
| Rapier 0.14 | 紅豆選別與木箱的物理 |
| GSAP 3.12.5 | 鏡頭飛行與動畫 |
| Tone.js 15.0.4 | 即時合成鳥鳴、機械聲和音樂 |
| MapLibre GL JS 4.7.1 | 屏東產地地圖 |
| Web Speech API | 語音導覽 |

Three.js 與 Babylon.js、MapLibre 與 CesiumJS 的功能重疊，因此各取較輕量的一套，減少手機的下載量。所有模型和材質都由程式產生，沒有使用外部圖片或模型檔。

需要支援 WebGL 2 與 import maps 的瀏覽器：Chrome 89、Edge 89、Safari 16.4、Firefox 108 以上。

## 資料來源

- 佑在幹嘛：[老鷹紅豆是什麼？黑鳶、加保扶與一分地的帳](https://www.youdoyou.tw/articles/eagle-red-bean)
- 農業部林業及自然保育署：[2025 全臺黑鳶族群突破千隻](https://www.forest.gov.tw/news/0077767)
- 立報傳媒：[老鷹紅豆 10 年成績單](https://www.limedia.tw/comm/66301/)（企業發布數字）
- 農業部《農政與農情》：[紅豆新品種―高雄9號（紅寶）簡介](https://www.moa.gov.tw/ws.php?id=12885)
- 農業知識入口網：[紅豆新品種─高雄10號](https://kmweb.moa.gov.tw/theme_data.php?theme=news&sub_theme=variety&id=54185)
- 高雄區農業改良場：[紅豆機械化生產](https://www.kdais.gov.tw/ws.php?id=3257)
- 高雄區農業改良場：[紅豆落葉及植株乾燥作業整體說明](https://www.kdais.gov.tw/ws.php?id=7736)
- 科技新報（中央社）：[709 隻的好消息，黑鳶數量達到調查新高點](https://technews.tw/2019/12/28/number-of-black-kites-reaches-new-high/)
- ETtoday：[津鷹紅豆報導](https://www.ettoday.net/news/20260610/3180922.htm)
- 地圖底圖：內政部國土測繪中心

### 使用前請留意

- 場景中的人物、建築、研究站和市集都是教學示意，不是真實人物或地點的重建。
- 覆土深度、乾燥溫度、含水率變化和色選機判定是**教學模擬**，不是田間操作標準。
- 部分人物對話（例如煮豆、保存和害蟲外形）與黑鳶的保育等級屬一般常識，未逐條附上來源。用於正式教材前請再查證。
- 用藥規定會更新，實際耕作請以農業部公告和各區農業改良場的建議為準。
- 本網站為教學用途，與「老鷹紅豆」商標權人及文中提到的單位無隸屬或合作關係。

## 授權

第三方元件各依原授權：

| 元件 | 授權 | 位置 |
|---|---|---|
| Three.js | MIT | `vendor/three/LICENSE` |
| Tone.js | MIT | `vendor/tone/LICENSE` |
| Rapier | Apache-2.0 | `vendor/rapier/LICENSE` |
| MapLibre GL JS | BSD-3-Clause | `vendor/maplibre/LICENSE.txt` |
| GSAP | [GSAP Standard License](https://gsap.com/standard-license) | 檔案開頭 |
| 昭源環方 Chiron GoRound TC（子集） | SIL OFL 1.1 | `vendor/fonts/OFL.txt` |

本專案自寫的程式和內容尚未指定授權。若要開放他人使用，請自行加入 `LICENSE` 檔。
