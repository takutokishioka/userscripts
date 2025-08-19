// ==UserScript==
// @name         GCL: Make remote_ip copyable
// @namespace    http://tampermonkey.net/
// @version      2025-08-18
// @description  Make http_request.remote_ip selectable & add a copy button on Google Cloud Logging
// @author       You
// @match        https://console.cloud.google.com/logs*
// @grant        none
// ==/UserScript==


(function () {
  'use strict';

  const HOST_SELECTOR = '[id*="http_request.remote_ip"]';

  const style = document.createElement('style');
  style.textContent = `
    ${HOST_SELECTOR} .node-display-name {
      user-select: text !important;
      -webkit-user-select: text !important;
      cursor: text;
    }
    .gcp-copy-ip-btn {
      margin-left: 8px;
      padding: 2px 6px;
      font-size: 10px;
      line-height: 1.6;
      border: 1px solid rgba(0,0,0,.2);
      border-radius: 6px;
      background: #fff;
    }
    .gcp-copy-ip-btn.copied { outline: 2px solid #6abf69; }
  `;
  document.documentElement.appendChild(style);

  function enhance(host) {
    if (!host || host.dataset.gcpCopyIpReady) return;
    host.dataset.gcpCopyIpReady = '1';

    const label = host.querySelector('.node-display-name') || host;

    ['mousedown', 'mouseup', 'click'].forEach((ev) => {
      label.addEventListener(ev, (e) => e.stopPropagation(), true);
    });

    label.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      const ip = (label.textContent || '').trim();
      if (ip) navigator.clipboard.writeText(ip);
    }, true);

    if (!host.querySelector('.gcp-copy-ip-btn')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = 'Copy';
      btn.className = 'gcp-copy-ip-btn';
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        e.preventDefault();
        const ip = (label.textContent || '').trim();
        try {
          await navigator.clipboard.writeText(ip);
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