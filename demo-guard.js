/* RegisterHub Demo 合规守卫（v1.5.7）
 * 新版 Studio 前端构建已彻底移除卡号/CVV 界面，因此不对 DOM 做任何节点删除，
 * 避免与 React 协调器冲突触发 NotFoundError: removeChild。
 * 本守卫仅保留两项无副作用兼容保护：
 *   1) 将历史深链 #/tools?tab=card 重定向至 #/tools?tab=profile；
 *   2) 兜底拦截 /api/tools/card 请求，返回 HTTP 410。
 */
(function () {
  function fixDeepLink() {
    try {
      var h = location.hash || '';
      if (/[?&]tab=card(?:&|$)/i.test(h)) {
        location.replace(h.replace(/([?&])tab=card(?=&|$)/gi, '$1tab=profile'));
        return true;
      }
      var s = location.search || '';
      if (/[?&]tab=card(?:&|$)/i.test(s) && /\/tools\b/i.test(location.pathname || '')) {
        var nextSearch = s.replace(/([?&])tab=card(?=&|$)/gi, '$1tab=profile');
        history.replaceState(null, '', location.pathname + nextSearch + h);
        return true;
      }
    } catch (e) {}
    return false;
  }

  var _fetch = window.fetch;
  if (typeof _fetch === 'function') {
    window.fetch = function (input, init) {
      try {
        var url = typeof input === 'string' ? input : (input && input.url) || '';
        if (url.indexOf('/api/tools/card') !== -1) {
          return Promise.resolve(new Response(
            JSON.stringify({ ok: false, removed: true, error: '该工具已移除：出于合规原因，不再提供卡号/CVV 生成' }),
            { status: 410, headers: { 'Content-Type': 'application/json; charset=utf-8' } }
          ));
        }
      } catch (e) {}
      return _fetch.apply(this, arguments);
    };
  }

  function boot() {
    fixDeepLink();
    window.addEventListener('hashchange', fixDeepLink);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
