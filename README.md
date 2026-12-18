# Travel Fragments V97 — 幾何印刷封面、封底系列（基於 V96）
基於 V91，原有旅行書架、本機資料及原始九州印刷 PDF 保留。四冊使用同一個隨行閱讀器與同一個精裝手冊排版引擎。

## V97 手冊封面與封底
- 四冊動態 A6 手冊與 A4 騎馬釘拼版統一採用原九州印刷手冊的白底、粗黑目的地大字、直排副標、單色幾何地標、斜排英文地名、冊號／日期／地區資訊框，以及書脊邊界色帶。各冊封底有相同的品牌字標、城市小徽記及 TRIP WEB。
- 香港：紅色天際線、山稜及維港帆船；曼谷：金黃色佛塔、長尾船和水紋；九州：藍色阿蘇山與火山口；釜山：綠色海岸聚落、廣安大橋。釜山是目的地意象，不表示尚未安排的行程。
- 插畫為內嵌 SVG，印刷不需另外下載插畫圖片或圖庫素材；一張共用版型可引用不同城市圖案，手動自訂封面仍以裁切至幾何色塊的方式使用。冊號及日期讀取目前旅行資料。紅／黃底用黑字，藍／綠底用白字。
- 封底 QR 為本機生成的真實 QR（含四模組留白），網站 HTTPS 環境下指向當前 Travel Fragments 統一 reader；不含私人預約資訊、權限 token 或分享憑證。純本機測試或無站址時顯示部署提示，不產生假 QR；QR 不同步其他裝置的本機資料。原有九州 48 頁閱讀版、A4 含出血裁切線 PDF 維持原檔。
- A6 仍為 105×148 mm；A4 橫向雙面拼版保留 3 mm 出血、裁切定位與騎馬釘頁序，封面和封底的中縫色帶延伸到上下出血。動態手冊頁數依內容變動，沒有硬塞到 48 頁。
- 新增 tests/v97.cjs，更新核心快取至 V97。四城市實際 SVG 渲染預覽已目視確認，四個封底 QR 圖片均由 zbar 解碼成對應統一 reader 網址；未測試已上線網站或實際瀏覽器列印（環境缺少 Chromium 執行檔）。原有四組測試亦通過。
- QRCode for JavaScript (Kazuhiko Arase) 本機模組已打包在按需載入的 core/booklet.js 中，授權說明見 assets/vendor/qr-LICENSE.txt。

## V96 精修重點（V95 的既有資料與原版 PDF 均保留）
- 日期切換、底欄、完整／速覽、地圖停靠點與其他選中控制使用共用實色與字色規則。不再讓舊深色模式的選擇器覆蓋新樣式。曼谷 #E9A900 / #172030，淺色模式對比 7.89:1；深色模式 10.15:1。九州淺色 #004ff0 / #FFFFFF 為 6.22:1，深色 5.10:1。其他城市及自訂封面色亦依對比挑選字色。
- 預約分類與時間鎖定/行程類型分離。只納入機票、住宿預訂、需管理交通票券/租車、活動票券及有明確預約跡象的項目。入境、行李、退房、一般車站移動、報到等程序不自動納入。
- 原始四冊初始預約清單（含住宿期間、需管理的票券或現場安排，非全數已付款）為香港 6、曼谷 11、九州 14、釜山 0。以類別單次呈現，可依已確認、待確認、現場安排、未標記篩選；相同 A/B 服務不重複顯示。
- 九州原始記錄已確認的 4 段住宿、Toyota 租車維持已確認；新幹線與柳川暖爐舟維持現場安排。機場巴士、一般交通與操作步驟保留原每日行程及收合的原始參考；不納入主預約清單。
- 「調整預約項目」可手動補入、卡片可移出管理，修改不刪行程、代號或原狀態；各住宿期間保留本機狀態、代號。無訂單證據不預設已確認。原預約資料放在收合參考區，私人代號不輸出。
- 動態精裝手冊的預約速查使用相同辨識，既有兩份九州 PDF 位元不變。
- Service Worker 核心快取更新至 V96，四冊使用同一份改版程式。
- 新增 tests/v96.cjs 對比與分類測試；regression.cjs 驗證四冊唯一預約數、狀態篩選、手動納入/移出、原資料與私人代號保留，以及九州 12/26 的選取狀態。所有四組 Node 測試通過。環境缺少 Chromium 實際執行檔，未做真機瀏覽器渲染驗收。建議部署後重開／重新整理，再確認深淺色模式的實際畫面。

## 安裝
1. 原站先使用書架的 JSON 備份功能，並保留 V96 完整 ZIP。
2. 解壓縮，把所有資料夾與檔案覆蓋至原 GitHub Pages 儲存庫根目錄。不要只更新 index.html。
3. GitHub Pages 建置後，用原網址開啟並重新整理。原站同來源的 localStorage 資料會保留；其他網域、瀏覽器或裝置不會自動同步。
4. 本機測試：在專案根目錄執行 python3 -m http.server 8080，再開啟 http://localhost:8080。不要以 file:// 方式直接開啟各模組（跨檔載入及 PWA 會受限）。
5. 舊 reader/kyushu.html 為兼容入口，保留 trip、theme 等查詢參數並轉往 reader/index.html。原獨立九州站不再是旅行書架的必要依賴。

## V92 視覺與操作
- 讀取器共用版面、卡片、標題、按鈕、活動狀態、資訊卡、地圖主標記與周邊小點、深色配色、動效及 prefers-reduced-motion 低動態設定。
- 香港維港／帆船、曼谷寺廟／長尾船、釜山海岸／大橋、九州阿蘇／觀光列車之原創同系列 WebP；自訂封面優先，書架原九州封面及原版 PDF 保留。五張（含通用預設）合計不到 80 KiB。tools/make-covers.py 是生成來源，可自行修改配色。
- 手機版固定四個主導覽、日期橫向捲動、觸控目標、底部安全區、對比與鍵盤 focus 樣式。

## V93 地點與指南
地點計算以行程列為單位，重複停靠及區域／建築參考點也計入；不是獨立景點數或全部精確到入口。資料來源屬地理參考資料，並非原始旅程的實際訂單證明。

| 旅行冊 | A 行程列 | 主點有座標 | 主＋周邊地點條目 | 有座標條目 | 住宿段落 | 指南章節 |
|---|---:|---:|---:|---:|---:|---:|
| 香港 | 25 | 25 | 49 | 33 | 1 | 12 |
| 曼谷 | 25 | 20 | 36 | 24 | 3 | 14 |
| 九州 | 62 | 62 | 96 | 96 | 4 | 13 |
| 釜山 | 0 | 0 | 0 | 0 | 0 | 0 |

- 增補香港、曼谷原本的景點定位、周邊候選、住宿名稱地址與依行程推定的晚數、8 類指南加每日指南、官方資訊連結。
- 澳洲牛奶公司正確位在佐敦，保留原行程文字但標記更正；不把一般區域中心視為精確店址。曼谷 Lek Seafood、Sarnies、Homprung 有地址或官方資訊但精確座標未核實；Ban Phe 未指定營運碼頭；Bangkok 未指定返程下車點。Ploy Talay 是火舞地點參考，非餐廳入口。
- 原始九州座標、6 日指南、D3 B 備案 9 筆、原始住宿金額及預約詳情、推薦地點、天氣三城市皆轉成資料包；62 個原始景點索引保留。
- 釜山原始行程空白，不代為虛構預約或旅行內容。可使用所有共用功能新增資料。
- 香港、曼谷原行程已過；補充內容是 2026-12-18 查核的再訪參考。營業／訂房／路線需重查。
- 所有已核對地點在 pack 保留來源 URL、地址及定位精度註記；地圖點按資訊卡可查看。個人新增座標不冒稱官方來源。

## V94 精裝手冊
- 四冊皆可由「旅行手冊」或書架的手冊工作室進入。共用 A6 105×148 mm、城市插畫封面與封底、目錄／每日速查、A/B 每日行程、住宿與預約速查、路線圖與地點索引、攻略、筆記／照片／紀念章。
- A4 橫向 297×210 mm，雙 A6 跨頁裁切尺寸 210×148 mm，距紙左 43.5 mm、上 31 mm。外緣預留 3 mm 出血（不在中央摺線重複出血）；頁數補足 4 倍數，自動騎馬釘順序。A4 短邊雙面翻頁、100% 比例、無邊界、關閉頁首頁尾、開啟背景圖形，必須先試印一張並量裁切尺寸。
- 原九州 48 頁 A6 PDF／24 面 A4 拼版 PDF 位元組完全保留；旅行手冊內提供兩份原版連結。動態通用冊頁數依實際資料，不強制 48 頁，也不保證與原始專業印刷 PDF 一比一相同。
- 動態印刷是瀏覽器 HTML → 列印／另存 PDF，不是重新輸出固定 PDF 文件。以旅行手冊工作室為唯一現行印刷入口。

## V95 資料與架構
- reader/index.html → core/reader-start.js → trips/catalog.js → 按該 trip id 取 trips/packs/*.js → reader-bootstrap.js → companion、reader-base、reader-extras、reader；地圖 Leaflet、精裝冊 booklet.js、原 PDF 按需載入。Service Worker 背景預快取必要程式與小型圖像／資料包；兩個原版 PDF 不列入初始核心快取。
- core/state.js 保留原鍵 travel_fragments_v86_atlas；各冊新增的共享資料寫入 body.readerDetails。只補缺少的內容，版本標記阻止下次開啟重新覆蓋使用者刪除或編輯的資料。主行程不覆寫。九州代號、速覽、舊 B 選擇、原待辦勾選進行一次性遷移；原 localStorage 鍵保留。
- 所有城市，包括新增加的旅行冊，使用通用引擎；無預置資料包也可以運作。不同城市的 pack 及原 PDF 不必一起載入。
- 旅行包格式：window.TFTripPacks[tripId] = {version,cover,center,weather,places,sub,rows,guides,stays,plans,tips,titles,reference,placeIndex,originalPDF}。places 是 {name,coords,source,label,address,precision,query}；sub 依 day:title 對應多地點；rows 用原行程 stable ref 或 day/title 對應多地點；stays 包含 name,startDay,endDay,detail,source 等；guides 使用 prep、packing、risk、budget、strategy、food、phrase、links、day:0 等欄位。pack 日程固定時請加 start/days；新內建 pack 加至 catalog.js known 與 SW 快取清單。
- 舊九州專屬程式（core/kyushu-*、trips/kyushu.js）留作原版來源與回退檢查，不由現行 reader/index 或 SW 初次載入。未修改兩份原 PDF。
- 獨立 HTML 內嵌選中冊資料、CSS、封面與程式；不輸出實際記帳、私人筆記、代號、個人待辦勾選或本機預約狀態。勿把私人資訊輸入可分享指南欄位。
- 地圖未快取的街道底圖、新地點搜尋、預報仍需連網；不大量下載街道圖磚。弧線只是地點順序示意，非實際導航。

## 測試與限制
- node tests/regression.cjs：四冊初始化與各頁、編輯／隔離、遷移、代號、B 方案、共用記帳、書冊分章及拼版序列等。
- node tests/export.cjs：匯出 HTML 腳本/CSS 解析與 Service Worker 檔案存在。
- node tests/v95.cjs：三冊資料包總數、未覆寫原行程、定位來源、修改不被重置、旅行日期不同的處理、A6/A4 尺寸、原 PDF SHA-256、舊路由、未來新增冊。
- 原版 PDF 頁數經 pdfinfo 檢查為 A6 48 頁、A4 橫式 24 面。
- 本次沒有在真實桌面／手機瀏覽器完成最終視覺、地圖手勢、PWA、動態 PDF 分頁或實體試印測試，因環境中的 Chromium 啟動器缺少實際執行檔。部署後優先驗收印刷及手機；完整 ZIP 尚未上傳至 GitHub Pages。

## V112.6 cleanup
Current development version: V112.6. For an existing GitHub repository, remove the three retired core/kyushu-{reader,booklet,sync}.js files explicitly if deploying by overlay; retain reader/kyushu.html. Back up local JSON first. See V112-CHANGELOG.md. Browser acceptance pending.

## V113.1 map lifecycle repair
Reader map teardown stops animations, detaches move/zoom callbacks and clears layer references. Programmatic map transitions are immediate. Embedded Chromium matrix: 192/192 basic layout checks, zero page errors, independent page per trip; live tiles, PWA and original visual comparison pending.

### V113.4 release candidate
Historical Kyushu body font baseline retained. Not a Golden Master: deployed PWA, real map, device and print acceptance remain pending.

## V113.5
Neutral dark reader palette; see V112-CHANGELOG.md. Candidate, not deployed.

## V114 RC1
See release/RELEASE.md for frozen design, staging and rollback checklist. Not a production release.
