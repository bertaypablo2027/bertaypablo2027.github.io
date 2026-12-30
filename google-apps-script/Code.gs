// Guarda cada confirmación de la web en la pestaña "Respuestas" de esta hoja.
const SHEET_NAME = 'Respuestas';

function doPost(e) {
  if (e.parameter.action === 'song') return addSong(e.parameter);

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const name = clean(e.parameter.name);
    const attendance = e.parameter.attendance;
    if (!name || (attendance !== 'yes' && attendance !== 'no')) {
      return reply({ ok: false });
    }

    const goes = attendance === 'yes';
    const bus = goes && e.parameter.bus === 'yes';
    const busFrom = bus ? stop(e.parameter.busFrom) : '';
    const busReturn = bus ? stop(e.parameter.busReturn) : '';
    const seats = bus ? Number(e.parameter.seats) : '';
    const plusOne = goes && e.parameter.plusOne === 'yes';
    const companion = plusOne ? clean(e.parameter.companion) : '';
    if (goes && ((!plusOne && e.parameter.plusOne !== 'no') || (plusOne && !companion))) {
      return reply({ ok: false });
    }
    if (goes && !bus && e.parameter.bus !== 'no') {
      return reply({ ok: false });
    }
    if (bus && (!busFrom || !busReturn || !Number.isInteger(seats) || seats < 1 || seats > 20)) {
      return reply({ ok: false });
    }

    const book = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = book.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = book.insertSheet(SHEET_NAME);
      sheet.appendRow(['Fecha', 'Nombre', 'Asiste', 'Alergias', 'Autobús', 'Salida', 'Vuelta preferida', 'Plazas', 'Acompañante', 'Nombre acompañante', 'Comentarios']);
      sheet.setFrozenRows(1);
    }
    sheet.appendRow([
      new Date(),
      name,
      goes ? 'Sí' : 'No',
      goes ? clean(e.parameter.allergies) : '',
      goes ? (bus ? 'Sí' : 'No') : '',
      busFrom,
      busReturn,
      seats,
      goes ? (plusOne ? 'Sí' : 'No') : '',
      companion,
      clean(e.parameter.comments, 1000),
    ]);
    return reply({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

// Solo admite las dos paradas previstas.
function stop(value) {
  return value === 'Plaza de Castilla' || value === 'Moncloa' ? value : '';
}

// Recorta el texto y evita que se interprete como una fórmula.
function clean(value, max = 300) {
  const text = String(value || '').trim().slice(0, max);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function reply(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
