# C4E Relay Package v0.2 API Reference

Base URL 是 Apps Script Web App URL。Dashboard 或 agent 都用 JSON 呼叫。

## Auth

POC 直接在每次 request 帶：

```json
{
  "username": "agent",
  "password": "777777"
}
```

預設帳號：

```text
user001 / 666666
admin / 888888
agent / 777777
```

## init

```json
{
  "action": "init"
}
```

建立或補齊：

```text
users
image_relay
operation_log
```

## create_relay: 情境一，只提供圖片 URL

```json
{
  "action": "create_relay",
  "username": "user001",
  "password": "666666",
  "relay_mode": "image_url_only",
  "image_url": "https://drive.google.com/uc?export=view&id=GOOGLE_FILE_ID",
  "image_file_name": "檔案備註",
  "target_note": "ai-mesh-note-default"
}
```

## create_relay: 情境二，完整指令封包

```json
{
  "action": "create_relay",
  "username": "user001",
  "password": "666666",
  "relay_mode": "prompt_package",
  "image_url": "https://drive.google.com/uc?export=view&id=GOOGLE_FILE_ID",
  "image_file_name": "檔案備註",
  "original_file_name": "optional-original-name.png",
  "target_note": "ai-mesh-note-vision-01",
  "original_prompt": "請觀察這張圖片，整理出可給下一個 AI node 使用的重點。",
  "reply_prompt": "請用繁體中文回覆，包含觀察、判斷、下一步建議。",
  "original_prompt_memo": "給其他 AI node 使用的原始指令說明。",
  "reply_prompt_memo": "給 AI runtime 回覆時的格式與語氣提醒。"
}
```

## Agent Step 1: list_pending_relay

Agent 用 `agent / 777777` 取得待處理任務。

```json
{
  "action": "list_pending_relay",
  "username": "agent",
  "password": "777777"
}
```

## Agent Step 2: update_relay_result

Agent 處理圖片與 prompt 後，回填到同一筆 `relay_id`。

```json
{
  "action": "update_relay_result",
  "username": "agent",
  "password": "777777",
  "relay_id": "REL-20260517120000-12345",
  "processed_by": "agent-vision-01",
  "process_status": "done",
  "response_text": "圖片中包含一張收據，日期與金額已初步辨識。",
  "response_json": {
    "type": "receipt",
    "confidence": 0.91,
    "next_step": "human_confirm"
  },
  "response_memo": "建議由人類確認金額後再進 ERP staging。"
}
```

## Human/Admin: update_relay

`update_relay` 用來修改中轉 metadata，不碰 Google Drive 檔案，也不覆蓋 agent result。更新依據是 `relay_id`。

```json
{
  "action": "update_relay",
  "username": "admin",
  "password": "888888",
  "relay_id": "REL-20260517120000-12345",
  "relay_mode": "prompt_package",
  "image_url": "https://drive.google.com/uc?export=view&id=GOOGLE_FILE_ID",
  "image_file_name": "更新後的檔案備註",
  "original_file_name": "receipt.png",
  "source_node": "browser-dashboard",
  "target_note": "ai-mesh-note-vision-01",
  "original_prompt": "請重新辨識圖片內容。",
  "original_prompt_memo": "人工修改 metadata。",
  "reply_prompt": "請回覆可供下一個節點使用的摘要。",
  "reply_prompt_memo": "保持繁體中文與條列式。"
}
```

## Optional: claim_relay

如果未來有多個 agent，可以先 claim，避免重複處理。

```json
{
  "action": "claim_relay",
  "username": "agent",
  "password": "777777",
  "relay_id": "REL-20260517120000-12345",
  "assigned_agent": "agent-vision-01"
}
```

## 清單刪除

只動 Sheet 清單，不刪 Drive 真實檔案。

```json
{
  "action": "trash_image",
  "username": "user001",
  "password": "666666",
  "relay_id": "REL-20260517120000-12345"
}
```

```json
{
  "action": "delete_image_record",
  "username": "admin",
  "password": "888888",
  "relay_id": "REL-20260517120000-12345"
}
```

## 匯出 / 匯入

```json
{
  "action": "export_relay_json",
  "username": "admin",
  "password": "888888",
  "include_trashed": "true"
}
```

```json
{
  "action": "export_relay_csv",
  "username": "admin",
  "password": "888888"
}
```

```json
{
  "action": "import_relay_json",
  "username": "admin",
  "password": "888888",
  "rows": []
}
```

## 操作紀錄

```json
{
  "action": "list_operation_log",
  "username": "admin",
  "password": "888888",
  "limit": 100
}
```

```json
{
  "action": "clear_operation_log",
  "username": "admin",
  "password": "888888"
}
```
