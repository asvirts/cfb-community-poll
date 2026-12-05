import handler from "@tanstack/react-start/server-entry";

const CANONICAL_HOST = "cfbcommunity.com";

export default {
  fetch(request: Request) {
    const url = new URL(request.url);
    if (url.hostname === `www.${CANONICAL_HOST}`) {
      url.hostname = CANONICAL_HOST;
      return Response.redirect(url.toString(), 301);
    }
    return handler.fetch(request);
  },
};
