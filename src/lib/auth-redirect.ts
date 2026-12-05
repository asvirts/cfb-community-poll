import { getSignInUrl, getSignUpUrl } from "@workos/authkit-tanstack-react-start";

/** Only same-site paths, so a return path cannot send a voter to another origin. */
export function safeReturnPath(value: string | null) {
  if (value && value.startsWith("/") && !value.startsWith("//")) return value;
  return "/ballot";
}

/** Sends the browser to WorkOS AuthKit, which returns it to `returnPathname` after sign-in. */
export async function redirectToAuthKit(request: Request, screen: "sign-in" | "sign-up") {
  const params = new URL(request.url).searchParams;
  const returnPathname = safeReturnPath(params.get("returnPathname") ?? params.get("next"));
  const getUrl = screen === "sign-up" ? getSignUpUrl : getSignInUrl;
  const url = await getUrl({ data: { returnPathname } });
  return new Response(null, { status: 307, headers: { Location: url } });
}
