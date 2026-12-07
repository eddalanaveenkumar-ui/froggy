/*
 * Froggy Summit self-hosted live updates.
 *
 * The native shell uses @capawesome/capacitor-live-update with
 * autoUpdateStrategy = "none". This script:
 *   1. marks the running bundle healthy (rollback safety),
 *   2. checks the self-hosted manifest with a 3 second timeout,
 *   3. downloads and activates a newer bundle when one is available,
 *   4. keeps the visible bundle version in localStorage + a small badge.
 *
 * If anything fails (offline, bad JSON, bad checksum, plugin missing), the
 * bundled game keeps running untouched.
 */
(function () {
  'use strict';

  var MANIFEST_URL = 'https://froggy.somatium.cc.cd/updates/latest.json';
  var DEFAULT_VERSION = '1.0.0';
  var VERSION_KEY = 'froggyBundleVersion';
  var PENDING_KEY = 'froggyPendingBundleVersion';
  var BLOCKED_KEY = 'froggyBlockedBundleVersion';
  var MANIFEST_TIMEOUT_MS = 3000;
  var ALLOWED_BUNDLE_HOST = 'froggy.somatium.cc.cd';

  var plugin = null;
  var updateCheckStarted = false;

  function getPlugin() {
    try {
      return window.Capacitor &&
        window.Capacitor.Plugins &&
        window.Capacitor.Plugins.LiveUpdate
        ? window.Capacitor.Plugins.LiveUpdate
        : null;
    } catch (error) {
      return null;
    }
  }

  function normalizeVersion(value) {
    return String(value == null ? '' : value).trim().replace(/^v/i, '');
  }

  function isValidVersion(value) {
    return /^\d+(?:\.\d+){1,3}(?:-[0-9A-Za-z.-]+)?$/.test(value);
  }

  function storageGet(key) {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  }

  function storageSet(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (error) {
      /* Storage can be unavailable in private modes; the game still works. */
    }
  }

  function storageRemove(key) {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      /* ignore */
    }
  }

  function readActiveVersion() {
    var stored = normalizeVersion(storageGet(VERSION_KEY));
    return isValidVersion(stored) ? stored : DEFAULT_VERSION;
  }

  function renderVersion(version) {
    var badge = document.getElementById('bundleVersion');
    if (!badge) {
      return;
    }
    badge.textContent = 'v' + version;
    syncBadgeVisibility();
  }

  /*
   * Keep the badge on the main menu only. In-level HUD elements (timer, meters)
   * occupy the same top strip, so showing it there looks cluttered.
   * `state` is a top-level `let` in the game script, which is visible here as
   * a global lexical binding.
   */
  function syncBadgeVisibility() {
    var badge = document.getElementById('bundleVersion');
    if (!badge) {
      return;
    }
    var gameState = null;
    try {
      gameState = typeof state === 'undefined' ? null : state;
    } catch (error) {
      gameState = null;
    }
    if (gameState === null) {
      return;
    }
    badge.hidden = gameState !== 'menu';
  }

  function setActiveVersion(version) {
    var normalized = normalizeVersion(version);
    if (!isValidVersion(normalized)) {
      return;
    }
    storageSet(VERSION_KEY, normalized);
    renderVersion(normalized);
  }

  function compareVersions(left, right) {
    var a = left.split('-');
    var b = right.split('-');
    var aCore = a[0].split('.').map(Number);
    var bCore = b[0].split('.').map(Number);
    var length = Math.max(aCore.length, bCore.length);

    for (var i = 0; i < length; i += 1) {
      var av = aCore[i] || 0;
      var bv = bCore[i] || 0;
      if (av !== bv) {
        return av > bv ? 1 : -1;
      }
    }

    var aPre = a[1] || '';
    var bPre = b[1] || '';
    if (!aPre && !bPre) {
      return 0;
    }
    if (!aPre) {
      return 1;
    }
    if (!bPre) {
      return -1;
    }
    return aPre === bPre ? 0 : aPre > bPre ? 1 : -1;
  }

  function fetchManifest() {
    var controller = null;
    var timer = null;
    var timeout = new Promise(function (resolve) {
      timer = setTimeout(function () {
        if (controller) {
          try {
            controller.abort();
          } catch (error) {
            /* ignore */
          }
        }
        resolve(null);
      }, MANIFEST_TIMEOUT_MS);
    });

    var request = Promise.resolve()
      .then(function () {
        if (typeof AbortController === 'function') {
          controller = new AbortController();
        }
        return fetch(MANIFEST_URL, {
          cache: 'no-store',
          headers: { Accept: 'application/json' },
          signal: controller ? controller.signal : undefined
        });
      })
      .then(function (response) {
        if (!response || !response.ok) {
          return null;
        }
        return response.json();
      })
      .catch(function () {
        return null;
      });

    return Promise.race([request, timeout]).then(function (manifest) {
      if (timer) {
        clearTimeout(timer);
      }
      return manifest && typeof manifest === 'object' ? manifest : null;
    });
  }

  function resolveBundleUrl(rawUrl) {
    try {
      var url = new URL(rawUrl, MANIFEST_URL);
      if (url.protocol !== 'https:' || url.hostname !== ALLOWED_BUNDLE_HOST) {
        return null;
      }
      return url.href;
    } catch (error) {
      return null;
    }
  }

  function hasDownloadedBundle(bundleId) {
    return Promise.resolve()
      .then(function () {
        return plugin.getDownloadedBundles();
      })
      .then(function (result) {
        return !!(result && result.bundleIds && result.bundleIds.indexOf(bundleId) !== -1);
      })
      .catch(function () {
        return false;
      });
  }

  function checkForUpdate(activeVersion) {
    return fetchManifest().then(function (manifest) {
      if (!manifest) {
        return;
      }

      var version = normalizeVersion(manifest.version);
      var bundleUrl = resolveBundleUrl(manifest.url);
      if (!isValidVersion(version) || !bundleUrl) {
        return;
      }
      if (compareVersions(version, activeVersion) <= 0) {
        return;
      }
      if (normalizeVersion(storageGet(BLOCKED_KEY)) === version) {
        return;
      }
      if (!plugin) {
        return;
      }

      return hasDownloadedBundle(version).then(function (alreadyDownloaded) {
        var download = alreadyDownloaded
          ? Promise.resolve()
          : plugin.downloadBundle({
              url: bundleUrl,
              bundleId: version,
              checksum:
                typeof manifest.checksum === 'string' &&
                /^[a-f0-9]{64}$/i.test(manifest.checksum)
                  ? manifest.checksum.toLowerCase()
                  : undefined
            });

        return download
          .then(function () {
            return plugin.setNextBundle({ bundleId: version });
          })
          .then(function () {
            storageSet(PENDING_KEY, version);
            return plugin.reload();
          });
      });
    });
  }

  function markHealthyAndCheck() {
    if (updateCheckStarted) {
      return;
    }
    updateCheckStarted = true;

    renderVersion(readActiveVersion());

    if (!window.__froggyGameReady) {
      /* The game did not finish booting. Do not call ready(); the native
         watchdog will roll this bundle back to the last healthy one. */
      return;
    }

    plugin = getPlugin();
    if (!plugin || typeof plugin.ready !== 'function') {
      return;
    }

    plugin
      .ready()
      .then(function (result) {
        var currentBundleId = normalizeVersion(result && result.currentBundleId);
        var version = isValidVersion(currentBundleId) ? currentBundleId : null;

        if (result && result.rollback) {
          var failedVersion = normalizeVersion(result.previousBundleId);
          if (isValidVersion(failedVersion)) {
            storageSet(BLOCKED_KEY, failedVersion);
          }
          storageRemove(PENDING_KEY);
          version = null;
        }

        if (version) {
          storageRemove(PENDING_KEY);
          setActiveVersion(version);
          return version;
        }

        return plugin
          .getVersionName()
          .then(function (nativeVersion) {
            var fallback = normalizeVersion(nativeVersion && nativeVersion.versionName);
            if (!isValidVersion(fallback)) {
              fallback = DEFAULT_VERSION;
            }
            setActiveVersion(fallback);
            return fallback;
          })
          .catch(function () {
            setActiveVersion(DEFAULT_VERSION);
            return DEFAULT_VERSION;
          });
      })
      .then(function (activeVersion) {
        if (activeVersion) {
          return checkForUpdate(activeVersion);
        }
        return null;
      })
      .catch(function () {
        /* Never let an update failure interrupt the game. */
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', markHealthyAndCheck, { once: true });
  } else {
    markHealthyAndCheck();
  }

  setInterval(syncBadgeVisibility, 400);
})();
