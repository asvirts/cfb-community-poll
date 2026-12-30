import handler from "@tanstack/react-start/server-entry";

const CANONICAL_HOST = "cfbcommunity.com";

export default {
  fetch(request: Request) {
    const url = new URL(request.url);
    const isWww = url.hostname === `www.${CANONICAL_HOST}`;
    const isPlainHttp = url.hostname === CANONICAL_HOST && url.protocol === "http:";
    if (isWww || isPlainHttp) {
      url.hostname = CANONICAL_HOST;
      url.protocol = "https:";
      url.port = "";
      return Response.redirect(url.toString(), 301);
    }
    return handler.fetch(request);
  },
};
