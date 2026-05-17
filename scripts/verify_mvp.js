const fs = require('fs');

function read(path) {
  return fs.readFileSync(path, 'utf8');
}

function assertIncludes(path, needle) {
  const text = read(path);
  if (!text.includes(needle)) {
    throw new Error(`${path} is missing: ${needle}`);
  }
}

function assertNotIncludes(path, needle) {
  const text = read(path);
  if (text.includes(needle)) {
    throw new Error(`${path} still contains old scope: ${needle}`);
  }
}

function assertCsvHeader(path, expected) {
  const firstLine = read(path).trim().split(/\r?\n/)[0];
  if (firstLine !== expected) {
    throw new Error(`${path} header mismatch\nExpected: ${expected}\nActual:   ${firstLine}`);
  }
}

const relayHeader = [
  'relay_id',
  'relay_mode',
  'username',
  'source_node',
  'target_note',
  'image_source_type',
  'image_file_name',
  'original_file_name',
  'stored_file_name',
  'drive_file_id',
  'image_url',
  'original_prompt',
  'reply_prompt',
  'original_prompt_memo',
  'reply_prompt_memo',
  'task_status',
  'process_status',
  'assigned_agent',
  'processed_by',
  'processed_at',
  'response_text',
  'response_json',
  'response_memo',
  'error_message',
  'status',
  'trashed_at',
  'trashed_by',
  'created_at',
  'updated_at'
].join(',');

assertIncludes('README.md', 'AI Mesh 圖片中轉站');
assertIncludes('README.md', '1R8IZvkd0o3Kw2pRGVFJNlGUqbIdnyFr3xjZ3L9S0MNM');
assertIncludes('README.md', '1LFSfDuL4LSK4ttTCTAtDHpJGxZzgOTa8');
assertIncludes('README.md', '1mgpM5ag2v5rSpveyoddDPTjRK2siOYIp');
assertIncludes('gas/Code.gs', 'image_url_only');
assertIncludes('gas/Code.gs', 'prompt_package');
assertIncludes('gas/Code.gs', 'agent');
assertIncludes('gas/Code.gs', '777777');
assertIncludes('gas/Code.gs', 'create_relay');
assertIncludes('gas/Code.gs', 'update_relay');
assertIncludes('gas/Code.gs', 'updateRelay_');
assertIncludes('gas/Code.gs', 'list_pending_relay');
assertIncludes('gas/Code.gs', 'update_relay_result');
assertIncludes('gas/Code.gs', 'operation_log');
assertIncludes('gas/Code.gs', 'Drive file is not deleted');
assertIncludes('gas/Code.gs', 'restore_image');
assertIncludes('gas/Code.gs', 'original_file_name');
assertIncludes('gas/Code.gs', 'stored_file_name');
assertIncludes('gas/Code.gs', 'makeStoredFileName_');
assertIncludes('gas/Code.gs', 'Asia/Taipei');
assertIncludes('gas/Code.gs', 'yyyyMMddHHmmss');
assertIncludes('gas/Code.gs', 'spreadsheet_url');
assertIncludes('gas/Code.gs', 'spreadsheet_id');
assertIncludes('gas/Code.gs', 'upload_folder_url');
assertIncludes('gas/Code.gs', 'upload_folder_id');
assertIncludes('gas/setup.gs', 'setupResetC4E');
assertIncludes('gas/setup.gs', 'It clears existing users / image_relay / operation_log content.');
assertIncludes('gas/setup.gs', 'It does not migrate old data.');
assertIncludes('gas/setup.gs', 'agent,777777,agent,active');
assertNotIncludes('gas/setup.gs', 'setupNormalizeC4E');
assertNotIncludes('gas/setup.gs', 'normalize:');
assertNotIncludes('docs/setup-guide.md', 'setupNormalizeC4E');
assertNotIncludes('docs/setup-guide.md', 'alias');
assertIncludes('docs/setup-guide.md', 'setup.gs');
assertIncludes('docs/setup-guide.md', 'setupResetC4E');
assertIncludes('docs/drive-thumbnail-guide.md', 'https://drive.google.com/thumbnail?id=FILE_ID&sz=w800');
assertIncludes('docs/drive-thumbnail-guide.md', 'https://drive.google.com/file/d/FILE_ID/preview');
assertIncludes('docs/drive-thumbnail-guide.md', '失敗做法');
assertIncludes('docs/drive-thumbnail-guide.md', '正確做法');
assertIncludes('docs/human-guide.html', 'Google Drive 縮圖顯示');
assertIncludes('docs/human-guide.html', 'drive.google.com/thumbnail');
assertIncludes('index.html', 'AKfycbxofY38AXigdQ3fb3h3K7UK5a2GHCSSYQWoRp8jWqDuGkodFtAOhrEwMhMSWR5k4hJnOw');
assertIncludes('index.html', 'Falo AI Mesh 圖片中轉站');
assertIncludes('index.html', 'v1.01');
assertIncludes('index.html', 'Falo x Force Cheng 2026/5/15');
assertIncludes('index.html', 'geo.region');
assertIncludes('index.html', '密碼提示：六六大順');
assertIncludes('index.html', '主頁：上傳與管理');
assertIncludes('index.html', 'Tab2：其他使用者 POC');
assertIncludes('index.html', 'Tab3：AI Agent POC');
assertIncludes('index.html', 'Tab4：專案資源下載區');
assertIncludes('index.html', '1wZ1yTmBF2upD-cE1uFNYsQR8lhcgCuh1');
assertIncludes('index.html', 'Block A：使用者上傳 prompt + memo1');
assertIncludes('index.html', 'Block B：留給下一棒 / 其他節點的欄位');
assertIncludes('index.html', 'Prompt Response');
assertIncludes('index.html', 'Prompt Response memo');
assertIncludes('index.html', 'normalizeImageUrl');
assertIncludes('index.html', 'thumbnailCandidates');
assertIncludes('index.html', '縮圖不可用');
assertIncludes('index.html', 'created_at');
assertIncludes('index.html', '最新更新時間');
assertIncludes('index.html', '原始檔名');
assertIncludes('index.html', 'original_file_name');
assertIncludes('index.html', 'openSpreadsheet');
assertIncludes('index.html', '開啟 Google Sheet');
assertIncludes('index.html', 'spreadsheetUrl');
assertIncludes('index.html', 'openUploadFolder');
assertIncludes('index.html', '開啟上傳資料夾');
assertIncludes('index.html', 'uploadFolderUrl');
assertIncludes('index.html', 'generateFormPackage');
assertIncludes('index.html', 'renderPackagePanel');
assertIncludes('index.html', 'copyPackage');
assertIncludes('index.html', 'exportPackage');
assertIncludes('index.html', 'agentGuideDocument');
assertIncludes('index.html', 'renderAgentGuide');
assertIncludes('index.html', 'agentGuideToMarkdown');
assertIncludes('index.html', '輸出 Markdown');
assertIncludes('index.html', '下載 .md');
assertIncludes('index.html', '第一大塊：功能介紹');
assertIncludes('index.html', '第二大塊：此 GAS 已有接口');
assertIncludes('index.html', 'loadEditMode');
assertIncludes('index.html', 'saveRelayEdit');
assertIncludes('index.html', '產生指令封包');
assertIncludes('index.html', '複製封包');
assertIncludes('index.html', '匯出 JSON');
assertIncludes('index.html', '修改');
assertIncludes('index.html', '取消修改');
assertIncludes('index.html', 'local-status');
assertIncludes('index.html', 'is-running');
assertIncludes('index.html', 'filterStatus');
assertIncludes('index.html', 'filterProcessStatus');
assertIncludes('index.html', 'filterRelayMode');
assertIncludes('index.html', 'filterUsername');
assertIncludes('index.html', 'restore_image');
assertIncludes('index.html', '恢復');
assertIncludes('index.html', 'readerSortField');
assertIncludes('index.html', 'readerPageSize');
assertIncludes('index.html', '無限制');
assertIncludes('index.html', 'management-card');
assertIncludes('index.html', 'renderManagementRow');
assertNotIncludes('index.html', 'notice');
assertNotIncludes('index.html', '初始化 Sheet');
assertNotIncludes('index.html', 'initSheets');
assertNotIncludes('index.html', '檔案 Reader');
assertNotIncludes('index.html', 'reader-table-wrap');
assertNotIncludes('index.html', '<table>');
assertNotIncludes('index.html', 'relayList');
assertNotIncludes('index.html', 'renderRelayCard');
assertNotIncludes('index.html', 'Preview URL');
assertNotIncludes('index.html', 'preview_url');
assertNotIncludes('index.html', '下一棒回覆指令');
assertNotIncludes('index.html', '下一棒 memo');
assertNotIncludes('index.html', '最新上傳時間');
assertNotIncludes('gas/Code.gs', "'preview_url'");
assertNotIncludes('gas/setup.gs', "'preview_url'");
assertNotIncludes('docs/schema.md', 'preview_url');
assertNotIncludes('docs/api-reference.md', 'preview_url');
assertNotIncludes('samples/sample_payloads.json', 'preview_url');
assertNotIncludes('index.html', 'admin / 888888');
assertNotIncludes('index.html', 'agent / 777777');
assertIncludes('docs/ai-agent-guide.md', 'agent / 777777');
assertIncludes('docs/ai-agent-guide.md', 'Step 1');
assertIncludes('docs/ai-agent-guide.md', 'Step 2');
assertIncludes('docs/human-guide.html', '情境一');
assertIncludes('docs/human-guide.html', '情境二');
assertIncludes('docs/schema.md', 'relay_mode');
assertIncludes('docs/schema.md', 'operation_log');
assertNotIncludes('README.md', 'Runtime Node Registry');

assertCsvHeader('deploy/sheets/users.csv', 'username,password,role,status');
assertCsvHeader('deploy/sheets/image_relay.csv', relayHeader);
assertCsvHeader(
  'deploy/sheets/operation_log.csv',
  'log_id,username,role,action,relay_id,detail_json,created_at'
);

const usersCsv = read('deploy/sheets/users.csv');
if (!usersCsv.includes('agent,777777,agent,active')) {
  throw new Error('deploy/sheets/users.csv must include agent / 777777.');
}

const sample = JSON.parse(read('samples/sample_payloads.json'));
const requiredSamples = [
  'login_agent',
  'create_image_url_only',
  'create_prompt_package',
  'list_pending_relay',
  'update_relay_result',
  'update_relay',
  'trash_image',
  'delete_image_record'
];
for (const key of requiredSamples) {
  if (!sample[key]) throw new Error(`samples/sample_payloads.json missing ${key}.`);
}

console.log('C4E relay package MVP artifact check passed.');
