/* Capacitor iOS native bridge for عِلْم (majlisul-ilm.kg).
   No-ops cleanly when running in a standard web browser. */
(function () {
  const cap = window.Capacitor;
  if (!cap || typeof cap.isNativePlatform !== "function" || !cap.isNativePlatform()) {
    return;
  }

  const platform = typeof cap.getPlatform === "function" ? cap.getPlatform() : "";
  document.documentElement.classList.add("is-ios-native");
  if (platform) {
    document.documentElement.classList.add("cap-platform-" + platform);
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.body.classList.add("is-ios-native");

    const plugins = cap.Plugins || {};

    // Configure iOS status bar to match the academy's green header
    if (plugins.StatusBar) {
      try {
        plugins.StatusBar.setStyle({ style: "LIGHT" });
        plugins.StatusBar.setBackgroundColor({ color: "#1f4d3a" });
      } catch (_) {}
    }

    // Hide splash screen smoothly once DOM is ready
    if (plugins.SplashScreen) {
      try {
        plugins.SplashScreen.hide();
      } catch (_) {}
    }

    // Subtle haptic feedback on bottom mobile dock taps
    if (plugins.Haptics) {
      document.addEventListener(
        "click",
        function (ev) {
          const btn = ev.target && ev.target.closest && ev.target.closest(".ilm-mobile-dock-btn");
          if (btn) {
            try {
              plugins.Haptics.impact({ style: "LIGHT" });
            } catch (_) {}
          }
        },
        { passive: true }
      );
    }

    // Open external links (Turath, Shamela, etc.) inside iOS SFSafariViewController
    if (plugins.Browser) {
      const isExternalHttpUrl = function (rawUrl) {
        if (!rawUrl || !/^https?:\/\//i.test(rawUrl)) return false;
        try {
          const url = new URL(rawUrl);
          return url.hostname !== "majlisul-ilm.kg" && url.hostname !== "localhost";
        } catch (_) {
          return false;
        }
      };

      const openInSafariView = function (rawUrl) {
        try {
          plugins.Browser.open({ url: rawUrl, presentationStyle: "popover" });
          return true;
        } catch (_) {
          return false;
        }
      };

      document.addEventListener("click", function (ev) {
        const anchor = ev.target && ev.target.closest && ev.target.closest("a[href]");
        if (!anchor) return;
        const href = anchor.getAttribute("href") || "";
        if (anchor.hasAttribute("download")) return;
        if (!isExternalHttpUrl(href)) return;

        ev.preventDefault();
        openInSafariView(href);
      });

      const nativeWindowOpen = window.open;
      window.open = function (url, target, features) {
        if (typeof url === "string" && isExternalHttpUrl(url)) {
          if (openInSafariView(url)) return null;
        }
        return nativeWindowOpen ? nativeWindowOpen.call(window, url, target, features) : null;
      };
    }
  });
})();
