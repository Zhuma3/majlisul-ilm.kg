let iframeApiPromise = null;

export function loadYouTubeIframeApi() {
  if (window.YT && window.YT.Player) return Promise.resolve();
  if (!iframeApiPromise) {
    iframeApiPromise = new Promise((resolve, reject) => {
      const previousCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        try {
          if (previousCallback) previousCallback();
        } finally {
          resolve();
        }
      };

      const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
      const script = existing || document.createElement("script");
      script.addEventListener("load", () => {
        if (window.YT && window.YT.Player) resolve();
      }, { once: true });
      script.addEventListener("error", () => {
        iframeApiPromise = null;
        script.remove();
        reject(new Error("youtube-api"));
      }, { once: true });
      if (!existing) {
        script.src = "https://www.youtube.com/iframe_api";
        document.head.appendChild(script);
      }
    });
  }
  return iframeApiPromise;
}

export function parseYouTubeInput(input) {
  const raw = String(input || "").trim();
  if (!raw) return null;

  let url;
  try {
    url = new URL(/^(https?:\/\/|\/\/)/i.test(raw) ? raw.replace(/^\/\//, "https://") : `https://${raw}`);
  } catch {
    url = null;
  }

  if (url) {
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    const isYouTube =
      host === "youtube.com" ||
      host === "youtube-nocookie.com" ||
      host === "youtu.be" ||
      host.endsWith(".youtube.com") ||
      host.endsWith(".youtube-nocookie.com");
    if (isYouTube) {
      let videoId = null;
      if (host === "youtu.be") {
        videoId = url.pathname.split("/").filter(Boolean)[0] || null;
      } else if (/^\/(?:shorts|embed|live)\/([^/?]+)/.test(url.pathname)) {
        videoId = url.pathname.match(/^\/(?:shorts|embed|live)\/([^/?]+)/)?.[1] || null;
      } else if (url.pathname === "/watch") {
        videoId = url.searchParams.get("v");
      } else if (/^\/[^/]+$/.test(url.pathname)) {
        videoId = url.searchParams.get("v");
      }
      if (videoId && /^[A-Za-z0-9_-]{11}$/.test(videoId)) {
        return {
          kind: "video",
          id: videoId,
          embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&playsinline=1&origin=${encodeURIComponent(location.origin)}`,
          watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
        };
      }

      const playlistId = url.searchParams.get("list");
      if (playlistId) {
        return {
          kind: "playlist",
          id: playlistId,
          embedUrl: `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(playlistId)}&rel=0&playsinline=1&origin=${encodeURIComponent(location.origin)}`,
          watchUrl: `https://www.youtube.com/playlist?list=${encodeURIComponent(playlistId)}`,
        };
      }
    }
  }

  if (/^[A-Za-z0-9_-]{11}$/.test(raw)) {
    return {
      kind: "video",
      id: raw,
      embedUrl: `https://www.youtube-nocookie.com/embed/${raw}?rel=0&playsinline=1&origin=${encodeURIComponent(location.origin)}`,
      watchUrl: `https://www.youtube.com/watch?v=${raw}`,
    };
  }

  return null;
}
