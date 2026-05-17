# C4E Relay Package v0.2 Schema

C4E 這版不是單純圖片清單，而是 AI Mesh 的「圖片 URL / 指令封包」中轉表。

## Sheets

```text
users
image_relay
operation_log
```

## users

```csv
username,password,role,status
user001,666666,user,active
admin,888888,admin,active
agent,777777,agent,active
```

| 欄位 | 說明 |
|---|---|
| `username` | 登入帳號 |
| `password` | POC 明文密碼 |
| `role` | `user` / `admin` / `agent` |
| `status` | `active` 才能使用 API |

## image_relay

```csv
relay_id,relay_mode,username,source_node,target_note,image_source_type,image_file_name,original_file_name,stored_file_name,drive_file_id,image_url,original_prompt,reply_prompt,original_prompt_memo,reply_prompt_memo,task_status,process_status,assigned_agent,processed_by,processed_at,response_text,response_json,response_memo,error_message,status,trashed_at,trashed_by,created_at,updated_at
```

| 欄位 | 說明 |
|---|---|
| `relay_id` | 中轉任務 ID |
| `relay_mode` | `image_url_only` 或 `prompt_package` |
| `username` | 建立任務的使用者 |
| `source_node` | 來源節點或來源說明 |
| `target_note` | 目標 AI Mesh note / node 名稱 |
| `image_source_type` | `google_url` 或 `drive_upload` |
| `image_file_name` | 檔案備註，給人類辨識清單用 |
| `original_file_name` | 使用者上傳時的原始檔名 |
| `stored_file_name` | 實際存進 Google Drive 的檔名，格式為 `原始檔名__yyyyMMddHHmmss.ext`，時間使用台北時間 |
| `drive_file_id` | Google Drive file id，可空 |
| `image_url` | agent 讀取圖片的 URL |
| `original_prompt` | 給 AI node 使用的原始指令 |
| `reply_prompt` | 給 AI runtime 回覆用的指令 |
| `original_prompt_memo` | 原始指令 memo |
| `reply_prompt_memo` | 回覆指令 memo |
| `task_status` | 任務狀態，例如 `open` |
| `process_status` | `pending` / `processing` / `done` / `error` |
| `assigned_agent` | 領取任務的 agent |
| `processed_by` | 實際處理者 |
| `processed_at` | 回填時間 |
| `response_text` | agent 給人看的回覆 |
| `response_json` | agent 給系統看的結構化結果 |
| `response_memo` | agent 回填 memo |
| `error_message` | 處理失敗原因 |
| `status` | 清單狀態：`active` / `trashed` |
| `trashed_at` | 丟入清單垃圾桶時間 |
| `trashed_by` | 執行清單垃圾桶者 |
| `created_at` | 建立時間 |
| `updated_at` | 更新時間 |

## operation_log

```csv
log_id,username,role,action,relay_id,detail_json,created_at
```

Server 端所有重要操作都寫入 `operation_log`，例如：

```text
login
create_relay
list_pending_relay
claim_relay
update_relay_result
trash_image
delete_image_record
export_relay_json
import_relay_json
```

## 兩種使用者情境

### 情境一：只提供 Google 圖片網址

```text
relay_mode = image_url_only
image_url = 必填
prompt 欄位可空，Code.gs 會補預設 prompt
```

### 情境二：提供完整指令封包

```text
relay_mode = prompt_package
image_url = 必填
original_prompt = 使用者提供
reply_prompt = 使用者提供
original_prompt_memo = 使用者提供
reply_prompt_memo = 使用者提供
```

## 刪除邊界

清單刪除分兩層，但都不刪 Google Drive 真實圖片檔案：

| 動作 | API | 效果 |
|---|---|---|
| 修改中轉 metadata | `update_relay` | 依 `relay_id` 更新 prompt、memo、URL、狀態等欄位 |
| 丟入清單垃圾桶 | `trash_image` | 把 `status` 改成 `trashed` |
| 清單真刪除 | `delete_image_record` | 從 `image_relay` 刪除 row |

Google Drive 圖片由人類手動刪除。

## POC 預設資源

```text
SPREADSHEET_ID=1R8IZvkd0o3Kw2pRGVFJNlGUqbIdnyFr3xjZ3L9S0MNM
CODE_FOLDER_ID=1LFSfDuL4LSK4ttTCTAtDHpJGxZzgOTa8
UPLOAD_FOLDER_ID=1mgpM5ag2v5rSpveyoddDPTjRK2siOYIp
```
