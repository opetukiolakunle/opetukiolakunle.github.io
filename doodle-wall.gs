// Paste into a new project at script.google.com, then Deploy > New deployment > Web app.
// Execute as: Me. Who has access: Anyone.
// Drawings are kept in a Google Sheet called "Doodle wall". To clear the board, delete its rows.

function sheet() {
  var store = PropertiesService.getScriptProperties();
  var id = store.getProperty("sheet");
  if (!id) {
    id = SpreadsheetApp.create("Doodle wall").getId();
    store.setProperty("sheet", id);
  }
  return SpreadsheetApp.openById(id);
}

// Sends the drawings to the website.
function doGet() {
  var tab = sheet().getSheets()[0];
  var all = [];
  var last = tab.getLastRow();
  if (last) {
    var first = Math.max(1, last - 199);
    tab.getRange(first, 2, last - first + 1, 1).getValues().forEach(function (row) {
      try { all = all.concat(JSON.parse(row[0])); } catch (err) {}
    });
  }
  return ContentService.createTextOutput(JSON.stringify(all)).setMimeType(ContentService.MimeType.JSON);
}

// Saves a new drawing.
function doPost(e) {
  var data = JSON.parse(e.postData.contents);
  if (!valid(data.strokes)) return reply("no");
  var strokes = JSON.stringify(data.strokes);
  if (strokes.length > 45000) return reply("no");
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  sheet().getSheets()[0].appendRow([new Date(), strokes]);
  lock.releaseLock();
  return reply("ok");
}

function valid(list) {
  return Array.isArray(list) && list.length > 0 && list.every(function (s) {
    return s && /^#[0-9a-fA-F]{6}$/.test(s.c) && (s.w === 3 || s.w === 9) && Array.isArray(s.p) && s.p.length > 0 &&
      s.p.every(function (q) { return Array.isArray(q) && q.length === 2 && isFinite(q[0]) && isFinite(q[1]); });
  });
}

function reply(text) { return ContentService.createTextOutput(text); }
