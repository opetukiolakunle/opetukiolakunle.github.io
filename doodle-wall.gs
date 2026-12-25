// Paste into a new project at script.google.com, then Deploy > New deployment > Web app.
// Execute as: Me. Who has access: Anyone.
// Drawings are kept in a Google Sheet called "Doodle wall". Each email you get has your private link for clearing the board.

function sheet() {
  var store = PropertiesService.getScriptProperties();
  var id = store.getProperty("sheet");
  if (!id) {
    id = SpreadsheetApp.create("Doodle wall").getId();
    store.setProperty("sheet", id);
  }
  return SpreadsheetApp.openById(id);
}

// A private word that only you have, so nobody else can clear the board.
function secret() {
  var store = PropertiesService.getScriptProperties();
  var key = store.getProperty("key");
  if (!key) {
    key = Utilities.getUuid();
    store.setProperty("key", key);
  }
  return key;
}

function clearWall(key) {
  if (key !== secret()) throw new Error("Not allowed");
  sheet().getSheets()[0].clearContents();
}

// Sends the drawings to the website, or shows your "Clear the board" button.
function doGet(e) {
  var key = secret();
  if (e && e.parameter && e.parameter.clear === key) {
    return HtmlService.createHtmlOutput(
      '<button style="font-size:24px;padding:20px" onclick="this.disabled=true;google.script.run.withSuccessHandler(function(){document.body.textContent=\'Board cleared.\'}).clearWall(\'' + key + '\')">Clear the board</button>'
    ).addMetaTag("viewport", "width=device-width, initial-scale=1");
  }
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

// Saves a new drawing and emails you a copy.
function doPost(e) {
  var data = JSON.parse(e.postData.contents);
  if (!valid(data.strokes)) return reply("no");
  var strokes = JSON.stringify(data.strokes);
  if (strokes.length > 45000) return reply("no");
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  var book = sheet();
  book.getSheets()[0].appendRow([new Date(), strokes]);
  lock.releaseLock();

  var mail = {
    to: Session.getEffectiveUser().getEmail(),
    subject: "A new doodle on your website",
    body: "It is already on your website.\n\nTo clear the whole board (keep this link to yourself):\n" + ScriptApp.getService().getUrl() + "?clear=" + secret()
  };
  var image = String(data.image || "");
  if (image.indexOf("data:image/png;base64,") === 0 && image.length < 2000000) {
    mail.attachments = [Utilities.newBlob(Utilities.base64Decode(image.split(",")[1]), "image/png", "doodle.png")];
  }
  try { MailApp.sendEmail(mail); } catch (err) {} // the drawing is saved even if the daily email limit is reached
  return reply("ok");
}

function valid(list) {
  return Array.isArray(list) && list.length > 0 && list.every(function (s) {
    return s && /^#[0-9a-fA-F]{6}$/.test(s.c) && (s.w === 3 || s.w === 9) && Array.isArray(s.p) && s.p.length > 0 &&
      s.p.every(function (q) { return Array.isArray(q) && q.length === 2 && isFinite(q[0]) && isFinite(q[1]); });
  });
}

function reply(text) { return ContentService.createTextOutput(text); }
