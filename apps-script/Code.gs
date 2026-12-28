const RSVP_SHEET_NAME = 'RSVP';
const MAX_NAME_LENGTH = 60;
const MAX_GUEST_LENGTH = 60;

function doPost(e) {
  let lock;
  try {
    const raw = e && e.postData && e.postData.contents;
    if (!raw || raw.length > 4096) return jsonResponse({ok: false, error: 'invalid_request'});

    const data = JSON.parse(raw);
    const name = validateText(data.name, MAX_NAME_LENGTH, 'name');
    const guest = validateText(data.guest || '', MAX_GUEST_LENGTH, 'guest', true);
    const attend = data.attend;
    const count = data.count;

    if (attend !== 'yes' && attend !== 'no') {
      throw new Error('invalid_attendance');
    }
    if (!Number.isInteger(count) || count < 1 || count > 10) {
      throw new Error('invalid_count');
    }

    lock = LockService.getScriptLock();
    lock.waitLock(10000);

    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    if (!spreadsheet) throw new Error('spreadsheet_not_found');
    const sheet = spreadsheet.getSheetByName(RSVP_SHEET_NAME) || spreadsheet.insertSheet(RSVP_SHEET_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['Thời gian', 'Tên', 'Tham dự', 'Số người', 'Tên trên link mời']);
    }
    sheet.appendRow([new Date(), name, attend, count, guest]);
    return jsonResponse({ok: true});
  } catch (error) {
    const message = error && error.message;
    const knownErrors = ['invalid_request', 'invalid_json', 'invalid_name', 'invalid_guest', 'invalid_attendance', 'invalid_count', 'spreadsheet_not_found'];
    return jsonResponse({ok: false, error: knownErrors.indexOf(message) !== -1 ? message : 'request_failed'});
  } finally {
    if (lock && lock.hasLock()) lock.releaseLock();
  }
}

function validateText(value, maxLength, field, allowEmpty) {
  if (typeof value !== 'string') throw new Error('invalid_' + field);
  const text = value.trim();
  if ((!allowEmpty && !text) || text.length > maxLength || /^[=+\-@]/.test(text) || /[\u0000-\u001f\u007f]/.test(text)) {
    throw new Error('invalid_' + field);
  }
  return text;
}

function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
