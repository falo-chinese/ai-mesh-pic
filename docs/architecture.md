# C4E Relay Package MVP Architecture

## 核心一句話

C4E 這一版是 AI Mesh 中轉站：使用者可以只丟 Google 圖片網址，也可以丟完整指令封包；agent 再讀取任務並回填結果。

## 資料流

```mermaid
flowchart LR
  A["User / AI Node"] --> B["GitHub Pages Dashboard"]
  B --> C["GAS API"]
  C --> D["Google Drive UPLOAD_FOLDER_ID"]
  C --> E["Google Sheet image_relay"]
  C --> G["Google Sheet operation_log"]
  E --> F["AI Mesh Note / Agent"]
  D --> F
  F --> C
```

## 模組邊界

| 模組 | 負責 |
|---|---|
| `index.html` | 登入、上傳圖片、填 prompt、顯示圖片網址 |
| `gas/Code.gs` | 驗證 `users`、上傳 Drive、寫入 `image_relay`、記錄 `operation_log` |
| `users` sheet | POC 帳號密碼設定 |
| `image_relay` sheet | 圖片 URL、指令封包與 agent 回填結果 |
| `operation_log` sheet | server 端操作紀錄 |
| `UPLOAD_FOLDER_ID` | 實際圖片檔案儲存 |
| `CODE_FOLDER_ID` | 程式碼與部署資產保存 |

## 為什麼不做更多

這是 POC/MVP，目標是先證明：

1. 使用者可以只交付圖片 URL。
2. 使用者可以交付完整指令封包。
3. Agent 可以抓待處理任務。
4. Agent 可以回填結果。
5. 清單可以做垃圾桶與真刪除，但不碰 Google Drive 真實檔案。

所以這版先不做：

- Runtime registry
- Note relay
- 多層權限
- 複雜 Drive 目錄
- 完整資料庫
