const RSVP_SHEET_NAME = 'RSVP';
const GUEST_SHEET_NAME = 'KhachMoi';
const INVITATION_URL = 'https://nguyenphunghieumomo-prog.github.io/kim-tuyen-phung-hieu/';
const MAX_NAME_LENGTH = 60;
const MAX_GUEST_LENGTH = 60;

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Tạo link')
    .addItem('Tạo link và tin nhắn mời', 'createGuestLinks')
    .addToUi();
}

function createGuestLinks() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = spreadsheet.getSheetByName(GUEST_SHEET_NAME) || spreadsheet.insertSheet(GUEST_SHEET_NAME);
  const lock = LockService.getDocumentLock();
  lock.waitLock(10000);

  try {
    if (sheet.getLastRow() === 0) {
      sheet.getRange(1, 1, 1, 3).setValues([['Tên khách', 'Link mời', 'Tin nhắn mời']]);
      SpreadsheetApp.getUi().alert('Đã tạo tab KhachMoi. Nhập tên khách từ dòng 2 cột A, rồi chọn Tạo link → Tạo link và tin nhắn mời.');
      return;
    }

    const lastRow = sheet.getLastRow();
    if (lastRow < 2) {
      SpreadsheetApp.getUi().alert('Nhập tên khách vào cột A từ dòng 2 trở đi.');
      return;
    }

    const names = sheet.getRange(2, 1, lastRow - 1, 1).getDisplayValues();
    const output = names.map(function(row) {
      const name = row[0].trim();
      if (!name) return ['', ''];
      if (name.length > MAX_GUEST_LENGTH || /^[=+\-@]/.test(name) || /[\u0000-\u001f\u007f]/.test(name)) {
        return ['Lỗi: tên không hợp lệ (tối đa 60 ký tự; không bắt đầu bằng = + - @)', ''];
      }

      const link = INVITATION_URL + '?khach=' + encodeURIComponent(name);
      const message = 'Thân mời ' + name + ' đến chung vui lễ đám hỏi và vu quy của Kim Tuyền & Phùng Hiếu lúc 10:00, Thứ Bảy ngày 16/01/2027. Xem thiệp và xác nhận tham dự: ' + link;
      return [link, message];
    });

    sheet.getRange(1, 1, 1, 3).setValues([['Tên khách', 'Link mời', 'Tin nhắn mời']]);
    sheet.getRange(2, 2, output.length, 2).setNumberFormat('@').setValues(output);
    SpreadsheetApp.getUi().alert('Đã tạo/cập nhật link và tin nhắn mời cho ' + output.filter(function(row) { return row[0].indexOf('https://') === 0; }).length + ' khách.');
  } finally {
    lock.releaseLock();
  }
}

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
