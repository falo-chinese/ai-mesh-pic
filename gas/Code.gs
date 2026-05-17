/**
 * C4E AI Mesh Relay Package MVP v0.2
 *
 * Positioning:
 * - Scenario 1: image_url_only
 *   User only provides a Google image URL. Agent uses default handling.
 * - Scenario 2: prompt_package
 *   User provides image URL plus original/reply prompts and memos.
 *
 * Optional Script Properties:
 * - SPREADSHEET_ID
 * - CODE_FOLDER_ID
 * - UPLOAD_FOLDER_ID
 *
 * POC default resources:
 * - SPREADSHEET_ID: 1R8IZvkd0o3Kw2pRGVFJNlGUqbIdnyFr3xjZ3L9S0MNM
 * - CODE_FOLDER_ID: 1LFSfDuL4LSK4ttTCTAtDHpJGxZzgOTa8
 * - UPLOAD_FOLDER_ID: 1mgpM5ag2v5rSpveyoddDPTjRK2siOYIp
 *
 * POC note:
 * Passwords are plain text in the `users` sheet for teaching/demo only.
 * Production should use hashed passwords and a stronger session model.
 */

const CONFIG = {
  VERSION: '0.2.0',
  DEFAULT_RESOURCES: {
    SPREADSHEET_ID: '1R8IZvkd0o3Kw2pRGVFJNlGUqbIdnyFr3xjZ3L9S0MNM',
    CODE_FOLDER_ID: '1LFSfDuL4LSK4ttTCTAtDHpJGxZzgOTa8',
    UPLOAD_FOLDER_ID: '1mgpM5ag2v5rSpveyoddDPTjRK2siOYIp'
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
  DEFAULT_PROMPTS: {
    original_prompt: '請觀察這張圖片，整理出可給下一個 AI node 使用的重點。',
    reply_prompt: '請用繁體中文回覆，包含觀察、判斷、下一步建議。',
    original_prompt_memo: 'image_url_only 模式使用的預設原始指令。',
    reply_prompt_memo: 'image_url_only 模式使用的預設回覆規則。'
  }
};

function doGet(e) {
  return handleRequest_(e);
}

function doPost(e) {
  return handleRequest_(e);
}

function handleRequest_(e) {
  try {
    const payload = readPayload_(e);
    const action = payload.action || 'ping';

    if (action === 'ping') return json_({
      ok: true,
      version: CONFIG.VERSION,
      message: 'C4E relay package API is reachable.',
      time: now_()
    });

    if (action === 'schema') return json_({
      ok: true,
      version: CONFIG.VERSION,
      schema: CONFIG.HEADERS,
      relay_modes: ['image_url_only', 'prompt_package'],
      process_statuses: ['pending', 'processing', 'done', 'error']
    });

    if (action === 'init') return init_();
    if (action === 'login') return login_(payload);

    const user = assertUser_(payload);

    if (action === 'create_relay') return createRelay_(payload, user);
    if (action === 'upload_image') return createRelay_(Object.assign({}, payload, { relay_mode: 'prompt_package' }), user);
    if (action === 'list_relay') return listRelay_(payload, user);
    if (action === 'list_images') return listRelay_(payload, user);
    if (action === 'get_relay') return getRelay_(payload, user);
    if (action === 'update_relay') return updateRelay_(payload, user);
    if (action === 'list_pending_relay') return listPendingRelay_(payload, user);
    if (action === 'list_pending_images') return listPendingRelay_(payload, user);
    if (action === 'claim_relay') return claimRelay_(payload, user);
    if (action === 'update_relay_result') return updateRelayResult_(payload, user);
    if (action === 'mark_relay_error') return markRelayError_(payload, user);
    if (action === 'trash_image') return trashRelay_(payload, user);
    if (action === 'restore_image') return restoreRelay_(payload, user);
    if (action === 'delete_image_record') return deleteRelayRecord_(payload, user);
    if (action === 'export_relay_json') return exportRelayJson_(payload, user);
    if (action === 'export_relay_csv') return exportRelayCsv_(payload, user);
    if (action === 'import_relay_json') return importRelayJson_(payload, user);
    if (action === 'list_operation_log') return listOperationLog_(payload, user);
    if (action === 'clear_operation_log') return clearOperationLog_(payload, user);

    return json_({ ok: false, error: 'Unknown action: ' + action }, 400);
  } catch (err) {
    return json_({
      ok: false,
      error: String(err && err.message ? err.message : err),
      time: now_()
    }, 500);
  }
}

function init_() {
  ensureAllSheets_();
  ensureDefaultUsers_();
  logOperation_({ username: 'system', role: 'system' }, 'init', '', {
    version: CONFIG.VERSION,
    code_folder_id: getConfigValue_('CODE_FOLDER_ID'),
    upload_folder_id: getConfigValue_('UPLOAD_FOLDER_ID')
  });

  return json_({
    ok: true,
    message: 'C4E relay package sheets are ready.',
    sheets: Object.keys(CONFIG.HEADERS),
    spreadsheet_id: getConfigValue_('SPREADSHEET_ID'),
    code_folder_id: getConfigValue_('CODE_FOLDER_ID'),
    upload_folder_id: getConfigValue_('UPLOAD_FOLDER_ID')
  });
}

function login_(payload) {
  ensureAllSheets_();
  ensureDefaultUsers_();
  const user = findActiveUser_(payload.username, payload.password);
  if (!user) throw new Error('Login failed.');

  const spreadsheetId = getConfigValue_('SPREADSHEET_ID');
  const uploadFolderId = getConfigValue_('UPLOAD_FOLDER_ID');
  logOperation_(user, 'login', '', { username: user.username });
  return json_({
    ok: true,
    user: {
      username: user.username,
      role: user.role,
      status: user.status
    },
    spreadsheet_id: spreadsheetId,
    spreadsheet_url: spreadsheetId ? 'https://docs.google.com/spreadsheets/d/' + encodeURIComponent(spreadsheetId) + '/edit' : '',
    upload_folder_id: uploadFolderId,
    upload_folder_url: uploadFolderId ? 'https://drive.google.com/drive/folders/' + encodeURIComponent(uploadFolderId) : ''
  });
}

function createRelay_(payload, user) {
  ensureSheet_(CONFIG.SHEETS.IMAGE_RELAY);

  const relayMode = normalizeRelayMode_(payload.relay_mode);
  const now = now_();
  const imageInfo = resolveImageInfo_(payload, relayMode);

  const row = {
    relay_id: payload.relay_id || makeId_('REL'),
    relay_mode: relayMode,
    username: user.username,
    source_node: payload.source_node || '',
    target_note: payload.target_note || '',
    image_source_type: imageInfo.image_source_type,
    image_file_name: imageInfo.image_file_name,
    original_file_name: imageInfo.original_file_name,
    stored_file_name: imageInfo.stored_file_name,
    drive_file_id: imageInfo.drive_file_id,
    image_url: imageInfo.image_url,
    original_prompt: promptValue_(payload.original_prompt, relayMode, 'original_prompt'),
    reply_prompt: promptValue_(payload.reply_prompt, relayMode, 'reply_prompt'),
    original_prompt_memo: promptValue_(payload.original_prompt_memo, relayMode, 'original_prompt_memo'),
    reply_prompt_memo: promptValue_(payload.reply_prompt_memo, relayMode, 'reply_prompt_memo'),
    task_status: payload.task_status || 'open',
    process_status: payload.process_status || 'pending',
    assigned_agent: payload.assigned_agent || '',
    processed_by: '',
    processed_at: '',
    response_text: '',
    response_json: '',
    response_memo: '',
    error_message: '',
    status: 'active',
    trashed_at: '',
    trashed_by: '',
    created_at: now,
    updated_at: now
  };

  appendRow_(CONFIG.SHEETS.IMAGE_RELAY, row);
  logOperation_(user, 'create_relay', row.relay_id, {
    relay_mode: row.relay_mode,
    image_source_type: row.image_source_type,
    target_note: row.target_note
  });

  return json_({ ok: true, relay: row });
}

function listRelay_(payload, user) {
  const rows = filterRelayRows_(payload);
  logOperation_(user, 'list_relay', '', {
    count: rows.length,
    relay_mode: payload.relay_mode || '',
    process_status: payload.process_status || ''
  });

  return json_({
    ok: true,
    username: user.username,
    rows: rows
  });
}

function getRelay_(payload, user) {
  if (!payload.relay_id) throw new Error('relay_id is required.');
  const found = findRowByValue_(CONFIG.SHEETS.IMAGE_RELAY, 'relay_id', payload.relay_id);
  if (!found) throw new Error('Relay record not found: ' + payload.relay_id);
  logOperation_(user, 'get_relay', payload.relay_id, {});
  return json_({ ok: true, relay: found.row });
}

function updateRelay_(payload, user) {
  if (!payload.relay_id) throw new Error('relay_id is required.');
  const found = findRowByValue_(CONFIG.SHEETS.IMAGE_RELAY, 'relay_id', payload.relay_id);
  if (!found) throw new Error('Relay record not found: ' + payload.relay_id);

  const editableFields = [
    'relay_mode',
    'source_node',
    'target_note',
    'image_file_name',
    'original_file_name',
    'drive_file_id',
    'image_url',
    'original_prompt',
    'reply_prompt',
    'original_prompt_memo',
    'reply_prompt_memo',
    'task_status',
    'process_status'
  ];

  const updated = Object.assign({}, found.row);
  editableFields.forEach(function(field) {
    if (payload[field] !== undefined) updated[field] = payload[field];
  });
  updated.relay_mode = normalizeRelayMode_(updated.relay_mode);
  updated.drive_file_id = updated.drive_file_id || extractDriveFileId_(updated.image_url);
  updated.updated_at = now_();

  writeRowAt_(CONFIG.SHEETS.IMAGE_RELAY, found.rowNumber, updated);
  logOperation_(user, 'update_relay', payload.relay_id, {
    fields: editableFields.filter(function(field) {
      return payload[field] !== undefined;
    })
  });

  return json_({ ok: true, relay: updated });
}

function listPendingRelay_(payload, user) {
  const rows = filterRelayRows_(Object.assign({}, payload, {
    status: 'active',
    process_status: payload.process_status || 'pending'
  }));
  logOperation_(user, 'list_pending_relay', '', { count: rows.length });
  return json_({ ok: true, rows: rows });
}

function claimRelay_(payload, user) {
  if (!payload.relay_id) throw new Error('relay_id is required.');
  const found = findRowByValue_(CONFIG.SHEETS.IMAGE_RELAY, 'relay_id', payload.relay_id);
  if (!found) throw new Error('Relay record not found: ' + payload.relay_id);

  const now = now_();
  const updated = Object.assign({}, found.row, {
    process_status: 'processing',
    assigned_agent: payload.assigned_agent || user.username,
    processed_by: payload.processed_by || user.username,
    updated_at: now
  });
  writeRowAt_(CONFIG.SHEETS.IMAGE_RELAY, found.rowNumber, updated);
  logOperation_(user, 'claim_relay', payload.relay_id, { assigned_agent: updated.assigned_agent });
  return json_({ ok: true, relay: updated });
}

function updateRelayResult_(payload, user) {
  if (!payload.relay_id) throw new Error('relay_id is required.');
  const found = findRowByValue_(CONFIG.SHEETS.IMAGE_RELAY, 'relay_id', payload.relay_id);
  if (!found) throw new Error('Relay record not found: ' + payload.relay_id);

  const now = now_();
  const updated = Object.assign({}, found.row, {
    task_status: payload.task_status || found.row.task_status || 'open',
    process_status: payload.process_status || 'done',
    assigned_agent: payload.assigned_agent || found.row.assigned_agent || user.username,
    processed_by: payload.processed_by || user.username,
    processed_at: payload.processed_at || now,
    response_text: payload.response_text !== undefined ? payload.response_text : found.row.response_text,
    response_json: payload.response_json !== undefined ? safeJsonText_(payload.response_json) : found.row.response_json,
    response_memo: payload.response_memo !== undefined ? payload.response_memo : found.row.response_memo,
    error_message: '',
    updated_at: now
  });

  writeRowAt_(CONFIG.SHEETS.IMAGE_RELAY, found.rowNumber, updated);
  logOperation_(user, 'update_relay_result', payload.relay_id, {
    process_status: updated.process_status,
    processed_by: updated.processed_by
  });
  return json_({ ok: true, relay: updated });
}

function markRelayError_(payload, user) {
  if (!payload.relay_id) throw new Error('relay_id is required.');
  const found = findRowByValue_(CONFIG.SHEETS.IMAGE_RELAY, 'relay_id', payload.relay_id);
  if (!found) throw new Error('Relay record not found: ' + payload.relay_id);

  const now = now_();
  const updated = Object.assign({}, found.row, {
    process_status: 'error',
    processed_by: payload.processed_by || user.username,
    processed_at: now,
    error_message: payload.error_message || 'Agent reported an error.',
    updated_at: now
  });

  writeRowAt_(CONFIG.SHEETS.IMAGE_RELAY, found.rowNumber, updated);
  logOperation_(user, 'mark_relay_error', payload.relay_id, { error_message: updated.error_message });
  return json_({ ok: true, relay: updated });
}

function trashRelay_(payload, user) {
  if (!payload.relay_id) throw new Error('relay_id is required.');
  const found = findRowByValue_(CONFIG.SHEETS.IMAGE_RELAY, 'relay_id', payload.relay_id);
  if (!found) throw new Error('Relay record not found: ' + payload.relay_id);

  const now = now_();
  const updated = Object.assign({}, found.row, {
    status: 'trashed',
    trashed_at: now,
    trashed_by: user.username,
    updated_at: now
  });
  writeRowAt_(CONFIG.SHEETS.IMAGE_RELAY, found.rowNumber, updated);
  logOperation_(user, 'trash_image', payload.relay_id, { drive_file_id: updated.drive_file_id || '' });

  return json_({
    ok: true,
    message: 'Relay record moved to list trash. Drive file is not deleted.',
    relay: updated
  });
}

function restoreRelay_(payload, user) {
  if (!payload.relay_id) throw new Error('relay_id is required.');
  const found = findRowByValue_(CONFIG.SHEETS.IMAGE_RELAY, 'relay_id', payload.relay_id);
  if (!found) throw new Error('Relay record not found: ' + payload.relay_id);

  const now = now_();
  const updated = Object.assign({}, found.row, {
    status: 'active',
    trashed_at: '',
    trashed_by: '',
    updated_at: now
  });
  writeRowAt_(CONFIG.SHEETS.IMAGE_RELAY, found.rowNumber, updated);
  logOperation_(user, 'restore_image', payload.relay_id, { drive_file_id: updated.drive_file_id || '' });

  return json_({
    ok: true,
    message: 'Relay record restored from list trash. Drive file is not changed.',
    relay: updated
  });
}

function deleteRelayRecord_(payload, user) {
  if (!payload.relay_id) throw new Error('relay_id is required.');
  const found = findRowByValue_(CONFIG.SHEETS.IMAGE_RELAY, 'relay_id', payload.relay_id);
  if (!found) throw new Error('Relay record not found: ' + payload.relay_id);

  deleteRow_(CONFIG.SHEETS.IMAGE_RELAY, found.rowNumber);
  logOperation_(user, 'delete_image_record', payload.relay_id, { drive_file_id: found.row.drive_file_id || '' });

  return json_({
    ok: true,
    message: 'Relay record permanently removed from list. Drive file is not deleted.',
    relay_id: payload.relay_id,
    drive_file_id: found.row.drive_file_id || '',
    deleted_by: user.username
  });
}

function exportRelayJson_(payload, user) {
  const rows = filterRelayRows_(payload);
  logOperation_(user, 'export_relay_json', '', { count: rows.length });
  return json_({ ok: true, exported_at: now_(), rows: rows });
}

function exportRelayCsv_(payload, user) {
  const rows = filterRelayRows_(payload);
  const headers = CONFIG.HEADERS.image_relay;
  const csv = [headers.join(',')].concat(rows.map(function(row) {
    return headers.map(function(header) {
      return csvCell_(row[header]);
    }).join(',');
  })).join('\n');

  logOperation_(user, 'export_relay_csv', '', { count: rows.length });
  return json_({ ok: true, exported_at: now_(), csv: csv });
}

function importRelayJson_(payload, user) {
  const rows = Array.isArray(payload.rows) ? payload.rows : [];
  if (!rows.length) throw new Error('rows array is required.');

  let imported = 0;
  rows.forEach(function(inputRow) {
    const now = now_();
    const row = normalizeRelayImportRow_(inputRow, user, now);
    appendRow_(CONFIG.SHEETS.IMAGE_RELAY, row);
    imported += 1;
  });

  logOperation_(user, 'import_relay_json', '', { imported: imported });
  return json_({ ok: true, imported: imported });
}

function listOperationLog_(payload, user) {
  const rows = readRows_(CONFIG.SHEETS.OPERATION_LOG);
  const limit = Number(payload.limit || 200);
  return json_({ ok: true, rows: rows.slice(Math.max(rows.length - limit, 0)).reverse() });
}

function clearOperationLog_(payload, user) {
  const sheet = ensureSheet_(CONFIG.SHEETS.OPERATION_LOG);
  clearRowsKeepHeader_(sheet);
  logOperation_(user, 'clear_operation_log', '', {});
  return json_({ ok: true, message: 'operation_log cleared.' });
}

function resolveImageInfo_(payload, relayMode) {
  if (payload.data_base64) {
    const originalFileName = payload.original_file_name || payload.file_name || makeId_('image') + '.png';
    const storedFileName = makeStoredFileName_(originalFileName);
    const fileRemark = payload.image_file_name || '';
    const mimeType = payload.mime_type || detectMimeType_(originalFileName);
    if (!String(mimeType).startsWith('image/')) {
      throw new Error('Only image files are allowed for Drive upload in this MVP.');
    }

    const bytes = Utilities.base64Decode(cleanBase64_(payload.data_base64));
    const blob = Utilities.newBlob(bytes, mimeType, storedFileName);
    const file = DriveApp.createFile(blob);
    file.moveTo(getUploadFolder_());
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    const driveFileId = file.getId();

    return {
      image_source_type: 'drive_upload',
      image_file_name: fileRemark,
      original_file_name: originalFileName,
      stored_file_name: storedFileName,
      drive_file_id: driveFileId,
      image_url: 'https://drive.google.com/uc?export=view&id=' + encodeURIComponent(driveFileId)
    };
  }

  const imageUrl = payload.image_url || payload.drive_url || payload.google_image_url || '';
  if (!imageUrl) throw new Error('image_url is required for ' + relayMode + '.');

  return {
    image_source_type: 'google_url',
    image_file_name: payload.image_file_name || '',
    original_file_name: payload.original_file_name || '',
    stored_file_name: payload.stored_file_name || '',
    drive_file_id: payload.drive_file_id || extractDriveFileId_(imageUrl),
    image_url: imageUrl
  };
}

function normalizeRelayMode_(value) {
  if (value === 'prompt_package') return 'prompt_package';
  if (value === 'image_url_only') return 'image_url_only';
  return 'image_url_only';
}

function promptValue_(value, relayMode, key) {
  if (value !== undefined && value !== null && String(value) !== '') return String(value);
  if (relayMode === 'image_url_only') return CONFIG.DEFAULT_PROMPTS[key] || '';
  return '';
}

function filterRelayRows_(payload) {
  let rows = readRows_(CONFIG.SHEETS.IMAGE_RELAY);
  const includeTrashed = String(payload.include_trashed || '') === 'true';

  rows = rows.filter(function(row) {
    if (!includeTrashed && String(row.status || 'active') === 'trashed') return false;
    if (payload.status && String(row.status) !== String(payload.status)) return false;
    if (payload.relay_mode && String(row.relay_mode) !== String(payload.relay_mode)) return false;
    if (payload.process_status && String(row.process_status) !== String(payload.process_status)) return false;
    if (payload.username_filter && String(row.username) !== String(payload.username_filter)) return false;
    if (payload.relay_id && String(row.relay_id) !== String(payload.relay_id)) return false;
    if (payload.q) return rowMatchesQuery_(row, String(payload.q));
    return true;
  });

  const limit = Math.max(Number(payload.limit || rows.length || 100), 1);
  const offset = Math.max(Number(payload.offset || 0), 0);
  return rows.slice(offset, offset + limit);
}

function rowMatchesQuery_(row, query) {
  const lower = query.toLowerCase();
  return CONFIG.HEADERS.image_relay.some(function(header) {
    return String(row[header] || '').toLowerCase().indexOf(lower) >= 0;
  });
}

function normalizeRelayImportRow_(inputRow, user, now) {
  const relayMode = normalizeRelayMode_(inputRow.relay_mode);
  const row = {};
  CONFIG.HEADERS.image_relay.forEach(function(header) {
    row[header] = inputRow[header] !== undefined ? inputRow[header] : '';
  });

  row.relay_id = row.relay_id || makeId_('IMP');
  row.relay_mode = relayMode;
  row.username = row.username || user.username;
  row.image_source_type = row.image_source_type || 'google_url';
  row.task_status = row.task_status || 'open';
  row.process_status = row.process_status || 'pending';
  row.status = row.status || 'active';
  row.created_at = row.created_at || now;
  row.updated_at = now;
  return row;
}

function assertUser_(payload) {
  const user = findActiveUser_(payload.username, payload.password);
  if (!user) throw new Error('Auth failed.');
  return user;
}

function findActiveUser_(username, password) {
  if (!username || !password) return null;
  ensureAllSheets_();
  ensureDefaultUsers_();
  const rows = readRows_(CONFIG.SHEETS.USERS);
  return rows.find(function(row) {
    return String(row.username) === String(username) &&
      String(row.password) === String(password) &&
      String(row.status) === 'active';
  }) || null;
}

function logOperation_(user, action, relayId, detail) {
  ensureSheet_(CONFIG.SHEETS.OPERATION_LOG);
  appendRow_(CONFIG.SHEETS.OPERATION_LOG, {
    log_id: makeId_('LOG'),
    username: user.username || '',
    role: user.role || '',
    action: action,
    relay_id: relayId || '',
    detail_json: safeJsonText_(detail || {}),
    created_at: now_()
  });
}

function ensureAllSheets_() {
  Object.keys(CONFIG.HEADERS).forEach(function(sheetName) {
    ensureSheet_(sheetName);
  });
}

function ensureDefaultUsers_() {
  const sheet = ensureSheet_(CONFIG.SHEETS.USERS);
  const rows = readRows_(CONFIG.SHEETS.USERS);
  const existing = {};
  rows.forEach(function(row) {
    existing[String(row.username)] = true;
  });

  CONFIG.DEFAULT_USERS.forEach(function(userRow) {
    if (!existing[String(userRow[0])]) sheet.appendRow(userRow);
  });
}

function ensureSheet_(sheetName) {
  const ss = getSpreadsheet_();
  let sheet = ss.getSheetByName(sheetName);
  if (!sheet) sheet = ss.insertSheet(sheetName);

  const headers = CONFIG.HEADERS[sheetName];
  if (!headers) throw new Error('Unknown sheet schema: ' + sheetName);

  const current = sheet.getRange(1, 1, 1, headers.length).getValues()[0];
  const needsHeader = current.join('') === '' || headers.some(function(header, index) {
    return current[index] !== header;
  });

  if (needsHeader) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
  }

  return sheet;
}

function readRows_(sheetName) {
  const sheet = ensureSheet_(sheetName);
  const headers = CONFIG.HEADERS[sheetName];
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];

  return sheet.getRange(2, 1, lastRow - 1, headers.length)
    .getValues()
    .filter(function(row) {
      return row.join('') !== '';
    })
    .map(function(row) {
      const objectRow = {};
      headers.forEach(function(header, index) {
        objectRow[header] = row[index];
      });
      return objectRow;
    });
}

function appendRow_(sheetName, objectRow) {
  const sheet = ensureSheet_(sheetName);
  const headers = CONFIG.HEADERS[sheetName];
  sheet.appendRow(headers.map(function(header) {
    return objectRow[header] !== undefined ? objectRow[header] : '';
  }));
}

function writeRowAt_(sheetName, rowNumber, objectRow) {
  const sheet = ensureSheet_(sheetName);
  const headers = CONFIG.HEADERS[sheetName];
  sheet.getRange(rowNumber, 1, 1, headers.length).setValues([headers.map(function(header) {
    return objectRow[header] !== undefined ? objectRow[header] : '';
  })]);
}

function findRowByValue_(sheetName, key, value) {
  const sheet = ensureSheet_(sheetName);
  const headers = CONFIG.HEADERS[sheetName];
  const keyIndex = headers.indexOf(key);
  if (keyIndex < 0) throw new Error('Unknown key: ' + key);

  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return null;

  const rows = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
  for (let index = 0; index < rows.length; index += 1) {
    if (String(rows[index][keyIndex]) === String(value)) {
      const objectRow = {};
      headers.forEach(function(header, headerIndex) {
        objectRow[header] = rows[index][headerIndex];
      });
      return { rowNumber: index + 2, row: objectRow };
    }
  }

  return null;
}

function deleteRow_(sheetName, rowNumber) {
  const sheet = ensureSheet_(sheetName);
  sheet.deleteRow(rowNumber);
}

function clearRowsKeepHeader_(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) sheet.deleteRows(2, lastRow - 1);
}

function readPayload_(e) {
  const params = e && e.parameter ? Object.assign({}, e.parameter) : {};
  const raw = e && e.postData && e.postData.contents ? e.postData.contents : '';
  if (!raw) return params;

  try {
    return Object.assign(params, JSON.parse(raw));
  } catch (err) {
    return params;
  }
}

function getSpreadsheet_() {
  const spreadsheetId = getConfigValue_('SPREADSHEET_ID');
  if (spreadsheetId) return SpreadsheetApp.openById(spreadsheetId);

  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;

  throw new Error('SPREADSHEET_ID is required.');
}

function getUploadFolder_() {
  const folderId = getConfigValue_('UPLOAD_FOLDER_ID');
  if (!folderId) throw new Error('UPLOAD_FOLDER_ID is required.');
  return DriveApp.getFolderById(folderId);
}

function getConfigValue_(key) {
  return getProp_(key) || CONFIG.DEFAULT_RESOURCES[key] || '';
}

function getProp_(key) {
  return PropertiesService.getScriptProperties().getProperty(key) || '';
}

function detectMimeType_(fileName) {
  const lower = String(fileName).toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.gif')) return 'image/gif';
  if (lower.endsWith('.webp')) return 'image/webp';
  return 'application/octet-stream';
}

function makeStoredFileName_(originalFileName) {
  const cleanName = String(originalFileName || 'image.png').trim() || 'image.png';
  const stamp = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyyMMddHHmmss');
  const dotIndex = cleanName.lastIndexOf('.');
  if (dotIndex > 0 && dotIndex < cleanName.length - 1) {
    return cleanName.slice(0, dotIndex) + '__' + stamp + cleanName.slice(dotIndex);
  }
  return cleanName + '__' + stamp;
}

function extractDriveFileId_(url) {
  const text = String(url || '');
  const fileMatch = text.match(/\/file\/d\/([^/]+)/);
  if (fileMatch) return fileMatch[1];
  const idMatch = text.match(/[?&]id=([^&]+)/);
  if (idMatch) return idMatch[1];
  return '';
}

function cleanBase64_(value) {
  return String(value).replace(/^data:[^;]+;base64,/, '');
}

function safeJsonText_(value) {
  if (value === undefined || value === null) return '';
  if (typeof value === 'string') return value;
  return JSON.stringify(value);
}

function csvCell_(value) {
  const text = String(value === undefined || value === null ? '' : value);
  if (/[",\n\r]/.test(text)) return '"' + text.replace(/"/g, '""') + '"';
  return text;
}

function makeId_(prefix) {
  const stamp = Utilities.formatDate(new Date(), 'Etc/UTC', 'yyyyMMddHHmmss');
  const random = Math.floor(Math.random() * 100000).toString().padStart(5, '0');
  return prefix + '-' + stamp + '-' + random;
}

function now_() {
  return new Date().toISOString();
}

function json_(payload, statusCode) {
  if (statusCode) payload.status_code = statusCode;
  return ContentService
    .createTextOutput(JSON.stringify(payload, null, 2))
    .setMimeType(ContentService.MimeType.JSON);
}
