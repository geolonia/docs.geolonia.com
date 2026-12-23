// 緯度経度とは（/explanation/latlng/）のツールで、操作の前後関係と待ち時間を扱う関数。
// DOM と地図に触れないので、tests/latlng-state.test.mjs から検査する。

/**
 * 地図の中心に置ける緯度の上限。MapLibre GL JS の MAX_VALID_LATITUDE と同じ値。
 * Web メルカトルは極に近づくほど縦に伸び、この緯度より先は地図に描けない。
 */
export const MAX_MAP_LATITUDE = 85.051129;

/** 緯度が、地図の中心に置ける範囲を超えているか。 */
export const exceedsMapLatitude = (lat) => Math.abs(lat) > MAX_MAP_LATITUDE;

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
 * promise に期限を付ける。ms ミリ秒のうちに決まらなければ、message の Error で reject する。
 * 地図の読み込み（maps-suite の whenReady()）は失敗しても reject しないので、待ち続けないために使う。
 *
 * @template T
 * @param {Promise<T>} promise
 * @param {number} ms
 * @param {string} [message]
 * @returns {Promise<T>}
 */
export const withTimeout = (promise, ms, message = 'timeout') =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(message)), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
