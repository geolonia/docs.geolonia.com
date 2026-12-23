// 緯度経度とは（/explanation/latlng/）のツールで使う、整形と変換の関数。
// DOM と地図に触れない純粋な関数だけを置き、tests/latlng-format.test.mjs から検査する。
// ブラウザに配るスクリプト（tool.mjs）と node:test の両方から読むので .mjs にしてある。

/** 表示とコピーに使う小数点以下の桁数。約 0.1 m の細かさ。 */
export const DIGITS = 6;

/**
 * 緯度を -90〜90 に収め、経度を -180〜180 に巻き戻す。
 * 地図を東西に何周も動かすと、経度は 180 を超えた値で返ってくるため。
 *
 * @param {{ lat: number, lng: number }} p
 * @returns {{ lat: number, lng: number }}
 */
export const normalizeLatLng = ({ lat, lng }) => {
  const clampedLat = Math.max(-90, Math.min(90, lat));
  let wrapped = ((((lng + 180) % 360) + 360) % 360) - 180;
  // 180 ちょうどは -180 に巻かずにそのまま残す（東経 180 度として読めるように）。
  if (wrapped === -180 && lng > 0) wrapped = 180;
  return { lat: clampedLat, lng: wrapped };
};

/**
 * 小数点以下 digits 桁に丸めた文字列。末尾の 0 は落とし、-0 は 0 にする。
 *
 * @param {number} value
 * @param {number} [digits]
 * @returns {string}
 */
export const roundCoord = (value, digits = DIGITS) => {
  const n = Number(value.toFixed(digits));
  return String(n === 0 ? 0 : n);
};

const parts = (p) => {
  const { lat, lng } = normalizeLatLng(p);
  return { lat: roundCoord(lat), lng: roundCoord(lng) };
};

/** `35.681236, 139.767125`（緯度, 経度） */
export const formatLatLng = (p) => {
  const { lat, lng } = parts(p);
  return `${lat}, ${lng}`;
};

/** `[139.767125, 35.681236]`（GeoJSON と MapLibre GL JS の [経度, 緯度]） */
export const formatLngLatArray = (p) => {
  const { lat, lng } = parts(p);
  return `[${lng}, ${lat}]`;
};

/** `data-lat="35.681236" data-lng="139.767125"`（embed の属性） */
export const formatEmbedAttrs = (p) => {
  const { lat, lng } = parts(p);
  return `data-lat="${lat}" data-lng="${lng}"`;
};

/** `{ lat: 35.681236, lng: 139.767125 }`（maps-suite のオブジェクト） */
export const formatSuiteLiteral = (p) => {
  const { lat, lng } = parts(p);
  return `{ lat: ${lat}, lng: ${lng} }`;
};

/**
 * 十進の度を、度、分、秒に分ける。秒は secDigits 桁に丸め、丸めで 60 秒になったら繰り上げる。
 *
 * @param {number} value 十進の度（符号付き）
 * @param {number} [secDigits]
 * @returns {{ negative: boolean, deg: number, min: number, sec: number }}
 */
export const decimalToDms = (value, secDigits = 2) => {
  const negative = value < 0;
  const abs = Math.abs(value);
  let deg = Math.floor(abs);
  let min = Math.floor((abs - deg) * 60);
  let sec = Number(((abs - deg - min / 60) * 3600).toFixed(secDigits));
  if (sec >= 60) {
    sec = 0;
    min += 1;
  }
  if (min >= 60) {
    min = 0;
    deg += 1;
  }
  return { negative, deg, min, sec };
};

/**
 * 度、分、秒から十進の度を求める。符号を外した度に 分 / 60 と 秒 / 3600 を足し、最後に符号を付ける。
 * 負の度にそのまま分と秒を足すと、-33°30′ が -32.5 になってしまうため。
 *
 * @param {number} deg 度。負の値（-33 や -0）なら南緯または西経として扱う
 * @param {number} [min]
 * @param {number} [sec]
 * @param {boolean} [negative] 南緯または西経なら true
 * @returns {number}
 */
export const dmsToDecimal = (deg, min = 0, sec = 0, negative = false) => {
  const v = Math.abs(deg) + min / 60 + sec / 3600;
  return negative || deg < 0 || Object.is(deg, -0) ? -v : v;
};

const dmsText = (value, [pos, neg]) => {
  const { negative, deg, min, sec } = decimalToDms(value);
  return `${negative ? neg : pos} ${deg}°${min}′${sec}″`;
};

/** `北緯 35°40′52.45″ 東経 139°46′1.65″`（度分秒） */
export const formatDms = (p) => {
  const { lat, lng } = normalizeLatLng(p);
  return `${dmsText(lat, ['北緯', '南緯'])} ${dmsText(lng, ['東経', '西経'])}`;
};

/**
 * 「緯度, 経度」の文字列を読む。区切りは半角と全角のカンマ、空白。
 * 範囲の外（緯度が ±90 超、経度が ±180 超）や、数が 2 つでないときは null。
 *
 * @param {string} text
 * @returns {{ lat: number, lng: number } | null}
 */
export const parseLatLng = (text) => {
  const tokens = String(text)
    .replace(/[０-９．－]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .trim()
    .split(/[\s,，、]+/)
    .filter(Boolean);
  if (tokens.length !== 2) return null;
  if (!tokens.every((t) => /^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(t))) return null;
  const [lat, lng] = tokens.map(Number);
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return { lat, lng };
};

// GRS80 楕円体（世界測地系の日本の基準）。WGS 84 とは扁平率がわずかに違うだけで、
// ここで求める 1 度あたりの距離には影響しない。
const A = 6378137;
const F = 1 / 298.257222101;
const E2 = F * (2 - F);

/**
 * その緯度で、緯度と経度がそれぞれ 1 度変わったときの距離（メートル）。
 *
 * @param {number} latDeg 緯度（度）
 * @returns {{ lat: number, lng: number }}
 */
export const metersPerDegree = (latDeg) => {
  const phi = (latDeg * Math.PI) / 180;
  const s = Math.sin(phi);
  const w = Math.sqrt(1 - E2 * s * s);
  const meridian = (A * (1 - E2)) / (w * w * w); // 子午線曲率半径
  const prime = A / w; // 卯酉線曲率半径
  const rad = Math.PI / 180;
  return { lat: meridian * rad, lng: prime * Math.cos(phi) * rad };
};
