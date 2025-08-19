// ==UserScript==
// @name         GCL: Make Fields Pane Value Copyable
// @namespace    http://tampermonkey.net/
// @version      2025-08-18
// @description  Make Fields pane value selectable & add a copy button on Google Cloud Logging
// @author       You
// @match        https://console.cloud.google.com/logs*
// @grant        none
// ==/UserScript==


(function () {
  'use strict';

  const TARGET_FIELDS = [
    'http_request.remote_ip',
    'json_payload.securityPolicyRequestData.remoteIpInfo.asn',
    'json_payload.securityPolicyRequestData.tlsJa3Fingerprint',
    'json_payload.securityPolicyRequestData.tlsJa4Fingerprint'
  ];

  const cssEscape = (window.CSS && window.CSS.escape) || (s => s.replace(/["\\]/g, '\\$&'));

  const HOST_SELECTOR = TARGET_FIELDS
    .map(f => `[id*="${cssEscape(f)}"]`)
    .join(',');

  const style = document.createElement('style');
  style.textContent = `
    ${HOST_SELECTOR} .node-display-name {
      user-select: text !important;
      -webkit-user-select: text !important;
      cursor: text;
    }
    .gcp-copy-field-btn {
      margin-left: 8px;
      padding: 2px 6px;
      font-size: 10px;
      line-height: 1.6;
      border: 1px solid rgba(0,0,0,.2);
      border-radius: 6px;
      background: #fff;
    }
    .gcp-copy-field-btn.copied { outline: 2px solid #6abf69; }
  `;
  document.documentElement.appendChild(style);

  function enhance(host) {
    if (!host || host.dataset.gcpCopyReady) return;
    host.dataset.gcpCopyReady = '1';

    const label = host.querySelector('.node-display-name') || host;

    ['mousedown', 'mouseup', 'click'].forEach((ev) => {
      label.addEventListener(ev, (e) => e.stopPropagation(), true);
    });

    label.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      const val = (label.textContent || '').trim();
      if (val) navigator.clipboard.writeText(val);
    }, true);

    if (!host.querySelector('.gcp-copy-field-btn')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = 'Copy';
      btn.className = 'gcp-copy-field-btn';

      ['mousedown', 'mouseup', 'click'].forEach((ev) => {
        btn.addEventListener(ev, (e) => { e.stopPropagation(); }, true);
      });

      btn.addEventListener('click', async (e) => {
        e.preventDefault();
        const val = (label.textContent || '').trim();
        try {
          await navigator.clipboard.writeText(val);
          btn.textContent = 'Copied';
          btn.classList.add('copied');
          setTimeout(() => {
            btn.textContent = 'Copy';
            btn.classList.remove('copied');
          }, 900);
        } catch {
          btn.textContent = 'Failed';
          setTimeout(() => (btn.textContent = 'Copy'), 900);
        }
      }, true);
      host.appendChild(btn);
    }
  }

  function scan() {
    document.querySelectorAll(HOST_SELECTOR).forEach(enhance);
  }

  scan();
  const mo = new MutationObserver(scan);
  mo.observe(document.body, { childList: true, subtree: true });
})();