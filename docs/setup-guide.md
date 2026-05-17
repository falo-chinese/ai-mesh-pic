# C4E Image Relay MVP Setup Guide

## 1. 建立 Google Drive 資料夾

只建立兩個資料夾：

```text
C4E_Code
C4E_Uploads
```

從資料夾 URL 複製 id：

```text
https://drive.google.com/drive/folders/<FOLDER_ID>
```

對應：

```text
CODE_FOLDER_ID=1LFSfDuL4LSK4ttTCTAtDHpJGxZzgOTa8
UPLOAD_FOLDER_ID=1mgpM5ag2v5rSpveyoddDPTjRK2siOYIp
```

這兩個值已經放進 `gas/Code.gs` 的 POC 預設。你也可以在 Script Properties 覆蓋它們。

## 2. 建立 Google Sheet

建立一份 Sheet，例如：

```text
C4E_Image_Relay_Metadata
```

複製 Sheet URL 中的 id：

```text
https://docs.google.com/spreadsheets/d/<SPREADSHEET_ID>/edit
```

目前 POC 預設已使用：

```text
SPREADSHEET_ID=1R8IZvkd0o3Kw2pRGVFJNlGUqbIdnyFr3xjZ3L9S0MNM
```

## 3. 建立 Apps Script

在 Google Sheet 裡：

```text
Extensions -> Apps Script
```

貼上：

```text
gas/Code.gs
```

## 4. 設定 Script Properties

Apps Script 左側 Project Settings 裡新增：

```text
SPREADSHEET_ID=1R8IZvkd0o3Kw2pRGVFJNlGUqbIdnyFr3xjZ3L9S0MNM
CODE_FOLDER_ID=1LFSfDuL4LSK4ttTCTAtDHpJGxZzgOTa8
UPLOAD_FOLDER_ID=1mgpM5ag2v5rSpveyoddDPTjRK2siOYIp
```

POC 最小可以不填 Script Properties，因為 `SPREADSHEET_ID` 和兩個 folder id 已在程式裡有預設。之後要換資源時再覆蓋即可。

## 5. Deploy Web App

```text
Deploy -> New deployment -> Web app
```

建議：

```text
Execute as: Me
Who has access: Anyone with the link
```

部署後取得 Web App URL。

## 6. 初始化

打開 `index.html`，填入 Web App URL，按：

```text
初始化 Sheet
```

系統會建立：

```text
users
image_relay
operation_log
```

並寫入預設帳號：

```text
user001 / 666666
admin / 888888
agent / 777777
```

## 6.1 可選：執行 setup.gs 重建新版 Sheet

目前仍在開發階段，不做舊版資料相容。若你想用最新 schema 重新開始，建議把 [gas/setup.gs](/Users/force/AI-CodeX/gas_temp_data_center/gas/setup.gs) 也加到 Apps Script 專案，跟 `Code.gs` 放在同一個 Apps Script 專案裡。

它不需要部署成 Web App，也不是給前端呼叫的 API。它是手動整理工具。

在 Apps Script 編輯器選擇並執行：

```text
setupResetC4E
```

它會做：

```text
1. 清空 users / image_relay / operation_log
2. 用最新版 schema 重建三張表 header
3. 寫入 user001 / admin / agent 預設帳號
4. 寫入一筆 setup 操作紀錄
5. 不刪除任何 Google Drive 真實檔案
```

## 7. 使用

1. 用預設帳號登入。
2. 選圖片。
3. 填入 `source_node`。
4. 填入 `original_prompt`。
5. 填入 `reply_prompt`。
6. 填入兩段 memo。
7. 上傳。
8. 複製圖片網址給其他 AI node。
