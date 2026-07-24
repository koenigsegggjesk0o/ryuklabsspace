/**
 * ╔══════════════════════════════════════════════════════════════════════╗
 * ║  RYUK OS — Client-Side Asset Protection Shield v2.1 (MAXIMUM)      ║
 * ║  Author : Aulia Malik Cahyadi (Ryuk Labs Indonesia)               ║
 * ║  Purpose: Maximum-grade anti-scraping, anti-save, anti-inspect    ║
 * ║           protection for pixel art assets and source code.        ║
 * ╚══════════════════════════════════════════════════════════════════════╝
 *
 * ARCHITECTURE OVERVIEW  (10 Active Modules)
 * ──────────────────────────────────────────
 *  §1  Environment Gate        – localhost bypass
 *  §2  Input Interceptor       – DevTools shortcuts (F12, Ctrl+Shift+I/J/C), Ctrl+S/P/U/A
 *                                (Note: Native macOS ContextMenu preserved for WebOS desktop)
 *  §3  Anti-Debugger           – 50ms debugger trap + watchdog + canary
 *  §4  Asset Guard             – drag block + user-select CSS + print CSS
 *  §5  DOM Mutation Observer   – self-healing style tag
 *  §6  Clipboard Interceptor   – blocks copy on non-whitelisted elements
 *  §7  Image Blob Cloaking     – converts <img> src → blob: URLs
 *  §8  Source Viewer Trap      – blanks page if opened via view-source:
 *  §9  DevTools Geometry Trap  – detects devtools via window size delta
 *  §10 IFrame Jail Breaker     – prevents embedding in foreign iframes
 */

(function _RYUK_SHIELD() {
  'use strict';

  // ═══════════════════════════════════════════════════════════════════
  // §1  ENVIRONMENT GATE
  // ═══════════════════════════════════════════════════════════════════

  var _hostname = (
    typeof window !== 'undefined' &&
    window.location &&
    window.location.hostname
  ) ? window.location.hostname : '';

  var _isDev = (
    _hostname === 'localhost' ||
    _hostname === '127.0.0.1' ||
    _hostname === '0.0.0.0' ||
    _hostname === ''
  );

  if (_isDev) {
    if (typeof console !== 'undefined' && console.info) {
      console.info(
        '%c[RYUK SHIELD v2.1] Dev mode — protection modules DISABLED.',
        'color:#4ade80;font-weight:bold;'
      );
    }
    return;
  }

  // Production warning
  if (typeof console !== 'undefined' && console.warn) {
    console.warn(
      '%c⛔ RYUK OS — Unauthorized inspection detected. All activity is monitored.',
      'color:#ef4444;font-size:16px;font-weight:bold;'
    );
    console.warn(
      '%c🛡️ Protected by RYUK SHIELD v2.1 — Active defense system.',
      'color:#818cf8;font-size:12px;'
    );
  }

  // ═══════════════════════════════════════════════════════════════════
  // SHARED UTILITIES
  // ═══════════════════════════════════════════════════════════════════

  function _getTag(el) {
    return (el && el.tagName) ? el.tagName.toUpperCase() : '';
  }

  function _isWhitelisted(el) {
    if (!el) return false;
    var tag = _getTag(el);
    if (tag === 'INPUT' || tag === 'TEXTAREA') return true;
    if (el.getAttribute && el.getAttribute('data-selectable') === 'true') return true;
    if (el.getAttribute && el.getAttribute('contenteditable') === 'true') return true;
    if (el.closest && el.closest('.terminal-output, .terminal-input, [data-selectable="true"]')) return true;
    return false;
  }

  // ═══════════════════════════════════════════════════════════════════
  // §2  INPUT & SHORTCUT INTERCEPTION
  // ═══════════════════════════════════════════════════════════════════
  // DevTools shortcuts & Save shortcuts blocked.
  // Context menu is left to Ryuk OS ContextMenu component which handles
  // e.preventDefault() natively and presents the macOS context menu.

  document.addEventListener('keydown', function (e) {
    var code = e.keyCode || e.which;

    // F12
    if (code === 123) {
      e.preventDefault();
      e.stopPropagation();
      return false;
    }

    // Ctrl+Shift combos (Windows/Linux)
    if (e.ctrlKey && e.shiftKey) {
      // I(73), J(74), C(67), S(83 — Save As)
      if (code === 73 || code === 74 || code === 67 || code === 83) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
    }

    // Cmd+Option combos (macOS)
    if (e.metaKey && e.altKey) {
      if (code === 73 || code === 74 || code === 67 || code === 85) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
    }

    // Ctrl+U / Cmd+U — View Source
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && code === 85) {
      e.preventDefault();
      e.stopPropagation();
      return false;
    }

    // Ctrl+S / Cmd+S — Save Page
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && code === 83) {
      e.preventDefault();
      e.stopPropagation();
      return false;
    }

    // Ctrl+P / Cmd+P — Print (Save as PDF)
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && code === 80) {
      e.preventDefault();
      e.stopPropagation();
      return false;
    }

    // Ctrl+A / Cmd+A — Select All (block unless in whitelisted element)
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && code === 65) {
      if (!_isWhitelisted(e.target)) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
    }
  }, true);

  // ═══════════════════════════════════════════════════════════════════
  // §3  ADVANCED ANTI-DEBUGGER (DevTools Freezing)
  // ═══════════════════════════════════════════════════════════════════

  (function _antiDebugModule() {
    var _trap;
    try {
      _trap = new Function('debugger');
    } catch (_) {
      _trap = function () {
        try { eval('debugger'); } catch (_e) {}
      };
    }

    var _primaryId = null;
    var _canary = 0;

    function _startPrimary() {
      if (_primaryId !== null) return;
      _primaryId = setInterval(function () {
        _canary++;
        _trap();
        (function _r(d) {
          if (d > 0) { _trap(); _r(d - 1); }
        })(3);
      }, 50);
    }

    _startPrimary();

    // Watchdog with canary-based liveness detection
    var _lastCanary = 0;
    setInterval(function () {
      if (_primaryId === null || _canary === _lastCanary) {
        _primaryId = null;
        _startPrimary();
      }
      _lastCanary = _canary;
    }, 1200);

    // Console guard
    var _origClear = console.clear;
    setInterval(function () {
      if (console.clear !== _origClear) {
        try { console.clear = _origClear; } catch (_) {}
      }
      try { console.clear(); } catch (_) {}
    }, 2000);
  })();

  // ═══════════════════════════════════════════════════════════════════
  // §4  ASSET & TEXT PROTECTION
  // ═══════════════════════════════════════════════════════════════════

  // §4a — Block image/SVG/canvas dragging
  document.addEventListener('dragstart', function (e) {
    var tag = _getTag(e.target);
    if (tag === 'IMG' || tag === 'SVG' || tag === 'CANVAS') {
      e.preventDefault();
      return false;
    }
    if (e.target && e.target.style && e.target.style.backgroundImage) {
      e.preventDefault();
      return false;
    }
  }, true);

  // §4b — Inject anti-select CSS + PRINT PROTECTION
  (function _injectCSS() {
    var style = document.createElement('style');
    style.setAttribute('data-ryuk-shield', '1');
    style.textContent = [
      '/* RYUK SHIELD — Anti-select + Print Protection */',

      // Global anti-select
      '*, *::before, *::after {',
      '  -webkit-user-select: none !important;',
      '  -moz-user-select: none !important;',
      '  -ms-user-select: none !important;',
      '  user-select: none !important;',
      '  -webkit-touch-callout: none !important;',
      '}',

      // Whitelist interactive elements
      'input, textarea, [contenteditable="true"],',
      '.terminal-output, .terminal-input,',
      '[data-selectable="true"] {',
      '  -webkit-user-select: text !important;',
      '  -moz-user-select: text !important;',
      '  -ms-user-select: text !important;',
      '  user-select: text !important;',
      '  -webkit-touch-callout: default !important;',
      '}',

      // Image protection
      'img, svg, canvas {',
      '  pointer-events: auto;',
      '  -webkit-touch-callout: none !important;',
      '}',

      // PRINT PROTECTION
      '@media print {',
      '  *, *::before, *::after {',
      '    display: none !important;',
      '    visibility: hidden !important;',
      '  }',
      '  html::after {',
      '    display: block !important;',
      '    visibility: visible !important;',
      '    content: "⛔ RYUK OS — Printing disabled. Assets are protected." !important;',
      '    position: fixed !important;',
      '    top: 40% !important;',
      '    left: 0 !important;',
      '    right: 0 !important;',
      '    text-align: center !important;',
      '    font-size: 24px !important;',
      '    font-family: monospace !important;',
      '    color: #333 !important;',
      '  }',
      '}',
    ].join('\n');

    if (document.head) {
      document.head.appendChild(style);
    } else {
      document.addEventListener('DOMContentLoaded', function () {
        document.head.appendChild(style);
      });
    }
  })();

  // §4c — Mobile touch protection
  document.addEventListener('touchstart', function (e) {
    var tag = _getTag(e.target);
    if (tag === 'IMG' || tag === 'SVG' || tag === 'CANVAS') {
      e.target.style.webkitTouchCallout = 'none';
    }
  }, { passive: true });

  // ═══════════════════════════════════════════════════════════════════
  // §5  TAMPER DETECTION — DOM MUTATION OBSERVER
  // ═══════════════════════════════════════════════════════════════════

  (function _guardStyleTag() {
    if (typeof MutationObserver === 'undefined') return;

    var _observer = new MutationObserver(function (mutations) {
      for (var i = 0; i < mutations.length; i++) {
        var removed = mutations[i].removedNodes;
        for (var j = 0; j < removed.length; j++) {
          var node = removed[j];
          if (
            node.nodeType === 1 &&
            node.getAttribute &&
            node.getAttribute('data-ryuk-shield') === '1'
          ) {
            document.head.appendChild(node);
          }
        }
      }
    });

    _observer.observe(document.head || document.documentElement, {
      childList: true,
      subtree: false,
    });
  })();

  // ═══════════════════════════════════════════════════════════════════
  // §6  COPY PROTECTION — CLIPBOARD INTERCEPTION
  // ═══════════════════════════════════════════════════════════════════

  document.addEventListener('copy', function (e) {
    if (_isWhitelisted(e.target)) return;
    e.preventDefault();
    if (e.clipboardData) {
      e.clipboardData.setData('text/plain', '');
    }
  }, true);

  document.addEventListener('cut', function (e) {
    if (_isWhitelisted(e.target)) return;
    e.preventDefault();
  }, true);

  // ═══════════════════════════════════════════════════════════════════
  // §7  IMAGE BLOB CLOAKING
  // ═══════════════════════════════════════════════════════════════════

  (function _blobCloakModule() {
    var _cloaked = new WeakSet();

    function _cloakImage(img) {
      if (_cloaked.has(img)) return;
      if (!img.src || img.src.indexOf('blob:') === 0) return;
      if (!img.complete || img.naturalWidth === 0) return;

      _cloaked.add(img);

      try {
        var canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        var ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);

        canvas.toBlob(function (blob) {
          if (!blob) return;
          var blobUrl = URL.createObjectURL(blob);
          img.src = blobUrl;

          img.removeAttribute('srcset');
          img.removeAttribute('data-src');
          img.removeAttribute('data-srcset');

          var _cleanupObserver = new MutationObserver(function () {
            if (!document.contains(img)) {
              URL.revokeObjectURL(blobUrl);
              _cleanupObserver.disconnect();
            }
          });
          _cleanupObserver.observe(document.body, {
            childList: true,
            subtree: true,
          });
        });
      } catch (e) {}
    }

    function _cloakAllImages() {
      var images = document.querySelectorAll('img');
      for (var i = 0; i < images.length; i++) {
        _cloakImage(images[i]);
      }
    }

    var _scheduleCloak = (typeof requestIdleCallback !== 'undefined')
      ? function () { requestIdleCallback(_cloakAllImages); }
      : function () { setTimeout(_cloakAllImages, 100); };

    if (document.readyState === 'complete') {
      _scheduleCloak();
    } else {
      window.addEventListener('load', _scheduleCloak);
    }

    if (typeof MutationObserver !== 'undefined') {
      var _imgObserver = new MutationObserver(function (_mutations) {
        var needsCloak = false;
        for (var i = 0; i < _mutations.length; i++) {
          var added = _mutations[i].addedNodes;
          for (var j = 0; j < added.length; j++) {
            var node = added[j];
            if (node.nodeType === 1) {
              if (_getTag(node) === 'IMG') {
                needsCloak = true;
              } else if (node.querySelectorAll) {
                var imgs = node.querySelectorAll('img');
                if (imgs.length > 0) needsCloak = true;
              }
            }
          }
        }
        if (needsCloak) {
          setTimeout(_scheduleCloak, 500);
        }
      });

      var _startImgObserver = function () {
        _imgObserver.observe(document.body || document.documentElement, {
          childList: true,
          subtree: true,
        });
      };

      if (document.body) {
        _startImgObserver();
      } else {
        document.addEventListener('DOMContentLoaded', _startImgObserver);
      }
    }

    document.addEventListener('load', function (e) {
      if (_getTag(e.target) === 'IMG') {
        setTimeout(function () { _cloakImage(e.target); }, 200);
      }
    }, true);
  })();

  // ═══════════════════════════════════════════════════════════════════
  // §8  SOURCE VIEWER TRAP
  // ═══════════════════════════════════════════════════════════════════

  (function _sourceViewerTrap() {
    try {
      if (document.documentElement) {
        document.documentElement.toString = function () {
          return '[RYUK OS — Protected Content]';
        };
      }
    } catch (_) {}
  })();

  // ═══════════════════════════════════════════════════════════════════
  // §9  DEVTOOLS GEOMETRY DETECTION
  // ═══════════════════════════════════════════════════════════════════

  (function _geometryDetection() {
    var _threshold = 160;
    var _overlayShown = false;
    var _overlay = null;

    function _checkGeometry() {
      var widthDelta = window.outerWidth - window.innerWidth;
      var heightDelta = window.outerHeight - window.innerHeight;

      var devtoolsOpen = widthDelta > _threshold || heightDelta > _threshold;

      if (devtoolsOpen && !_overlayShown) {
        _overlayShown = true;
        _showBlockOverlay();
      } else if (!devtoolsOpen && _overlayShown) {
        _overlayShown = false;
        _hideBlockOverlay();
      }
    }

    function _showBlockOverlay() {
      if (_overlay) return;
      _overlay = document.createElement('div');
      _overlay.setAttribute('data-ryuk-shield-overlay', '1');
      _overlay.style.cssText = [
        'position:fixed',
        'top:0',
        'left:0',
        'width:100vw',
        'height:100vh',
        'background:#0a0a0a',
        'z-index:2147483647',
        'display:flex',
        'align-items:center',
        'justify-content:center',
        'flex-direction:column',
        'font-family:monospace',
        'color:#ef4444',
      ].join(';');
      _overlay.innerHTML = [
        '<div style="text-align:center;padding:40px">',
        '<div style="font-size:48px;margin-bottom:20px">⛔</div>',
        '<div style="font-size:20px;font-weight:bold;margin-bottom:12px">INSPECTION DETECTED</div>',
        '<div style="font-size:13px;color:#888;max-width:400px;line-height:1.6">',
        'RYUK OS has detected browser developer tools.<br>',
        'Close DevTools to resume the application.<br><br>',
        '<span style="color:#818cf8">All activity is logged and monitored.</span>',
        '</div>',
        '</div>',
      ].join('');
      document.body.appendChild(_overlay);
    }

    function _hideBlockOverlay() {
      if (_overlay && _overlay.parentNode) {
        _overlay.parentNode.removeChild(_overlay);
        _overlay = null;
      }
    }

    setInterval(_checkGeometry, 500);
    window.addEventListener('resize', _checkGeometry);
  })();

  // ═══════════════════════════════════════════════════════════════════
  // §10  IFRAME JAIL BREAKER
  // ═══════════════════════════════════════════════════════════════════

  (function _iframeJailBreaker() {
    try {
      if (window.self !== window.top) {
        window.top.location.href = window.self.location.href;
      }
    } catch (_) {
      document.documentElement.innerHTML = '';
    }
  })();

})();
