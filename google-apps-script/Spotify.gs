// Buscador de canciones: las añade a vuestra playlist con vuestra cuenta de Spotify.
// Las claves van en Configuración del proyecto → Propiedades del script (nunca en la web):
//   SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, WEB_APP_URL (la URL que termina en /exec)
const PLAYLIST_ID = '2orBLF5btjrnqXPqYKwiOd';
const SONGS_SHEET = 'Canciones';
const MAX_SONGS = 500;

// PASO 1: ejecutar a mano desde el editor y abrir la dirección que sale en el registro.
function conectarSpotify() {
  const props = PropertiesService.getScriptProperties();
  const state = Utilities.getUuid();
  props.setProperty('SPOTIFY_STATE', state);
  Logger.log('https://accounts.spotify.com/authorize?' + query({
    response_type: 'code',
    client_id: props.getProperty('SPOTIFY_CLIENT_ID'),
    redirect_uri: props.getProperty('WEB_APP_URL'),
    scope: 'playlist-modify-public playlist-modify-private',
    state: state,
  }));
}

// La web busca con ?q=..., y Spotify vuelve aquí con ?code=... al conectar la cuenta.
function doGet(e) {
  if (e.parameter.code) return finishLogin(e.parameter);
  const q = String(e.parameter.q || '').trim().slice(0, 100);
  if (q.length < 2) return reply({ ok: true, tracks: [] });
  try {
    const data = spotify('/search?' + query({ type: 'track', market: 'ES', limit: 8, q: q }));
    return reply({
      ok: true,
      tracks: data.tracks.items.map((t) => ({
        uri: t.uri,
        name: t.name,
        artist: t.artists.map((a) => a.name).join(', '),
        image: t.album.images.length ? t.album.images[t.album.images.length - 1].url : '',
      })),
    });
  } catch (err) {
    console.error(err);
    return reply({ ok: false });
  }
}

function addSong(params) {
  const uri = String(params.uri || '');
  if (!/^spotify:track:[A-Za-z0-9]{22}$/.test(uri)) return reply({ ok: false });

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const book = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = book.getSheetByName(SONGS_SHEET);
    if (!sheet) {
      sheet = book.insertSheet(SONGS_SHEET);
      sheet.appendRow(['Fecha', 'Canción', 'Artista', 'URI']);
    }
    const added = sheet.getDataRange().getValues().map((row) => row[3]);
    if (added.indexOf(uri) !== -1) return reply({ ok: true, repeated: true });
    if (added.length > MAX_SONGS) return reply({ ok: false });

    spotify('/playlists/' + PLAYLIST_ID + '/items', { uris: [uri] });
    sheet.appendRow([new Date(), clean(params.name), clean(params.artist), uri]);
    return reply({ ok: true });
  } catch (err) {
    console.error(err);
    return reply({ ok: false });
  } finally {
    lock.releaseLock();
  }
}

function finishLogin(params) {
  const props = PropertiesService.getScriptProperties();
  const state = props.getProperty('SPOTIFY_STATE');
  // Solo se acepta la conexión que habéis iniciado vosotros con conectarSpotify().
  if (!state || params.state !== state) return ContentService.createTextOutput('Enlace no válido.');
  props.deleteProperty('SPOTIFY_STATE');
  const token = requestToken({
    grant_type: 'authorization_code',
    code: params.code,
    redirect_uri: props.getProperty('WEB_APP_URL'),
  });
  props.setProperty('SPOTIFY_REFRESH_TOKEN', token.refresh_token);
  CacheService.getScriptCache().put('spotify_access', token.access_token, 3000);
  return ContentService.createTextOutput('¡Spotify conectado! Ya podéis cerrar esta pestaña.');
}

function accessToken() {
  const cache = CacheService.getScriptCache();
  const cached = cache.get('spotify_access');
  if (cached) return cached;
  const props = PropertiesService.getScriptProperties();
  const token = requestToken({
    grant_type: 'refresh_token',
    refresh_token: props.getProperty('SPOTIFY_REFRESH_TOKEN'),
  });
  if (token.refresh_token) props.setProperty('SPOTIFY_REFRESH_TOKEN', token.refresh_token);
  cache.put('spotify_access', token.access_token, 3000);
  return token.access_token;
}

function requestToken(payload) {
  const props = PropertiesService.getScriptProperties();
  const key = props.getProperty('SPOTIFY_CLIENT_ID') + ':' + props.getProperty('SPOTIFY_CLIENT_SECRET');
  const res = UrlFetchApp.fetch('https://accounts.spotify.com/api/token', {
    method: 'post',
    headers: { Authorization: 'Basic ' + Utilities.base64Encode(key) },
    payload: payload,
  });
  return JSON.parse(res.getContentText());
}

// GET si no hay cuerpo, POST si lo hay. Si Spotify responde con error, lanza una excepción.
function spotify(path, body) {
  const options = { headers: { Authorization: 'Bearer ' + accessToken() } };
  if (body) {
    options.method = 'post';
    options.contentType = 'application/json';
    options.payload = JSON.stringify(body);
  }
  return JSON.parse(UrlFetchApp.fetch('https://api.spotify.com/v1' + path, options).getContentText());
}

function query(params) {
  return Object.keys(params).map((k) => k + '=' + encodeURIComponent(params[k])).join('&');
}
