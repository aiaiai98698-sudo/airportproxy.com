import siteConfig from '../../data/site-config.json';

export const SITE_ORIGIN = 'https://airportproxy.com';
export const SITE_NAME_ZH = '机场代理';
export const SITE_NAME_EN = 'AirportProxy';
export const WEBMASTER_TG = '@XXFF555333';
export const WEBMASTER_TG_URL = 'https://t.me/XXFF555333';

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function isSiteIndexable(): boolean {
  const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
  if (env?.INDEXABLE === 'false') return false;
  return Boolean(siteConfig.publicIndexingAuthorized);
}

export interface SearchVerificationTokens {
  google?: string;
  bing?: string;
  baidu?: string;
  shenma?: string;
}

function cleanVerificationToken(raw?: string): string | undefined {
  const val = (raw || '').trim();
  if (!val) return undefined;
  // Never allow placeholder tokens into built HTML
  if (/^(your|example|placeholder|test|todo|xxx|changeme)/i.test(val)) return undefined;
  return val;
}

export function getSearchVerificationTokens(): SearchVerificationTokens {
  const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env || {};
  return {
    google: cleanVerificationToken(env.GOOGLE_SITE_VERIFICATION || env.SITE_VERIFY_GOOGLE),
    bing: cleanVerificationToken(env.BING_SITE_VERIFICATION || env.SITE_VERIFY_BING),
    baidu: cleanVerificationToken(env.BAIDU_SITE_VERIFICATION || env.SITE_VERIFY_BAIDU),
    shenma: cleanVerificationToken(env.SHENMA_SITE_VERIFICATION || env.SITE_VERIFY_SHENMA),
  };
}

export function buildCanonical(pathname: string): string {
  if (!pathname || pathname === '/') return `${SITE_ORIGIN}/`;
  if (pathname.endsWith('.html')) return `${SITE_ORIGIN}${pathname.startsWith('/') ? pathname : `/${pathname}`}`;
  const clean = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${SITE_ORIGIN}${clean.endsWith('/') ? clean : `${clean}/`}`;
}

export function resolveRobotsMeta(pathname: string, forceNoindex = false): string {
  if (forceNoindex) return 'noindex, nofollow';
  if (pathname === '/404.html' || pathname === '/404/' || pathname.startsWith('/search')) {
    return 'noindex, nofollow';
  }
  return isSiteIndexable() ? 'index, follow' : 'noindex, nofollow';
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: buildCanonical(item.path),
    })),
  };
}

export function buildWebsiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME_ZH,
    alternateName: SITE_NAME_EN,
    url: `${SITE_ORIGIN}/`,
    inLanguage: 'zh-CN',
    description: '从设备、客户端、订阅格式到套餐与线路，提供机场代理知识、兼容性检查、品牌评测、套餐价格比较及真实历史性能研究。',
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_ORIGIN}/search/?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildOrganizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: `${SITE_NAME_ZH} (${SITE_NAME_EN})`,
    url: `${SITE_ORIGIN}/`,
    logo: `${SITE_ORIGIN}/assets/logo-mark.svg`,
    sameAs: [WEBMASTER_TG_URL],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'editorial corrections',
      url: WEBMASTER_TG_URL,
    },
  };
}

export function buildArticleJsonLd(opts: {
  title: string;
  description: string;
  pathname: string;
  dateModified: string;
  datePublished?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: opts.title,
    description: opts.description,
    url: buildCanonical(opts.pathname),
    inLanguage: 'zh-CN',
    datePublished: opts.datePublished || opts.dateModified,
    dateModified: opts.dateModified,
    author: {
      '@type': 'Organization',
      name: `${SITE_NAME_ZH}编辑与研究组`,
      url: `${SITE_ORIGIN}/about/editorial/`,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME_ZH,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_ORIGIN}/assets/logo-mark.svg`,
      },
    },
  };
}

export function buildDatasetJsonLd(opts: {
  name: string;
  description: string;
  pathname: string;
  dateModified: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: opts.name,
    description: opts.description,
    url: buildCanonical(opts.pathname),
    inLanguage: 'zh-CN',
    dateModified: opts.dateModified,
    temporalCoverage: '2026-10-19',
    creator: {
      '@type': 'Organization',
      name: `${SITE_NAME_ZH}数据研究组`,
    },
  };
}

export function buildSoftwareAppJsonLd(opts: {
  name: string;
  description: string;
  pathname: string;
  operatingSystems: string[];
  applicationCategory?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: opts.name,
    description: opts.description,
    url: buildCanonical(opts.pathname),
    operatingSystem: opts.operatingSystems.join(', '),
    applicationCategory: opts.applicationCategory || 'NetworkingApplication',
  };
}

export function buildItemListJsonLd(opts: {
  name: string;
  pathname: string;
  items: { name: string; path: string }[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: opts.name,
    url: buildCanonical(opts.pathname),
    numberOfItems: opts.items.length,
    itemListElement: opts.items.map((it, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: it.name,
      url: buildCanonical(it.path),
    })),
  };
}

export function buildFaqJsonLd(faqs: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.answer,
      },
    })),
  };
}
