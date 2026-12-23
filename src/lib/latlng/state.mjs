// 緯度経度とは（/explanation/latlng/）のツールで、操作の前後関係と待ち時間を扱う関数。
// DOM と地図に触れないので、tests/latlng-state.test.mjs から検査する。

/**
 * 操作の世代。読者が地点を選ぶ操作（住所、緯度経度の入力、現在地、クリック、ドラッグ）を
 * 始めるたびに next() で世代を進め、待ち（住所の検索、位置情報、地図の読み込み）から戻ったときに
 * isCurrent() で照合する。古い世代の結果は捨てるので、遅れて届いた結果が後の操作を上書きしない。
 */
export const createGeneration = () => {
  let current = 0;
  return {
    next: () => ++current,
    isCurrent: (token) => token === current,
  };
};

/**
 * 地図の中心が動いたか。中心を軸にした拡大縮小と回転でも move は起きるが、そのとき中心は
 * 変わらない（計算の誤差は残ることがある）ので、tolerance（度）より小さい差は動いていないとみなす。
 *
 * @param {{ lat: number, lng: number }} prev
 * @param {{ lat: number, lng: number }} next
 * @param {number} [tolerance]
 */
export const centerMoved = (prev, next, tolerance = 1e-9) =>
  Math.abs(prev.lat - next.lat) > tolerance || Math.abs(prev.lng - next.lng) > tolerance;

/**
 * クリックがマーカーの上で起きたか。マーカーの要素（MapLibre GL JS の .maplibregl-marker）の
 * 中のクリックは地図の click にも届くので、地点を動かさないために見分ける。
 *
 * @param {{ closest?: (selector: string) => unknown } | null | undefined} target イベントの target
 */
export const isFromMarker = (target) => Boolean(target?.closest?.('.maplibregl-marker'));

/**
 * 移動したあとの地図の中心の緯度が、入力した緯度と違うか。
 * 地図は、Web メルカトルで描けない緯度や、縮小した状態で地図の外が見えてしまう緯度を
 * 中心に置かず、置ける範囲の端で止める。そのときは中心の緯度が入力と違う値になる。
 *
 * @param {number} inputLat 入力した緯度
 * @param {number} centerLat 移動したあとの地図の中心の緯度
 * @param {number} [tolerance] 同じとみなす差（度）。表示の桁（小数点以下 6 桁）より小さくする
 */
export const centerWasClamped = (inputLat, centerLat, tolerance = 1e-7) =>
  Math.abs(inputLat - centerLat) > tolerance;

/**
 * 読み込みを、期限付きで見守る。期限は案内を出すためだけに使い、読み込みそのものは取り消さない。
 * maps-suite の whenReady() は失敗しても reject しないので、期限を過ぎたら「読み込めない」と伝え、
 * そのあとで読み込めたら通常の動作に戻す。
 *
 * 状態は pending（待っている）、timeout（期限を過ぎてまだ待っている）、loaded、failed のどれか。
 *
 * @template T
 * @param {Promise<T>} promise 読み込み。期限を過ぎても、そのまま保持する
 * @param {number} ms 期限（ミリ秒）
 * @returns {{
 *   state: () => 'pending' | 'timeout' | 'loaded' | 'failed',
 *   loaded: Promise<T>,
 *   timedOut: Promise<void>,
 *   wait: () => Promise<T | null>,
 * }}
 *   loaded は元の読み込みの結果。timedOut は、決まらないまま期限を過ぎたときにだけ resolve する。
 *   wait() は、読み込めていれば値を、失敗したときと期限を過ぎて待っているときは null を返す。
 *   期限の前なら、読み込みか期限のどちらか早いほうまで待つ。
 */
export const loadWithDeadline = (promise, ms) => {
  let state = 'pending';
  let markTimedOut;
  const timedOut = new Promise((resolve) => {
    markTimedOut = resolve;
  });
  const timer = setTimeout(() => {
    if (state !== 'pending') return;
    state = 'timeout';
    markTimedOut();
  }, ms);
  const loaded = promise.then(
    (value) => {
      state = 'loaded';
      clearTimeout(timer);
      return value;
    },
    (error) => {
      state = 'failed';
      clearTimeout(timer);
      throw error;
    },
  );
  // loaded を誰も待っていないときに reject されても、未処理の reject にしない
  loaded.catch(() => {});

  const wait = async () => {
    if (state === 'loaded') return loaded;
    if (state === 'failed' || state === 'timeout') return null;
    return Promise.race([
      loaded.catch(() => null),
      timedOut.then(() => null),
    ]);
  };

  return { state: () => state, loaded, timedOut, wait };
};
