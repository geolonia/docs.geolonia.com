// .astro で書いたページの frontmatter 相当（title、description など）。
// ページ本体（DocLayout に渡す値）と OGP 画像の生成（src/pages/og/[...route].ts）の両方から使う。
// .md / .mdx は import.meta.glob で frontmatter を読めるが、.astro はコンポーネントの中の
// 値を外から読めないため、ここに置いて両方から参照する。ここに無い .astro ページは
// og:image が生成されない画像を指すことになる（tests/astro-page-meta.test.mjs が検出する）。
import { PROVIDERS } from './cost-reduction/calc.mjs';

export const markerSymbolMeta = {
  title: 'marker-symbol で使えるアイコン',
  description: 'GeoJSON の marker-symbol に指定できるアイコンの一覧です。',
  page: 'explanation',
  badge: 'explanation',
};

export const estimateBudgetMeta = {
  title: '料金の目安',
  htmlTitle: '料金の目安 — Geolonia Docs',
  description: '月の地図表示回数と月額の関係をグラフで示し、サイトのページビューから月額の目安を出します。Free プランでは請求されないことなど、請求について知っておくことも説明します。',
  page: 'pricing',
  kicker: '料金',
};

export const costReductionMeta = {
  title: 'コスト削減診断',
  htmlTitle: 'Google Maps・Mapbox の料金が高いと感じたら：地図 API のコスト削減診断 — Geolonia Docs',
  description: '先月の Google Maps や Mapbox のおおよその請求額を選ぶと、Geolonia Maps に切り替えた場合の月額と削減額を試算します。',
  page: 'pricing',
  kicker: '料金',
};

/** 他社の料金のページ（/pricing/{slug}/）の frontmatter。p は PROVIDERS の値。 */
export const providerPageMeta = (p) => ({
  title: `${p.label} の料金`,
  htmlTitle: `${p.label} の料金：地図の表示の単価と円での月額 — Geolonia Docs`,
  description: `${p.label} の地図の表示（${p.sku}）の料金です。無料枠、1,000 回あたりの単価、月の表示回数ごとの料金を米ドルと円で示し、Geolonia Maps と比べます。`,
  page: 'pricing',
  kicker: '料金',
});

/**
 * OGP 画像の生成に渡す .astro ページの一覧。キーは import.meta.glob と同じ形の
 * ファイルパスにして、astro-og-canvas の既定のスラッグ規則（src/lib/og.ts の
 * ogImagePath と対になる）がそのまま使えるようにする。動的ルート [provider].astro は
 * 実際の URL ごとに 1 件ずつ展開する。
 */
export const astroOgPages = () => ({
  '/src/pages/explanation/marker-symbol.astro': { frontmatter: markerSymbolMeta },
  '/src/pages/pricing/estimate-budget.astro': { frontmatter: estimateBudgetMeta },
  '/src/pages/pricing/cost-reduction.astro': { frontmatter: costReductionMeta },
  ...Object.fromEntries(
    Object.values(PROVIDERS).map((p) => [
      `/src/pages/pricing/${p.slug}.astro`,
      { frontmatter: providerPageMeta(p) },
    ]),
  ),
});
