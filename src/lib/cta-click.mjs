// CTA のクリックで Mixpanel の CTA Click に送る値を決める。
//
// data-cta を付けたリンクは、その値を cta として送る。ヘッダの導線や
// 料金ページの移行ボタンのように、位置と役割の決まったものに付ける。
// data-cta が無くても、本文から app.geolonia.com（ダッシュボード）へ出る
// リンクは content-app-link として送る。Markdown の本文のリンクには
// 属性を付けられないため、遷移先で拾う。
//
// tracking-path.mjs と同じく、ブラウザに配るスクリプトと tests/ の
// node:test の両方から読むので .mjs にしてある。

const APP_ORIGIN = 'https://app.geolonia.com';

/**
 * @param {string | null | undefined} ctaAttr リンクの data-cta の値
 * @param {string} href リンクの href 属性の値
 * @param {string} base 相対 URL を解決する基準（`location.href`）
 * @returns {{ cta: string, destination: string } | null} 送らないリンクなら null
 */
const ctaClick = (ctaAttr, href, base) => {
  let url;
  try {
    url = new URL(href, base);
  } catch {
    return null;
  }
  const cta = ctaAttr || (url.origin === APP_ORIGIN ? 'content-app-link' : null);
  if (!cta) return null;
  // utm_* の有無で遷移先が分かれないよう、クエリは落とす。
  return { cta, destination: url.origin + url.pathname + url.hash };
};

export default ctaClick;
