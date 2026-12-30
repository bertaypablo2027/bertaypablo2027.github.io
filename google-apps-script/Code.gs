// Guarda cada confirmación de la web en la pestaña "Respuestas" de esta hoja.
const SHEET_NAME = 'Respuestas';

function doPost(e) {
  if (e.parameter.action === 'song') return addSong(e.parameter);
  if (e.parameter.action === 'ranking') return reply({ ok: true, top: topScores(e.parameter.game) });
  if (e.parameter.action === 'score') return addScore(e.parameter);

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

// Ranking de los minijuegos, en la pestaña "Ranking". Borrad una fila para quitar un nombre.
function rankingSheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName('Ranking');
  if (!sheet) {
    sheet = book.insertSheet('Ranking');
    sheet.appendRow(['Fecha', 'Juego', 'Nombre', 'Puntos']);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// El mismo nombre cuenta una sola vez, sin distinguir mayúsculas ni espacios de más
function sameName(name) {
  return String(name).replace(/^'/, '').trim().replace(/\s+/g, ' ').toLowerCase();
}

function topScores(game) {
  const best = {};
  rankingSheet()
    .getDataRange()
    .getValues()
    .slice(1)
    .filter((row) => row[1] === game)
    .forEach((row) => {
      const key = sameName(row[2]);
      if (!best[key] || Number(row[3]) > best[key].score) {
        best[key] = { name: String(row[2]), score: Number(row[3]) };
      }
    });
  return Object.values(best)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

function addScore(params) {
  const name = clean(params.name, 20);
  const score = Number(params.score);
  const game = params.game;
  if (!name || game !== 'paintball' || !Number.isInteger(score) || score <= 0 || score > 5000) {
    return reply({ ok: false });
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sheet = rankingSheet();
    const rows = sheet.getDataRange().getValues();
    const found = rows.findIndex((row, i) => i > 0 && row[1] === game && sameName(row[2]) === sameName(name));
    // Cada nombre tiene una fila, que solo cambia si mejora su puntuación
    if (found === -1) sheet.appendRow([new Date(), game, name, score]);
    else if (score > Number(rows[found][3])) sheet.getRange(found + 1, 1, 1, 4).setValues([[new Date(), game, name, score]]);
    return reply({ ok: true, top: topScores(game) });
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
