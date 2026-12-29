/* Studio loader for installed extensions (committed; do not edit per machine).
   scripts/extensions.cjs writes extensions/installed.js (git-ignored) with the list of installed
   extension scripts. This loader reads that list and injects each local script; every extension then
   calls MotionForgeExtensions.register(...). Works from file:// and from scripts/serve.cjs.
   Only local files under extensions/ are loaded: never URLs, and never anything named by a project. */
(function () {
  "use strict";
  var X = window.MotionForgeExtensions;
  if (!X) return;
  function load(src) {
    return new Promise(function (resolve, reject) {
      if (typeof src !== "string" || !/^extensions\/[a-z][a-z0-9-]{1,31}\/[\w./-]+\.c?js$/.test(src) || src.indexOf("..") >= 0) {
        reject(new Error("refused " + src));
        return;
      }
      var s = document.createElement("script");
      s.src = src;
      s.onload = function () { resolve(); };
      s.onerror = function () { reject(new Error("missing " + src)); };
      document.head.appendChild(s);
    });
  }
  var list = document.createElement("script");
  list.src = "extensions/installed.js";
  list.onload = function () { X.install(window.MotionForgeInstalledExtensions || [], load); };
  list.onerror = function () { X.done(); }; // nothing installed yet
  document.head.appendChild(list);
})();
