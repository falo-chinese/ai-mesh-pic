# C4E AI Mesh 圖片中轉站 MVP

C4E 這一版先不做完整平台。它只做一件事：

> 讓使用者把「圖片 URL」或「完整指令封包」丟到中轉站，再由 AI Mesh 上的 note / agent 讀取並回填結果。

## 最小架構

| 元件 | 用途 |
|---|---|
| GitHub Pages `index.html` | 人類操作介面：登入、上傳圖片、複製圖片網址 |
| Google Apps Script `gas/Code.gs` | API Gateway：驗證 users、接收圖片、寫入 Sheet |
| Google Sheet | 保存 `users` 與 `image_relay` metadata |
| Google Drive | 保存圖片本體 |

## 兩種使用情境

| 情境 | 說明 |
|---|---|
| `image_url_only` | 使用者只提供 Google 圖片網址，agent 使用預設 prompt |
| `prompt_package` | 使用者提供圖片網址、原始指令、回覆指令與兩段 memo |

## Agent 對接

POC agent 帳號：

```text
agent / 777777
```

Agent 流程：

```text
Step 1: list_pending_relay 取得待處理任務
Step 2: update_relay_result 回填處理結果
```

人類管理流程：

```text
產生指令封包：把表單或既有 relay record 匯出成可複製/下載的 JSON
修改 metadata：用 update_relay 依 relay_id 更新中轉資料，不碰 Drive 檔案
```

## Google Drive 只分兩個資料夾

| Script Property | 說明 |
|---|---|
| `CODE_FOLDER_ID` | 放程式碼、部署檔、備份包。POC 先做治理記錄用，程式不一定寫入 |
| `UPLOAD_FOLDER_ID` | 放上傳圖片。GAS 會把圖片寫到這個資料夾 |

目前 POC 已先放入預設：

```text
SPREADSHEET_ID=1R8IZvkd0o3Kw2pRGVFJNlGUqbIdnyFr3xjZ3L9S0MNM
CODE_FOLDER_ID=1LFSfDuL4LSK4ttTCTAtDHpJGxZzgOTa8
UPLOAD_FOLDER_ID=1mgpM5ag2v5rSpveyoddDPTjRK2siOYIp
```

取得 folder id 的方式：

```text
https://drive.google.com/drive/folders/<這一段就是_FOLDER_ID>
```

## Google Sheet tabs

只需要兩個 tabs：

```text
users
image_relay
```

`users` 預設帳號：

```csv
username,password,role,status
user001,666666,user,active
admin,888888,admin,active
agent,777777,agent,active
```

`image_relay` 是核心資料表。每一列代表一個「圖片 URL / 指令封包 / agent 回填結果」的中轉任務。

延伸文件：

- [AI agent guide](docs/ai-agent-guide.md)
- [Human guide](docs/human-guide.html)
- [API reference](docs/api-reference.md)
- [Schema](docs/schema.md)
- [Google Drive thumbnail guide](docs/drive-thumbnail-guide.md)
- [Manual setup helper](gas/setup.gs)

開發階段若要整理 Sheet，`gas/setup.gs` 採用清空重建模式：執行 `setupResetC4E()` 會直接用最新版 schema 重建 `users`、`image_relay`、`operation_log`，不做舊資料相容。

## 部署最短流程

1. 建立一份 Google Sheet，複製 `SPREADSHEET_ID`。
2. 建立兩個 Google Drive 資料夾：
   - 程式碼資料夾：取得 `CODE_FOLDER_ID`
   - 上傳資料夾：取得 `UPLOAD_FOLDER_ID`
3. 在 Google Sheet 裡建立 Apps Script，貼上 [gas/Code.gs](/Users/force/AI-CodeX/gas_temp_data_center/gas/Code.gs)。
4. 在 Apps Script Script Properties 設定：

```text
SPREADSHEET_ID=1R8IZvkd0o3Kw2pRGVFJNlGUqbIdnyFr3xjZ3L9S0MNM
CODE_FOLDER_ID=1LFSfDuL4LSK4ttTCTAtDHpJGxZzgOTa8
UPLOAD_FOLDER_ID=1mgpM5ag2v5rSpveyoddDPTjRK2siOYIp
```

`SPREADSHEET_ID`、`CODE_FOLDER_ID` 和 `UPLOAD_FOLDER_ID` 已經在 `Code.gs` 內有預設值。POC 階段可以不用填 Script Properties；如果你之後換 Sheet 或資料夾，再用 Script Properties 覆蓋即可。

5. Deploy as Web App，複製 Web App URL。
6. 打開 [index.html](/Users/force/AI-CodeX/gas_temp_data_center/index.html)，填入 Web App URL。
7. 在 Apps Script 專案新增 [gas/setup.gs](/Users/force/AI-CodeX/gas_temp_data_center/gas/setup.gs)，手動執行 `setupResetC4E()` 重建 Sheet schema。
8. 用 `user001 / 666666` 或 `admin / 888888` 登入。
9. 上傳圖片，取得圖片網址。

## POC 邊界

- 密碼先存在 `users` sheet，明文保存，只適合 POC/MVP。
- 圖片上傳後會設定為 anyone with link，方便 AI node 讀取。
- 清單縮圖優先使用 `https://drive.google.com/thumbnail?id=FILE_ID&sz=w800`，失敗才逐步 fallback。
- 清單刪除分兩層：丟入清單垃圾桶、清單真刪除；兩者都不刪 Google Drive 真實檔案。
- 這版不做 notes、runtime registry、event log、RBAC 或複雜資料夾結構。
- 如果某些 AI node 不能直接讀 Google Drive 圖片網址，下一版再補 URL proxy 或換 object storage。
