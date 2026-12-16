/* RegisterHub Demo 合规守卫（2026-12-16）
 * 演示站是纯静态前端，没有后端可拦截，因此在这里做三件事：
 *   1) 隐藏工具页里的「Luhn 虚拟卡」入口；
 *   2) 把 #/tools?tab=card 深链重定向到 profile；
 *   3) 兜底拦截 /api/tools/card 请求，返回 410。
 */
(function () {
  var CARD_RE = /luhn|虚拟卡|virtual\s*cards?/i;

  function hideCardTab() {
    try {
      var nodes = document.querySelectorAll('button,[role="tab"],a,[data-tab]');
      for (var i = 0; i < nodes.length; i++) {
        var el = nodes[i];
        var txt = (el.textContent || '') + ' ' + (el.getAttribute('data-tab') || '') + ' ' + (el.getAttribute('href') || '');
        if (CARD_RE.test(txt)) {
          el.style.display = 'none';
          el.setAttribute('aria-hidden', 'true');
          try { el.remove(); } catch (e) {}
        }
      }
    } catch (e) {}
  }

  function fixDeepLink() {
    try {
      var h = location.hash || '';
      if (/tab=card/i.test(h)) {
        location.replace(h.replace(/tab=card/gi, 'tab=profile'));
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
            { status: 410, headers: { 'Content-Type': 'application/json' } }
          ));
        }
      } catch (e) {}
      return _fetch.apply(this, arguments);
    };
  }

  function boot() {
    fixDeepLink();
    hideCardTab();
    try {
      new MutationObserver(hideCardTab).observe(document.documentElement, { childList: true, subtree: true });
    } catch (e) {}
    window.addEventListener('hashchange', function () { fixDeepLink(); hideCardTab(); });
    setTimeout(hideCardTab, 600);
    setTimeout(hideCardTab, 1800);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();