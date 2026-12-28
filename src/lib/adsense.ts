/** Google AdSense publisher ID. Must match public/ads.txt. */
export const ADSENSE_CLIENT = "ca-pub-3116077540216024";

/** Loads AdSense. Standings pages only: ballots and sign-in stay ad-free. */
export const ADSENSE_SCRIPT = {
  async: true,
  src: `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`,
  crossOrigin: "anonymous" as const,
};
