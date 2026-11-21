/**
 * ZANTIA MEDIA LOADER
 * Resilient video memory blob downloader and iOS Safari playback primer.
 */

export class MediaLoader {
  /**
   * Pre-downloads a video into an in-memory blob to allow silky scrub seeking without 206 network limits.
   * @param {HTMLVideoElement} videoEl
   * @param {string} src
   * @returns {Promise<string>} Blob or fallback URL
   */
  static loadVideoBlob(videoEl, src) {
    return new Promise((resolve) => {
      fetch(src)
        .then(res => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.blob();
        })
        .then(blob => {
          if (videoEl._blobUrl) URL.revokeObjectURL(videoEl._blobUrl);
          const blobUrl = URL.createObjectURL(blob);
          videoEl._blobUrl = blobUrl;
          videoEl.src = blobUrl;
          videoEl.load();
          resolve(blobUrl);
        })
        .catch(() => {
          videoEl.src = src;
          videoEl.load();
          resolve(src);
        });
    });
  }

  /**
   * Ensures mobile iOS Safari initializes video frames by priming playback on first user gesture.
   * @param {HTMLVideoElement} videoEl
   */
  static primeMobileVideo(videoEl) {
    if (!videoEl || videoEl._primed) return;
    const prime = () => {
      if (videoEl._primed || !videoEl.getAttribute('src')) return;
      videoEl._primed = true;
      const p = videoEl.play();
      if (p && p.then) {
        p.then(() => videoEl.pause()).catch(() => { videoEl._primed = false; });
      }
      ['touchstart', 'pointerdown', 'keydown'].forEach(ev => window.removeEventListener(ev, prime));
    };

    ['touchstart', 'pointerdown', 'keydown'].forEach(ev => window.addEventListener(ev, prime, { passive: true }));
  }
}
