/**
 * GAS backend (Short date fix v5)
 * - Formats Date objects to "yyyy-MM-dd"
 * - Trims ISO strings like "2025-09-04T00:00:00.000Z" to "2025-09-04"
 * - Keeps previous 7-11 protections
 */
function getOrCreateShoppingSheet() {
  const ss = SpreadsheetApp.getActive();
  let sheet = ss.getSheetByName('Shopping');
  if (!sheet) {
    sheet = ss.insertSheet('Shopping');
    sheet.appendRow(['Date', 'Item', 'Status', 'Est. Amount', 'Category', 'Link', 'Note', 'Target Date']);
    sheet.setColumnWidth(2, 200); // Item
    sheet.setColumnWidth(6, 200); // Link
    sheet.setColumnWidth(7, 200); // Note
  }
  return sheet;
}

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    if (data.token !== 'ccl0106') {
      return ContentService.createTextOutput(JSON.stringify({ ok: false, error: 'Invalid token' }));
    }
    const sheet = SpreadsheetApp.getActive().getSheetByName(data.sheet || 'Expense');
    if (!sheet) {
      return ContentService.createTextOutput(JSON.stringify({ ok: false, error: 'Sheet not found' }));
    }
    if (data.action === 'append' && Array.isArray(data.values)) {
      const vals = data.values.slice();
      const sanitize = v => {
        if (v === null || v === undefined) return '';
        let s = String(v);
        if (/^\d{1,2}-\d{1,2}$/.test(s)) s = "'" + s; // prevent 7-11 -> date
        return s;
      };
      if (vals.length >= 5) vals[4] = sanitize(vals[4]); // Store
      if (vals.length >= 6) vals[5] = sanitize(vals[5]); // Payment
      sheet.appendRow(vals);
      return ContentService.createTextOutput(JSON.stringify({ ok: true }));
    }

    // Shopping: Append
    if(data.action === 'appendShopping'){
      const sheet = getOrCreateShoppingSheet(); // Auto-create
      if(Array.isArray(data.values)){
         sheet.appendRow(data.values);
         return ContentService.createTextOutput(JSON.stringify({ ok:true }));
      }
    }

    // Shopping: Update Status
    if(data.action === 'updateShoppingStatus'){
       const sheet = getOrCreateShoppingSheet(); // Auto-create
       const rowIndex = parseInt(data.rowIndex);
       const newStatus = data.status;
       if(isNaN(rowIndex) || rowIndex < 2) return ContentService.createTextOutput(JSON.stringify({ ok:false, error:'Invalid rowIndex' }));
       // Status is column C (3)
       sheet.getRange(rowIndex, 3).setValue(newStatus);
       return ContentService.createTextOutput(JSON.stringify({ ok:true }));
    }

    // Shopping: Edit (Update Item details)
    if(data.action === 'editShopping'){
       const sheet = getOrCreateShoppingSheet();
       const rowIndex = parseInt(data.rowIndex);
       if(isNaN(rowIndex) || rowIndex < 2) return ContentService.createTextOutput(JSON.stringify({ ok:false, error:'Invalid rowIndex' }));
       // values: [item, est, cat, link, note, targetDate]
       // Mapping: 
       // Item -> Col 2
       // Est -> Col 4
       // Cat -> Col 5
       // Link -> Col 6
       // Note -> Col 7
       // TargetDate -> Col 8
       const v = data.values || {};
       sheet.getRange(rowIndex, 2).setValue(v.item);
       sheet.getRange(rowIndex, 4).setValue(v.est);
       sheet.getRange(rowIndex, 5).setValue(v.cat);
       sheet.getRange(rowIndex, 6).setValue(v.link);
       sheet.getRange(rowIndex, 7).setValue(v.note);
       sheet.getRange(rowIndex, 8).setValue(v.targetDate);
       return ContentService.createTextOutput(JSON.stringify({ ok:true }));
    }
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: 'Invalid action or data' }));
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: err.message }));
  }
}

function doGet(e) {
  try {
    if (e.parameter.token !== 'ccl0106') {
      return ContentService.createTextOutput(JSON.stringify({ ok: false, error: 'Invalid token' }));
    }
    const action = e.parameter.action;

    if (action === 'readSetup') {
      const sheet = SpreadsheetApp.getActive().getSheetByName(e.parameter.sheet || 'setup');
      if (!sheet) return ContentService.createTextOutput(JSON.stringify({ ok: false, error: 'Setup sheet not found' }));
      const data = sheet.getDataRange().getValues();
      const headers = data[0];
      const rows = data.slice(1);
      
      const colStores = headers.indexOf('stores');
      const colPayments = headers.indexOf('payments');
      const colMain = headers.indexOf('main_category');
      const colSub = headers.indexOf('sub_category');

      const getCol = (r, idx) => idx > -1 && r[idx] !== '' ? String(r[idx]) : null;

      const storesList = [...new Set(rows.map(r => getCol(r, colStores)).filter(Boolean))];
      const paymentsList = [...new Set(rows.map(r => getCol(r, colPayments)).filter(Boolean))];
      
      // Parse Categories
      const categories = {};
      if (colMain > -1 && colSub > -1) {
        rows.forEach(r => {
          const main = getCol(r, colMain);
          const sub = getCol(r, colSub);
          if (main) {
            if (!categories[main]) categories[main] = [];
            if (sub && !categories[main].includes(sub)) categories[main].push(sub);
          }
        });
      }

      return ContentService.createTextOutput(JSON.stringify({ 
        ok: true, 
        stores: storesList, 
        payments: paymentsList,
        categories: Object.keys(categories).length > 0 ? categories : null
      })).setMimeType(ContentService.MimeType.JSON);
    }

    if (action === 'readExpense') {
      const sheetName = e.parameter.sheet || 'Expense';
      const rangeA1   = e.parameter.range || 'A2:G2000';
      const ss = SpreadsheetApp.getActive();
      const sheet = ss.getSheetByName(sheetName);
      if (!sheet) return ContentService.createTextOutput(JSON.stringify({ ok: false, error: 'Expense sheet not found' }));
      const range = sheet.getRange(rangeA1);
      const tz = Session.getScriptTimeZone();

      const shortDate = v => {
        if (v instanceof Date) return Utilities.formatDate(v, tz, "yyyy-MM-dd");
        const s = String(v || "");
        // Trim ISO-like strings to yyyy-MM-dd
        const m = s.match(/^(\d{4}-\d{2}-\d{2})/);
        return m ? m[1] : s;
      };

      const values = range.getValues()
        .filter(r => r.some(x => x !== '' && x !== null))
        .map(r => r.map((c, idx) => idx === 0 ? shortDate(c) : c));

      return ContentService.createTextOutput(JSON.stringify({ ok: true, values })).setMimeType(ContentService.MimeType.JSON);
    }

    if (action === 'readShopping') {
      const sheet = getOrCreateShoppingSheet(); // Auto-create
      
      const lastRow = sheet.getLastRow();
      if(lastRow < 2) return ContentService.createTextOutput(JSON.stringify({ ok: true, values:[] })).setMimeType(ContentService.MimeType.JSON);

      const range = sheet.getRange(2, 1, lastRow-1, 8); // A2:H..
      const tz = Session.getScriptTimeZone();
      
      // Return: [rowIndex, Date, Item, Status, Est, Cat, Link, Note, TargetDate]
      // 1-based rowIndex = index + 2
      const raw = range.getValues();
      const values = raw.map((r, i) => {
         // Format Date (Created)
         let dStr = r[0];
         if (dStr instanceof Date) dStr = Utilities.formatDate(dStr, tz, "yyyy-MM-dd");
         // Format Target Date
         let tStr = r[7];
         if (tStr instanceof Date) tStr = Utilities.formatDate(tStr, tz, "yyyy-MM-dd");
         
         return {
           rowIndex: i + 2,
           date: dStr,
           item: String(r[1]||''),
           status: String(r[2]||'Pending'),
           est: String(r[3]||''),
           cat: String(r[4]||''),
           link: String(r[5]||''),
           note: String(r[6]||''),
           targetDate: tStr ? String(tStr) : ''
         };
      }).filter(x => x.item !== ''); // Filter empty items

      return ContentService.createTextOutput(JSON.stringify({ ok: true, values })).setMimeType(ContentService.MimeType.JSON);
    }

    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: 'Invalid action' }));
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: err.message }));
  }
}
