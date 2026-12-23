export type LocalEventType =
  | 'site_search'
  | 'search_no_results'
  | 'access_check_completed'
  | 'brand_compare_completed'
  | 'plan_tool_completed'
  | 'brand_page_view'
  | 'affiliate_outbound_click';

export interface LocalAnalyticsEvent {
  type: LocalEventType;
  timestamp: string;
  pathname: string;
  payload?: Record<string, string | number | boolean | null>;
}

const STORAGE_KEY = 'airportproxy_local_events_v1';

/**
 * 本地合规聚合事件接口：默认仅写入浏览器本地 sessionStorage，不向任何未授权第三方发送数据。
 * 严禁记录真实订阅链接、账号或个人敏感信息。
 */
export function trackLocalEvent(
  type: LocalEventType,
  payload?: Record<string, string | number | boolean | null>
): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    const list: LocalAnalyticsEvent[] = raw ? JSON.parse(raw) : [];
    list.push({
      type,
      timestamp: new Date().toISOString().slice(0, 19),
      pathname: window.location.pathname,
      payload,
    });
    if (list.length > 200) list.splice(0, list.length - 200);
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    window.dispatchEvent(new CustomEvent('airportproxy:event', { detail: { type, payload } }));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function getLocalEvents(): LocalAnalyticsEvent[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
