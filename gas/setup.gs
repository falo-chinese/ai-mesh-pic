/**
 * C4E Relay Package setup.gs
 *
 * Development-stage setup tool.
 *
 * This file sits beside Code.gs in the Apps Script project.
 * It is NOT a Web App endpoint and does NOT need deployment.
 * Run it manually in the Apps Script editor when you want to reset the Sheet
 * into the latest v0.2 structure.
 *
 * Important:
 * - It clears existing users / image_relay / operation_log content.
 * - It does not migrate old data.
 * - It does not delete Google Drive files.
 */

const SETUP_C4E = {
  VERSION: '0.2.0',
  DEFAULT_RESOURCES: {
    SPREADSHEET_ID: '1R8IZvkd0o3Kw2pRGVFJNlGUqbIdnyFr3xjZ3L9S0MNM'
  },
  SHEETS: {
    USERS: 'users',
    IMAGE_RELAY: 'image_relay',
    OPERATION_LOG: 'operation_log'
  },
  HEADERS: {
    users: ['username', 'password', 'role', 'status'],
    image_relay: [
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
    ],
    operation_log: [
      'log_id',
      'username',
      'role',
      'action',
      'relay_id',
      'detail_json',
      'created_at'
    ]
  },
  DEFAULT_USERS: [
    ['user001', '666666', 'user', 'active'],
    ['admin', '888888', 'admin', 'active'],
    ['agent', '777777', 'agent', 'active']
  ],
  DEFAULT_USER_TEXT: 'agent,777777,agent,active'
};

function setupResetC4E() {
  const ss = setupGetSpreadsheet_();
  const startedAt = setupNow_();
  const result = {
    ok: true,
    version: SETUP_C4E.VERSION,
    mode: 'reset',
    started_at: startedAt,
    sheets: {}
  };

  result.sheets[SETUP_C4E.SHEETS.USERS] = setupResetSheet_(
    ss,
    SETUP_C4E.SHEETS.USERS,
    SETUP_C4E.HEADERS.users,
    SETUP_C4E.DEFAULT_USERS
  );
  result.sheets[SETUP_C4E.SHEETS.IMAGE_RELAY] = setupResetSheet_(
    ss,
    SETUP_C4E.SHEETS.IMAGE_RELAY,
    SETUP_C4E.HEADERS.image_relay,
    []
  );
  result.sheets[SETUP_C4E.SHEETS.OPERATION_LOG] = setupResetSheet_(
    ss,
    SETUP_C4E.SHEETS.OPERATION_LOG,
    SETUP_C4E.HEADERS.operation_log,
    []
  );

  setupAppendOperationLog_(ss, 'setup', 'setupResetC4E', '', {
    mode: 'reset',
    note: 'Sheet content cleared and rebuilt with current schema. Drive files were not deleted.'
  });

  result.finished_at = setupNow_();
  Logger.log(JSON.stringify(result, null, 2));
  return result;
}

function setupResetSheet_(ss, sheetName, headers, rows) {
  const sheet = setupEnsureSheet_(ss, sheetName);
  sheet.clear();
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  sheet.setFrozenRows(1);

  if (rows.length) {
    sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
  }

  return {
    action: 'reset',
    header_count: headers.length,
    row_count: rows.length,
    cleared: true
  };
}

function setupAppendOperationLog_(ss, username, action, relayId, detail) {
  const sheet = setupEnsureSheet_(ss, SETUP_C4E.SHEETS.OPERATION_LOG);
  const headers = SETUP_C4E.HEADERS.operation_log;

  if (sheet.getLastRow() < 1) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
  }

  sheet.appendRow([
    setupMakeId_('LOG'),
    username,
    'setup',
    action,
    relayId || '',
    JSON.stringify(detail || {}),
    setupNow_()
  ]);
}

function setupEnsureSheet_(ss, sheetName) {
  return ss.getSheetByName(sheetName) || ss.insertSheet(sheetName);
}

function setupGetSpreadsheet_() {
  const spreadsheetId = setupGetProp_('SPREADSHEET_ID') || SETUP_C4E.DEFAULT_RESOURCES.SPREADSHEET_ID;
  if (spreadsheetId) return SpreadsheetApp.openById(spreadsheetId);

  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;

  throw new Error('SPREADSHEET_ID is required.');
}

function setupGetProp_(key) {
  return PropertiesService.getScriptProperties().getProperty(key) || '';
}

function setupMakeId_(prefix) {
  const stamp = Utilities.formatDate(new Date(), 'Etc/UTC', 'yyyyMMddHHmmss');
  const random = Math.floor(Math.random() * 100000).toString().padStart(5, '0');
  return prefix + '-' + stamp + '-' + random;
}

function setupNow_() {
  return new Date().toISOString();
}
