import { AuthenticationError } from "@repo/shared";

export function assertInternalBearerAuth(request: Request): void {
  const expected = process.env.INTERNAL_API_BEARER_TOKEN;
  if (!expected) {
    throw new AuthenticationError("Server auth is not configured.");
  }

  const authHeader = request.headers.get("authorization");
  if (!authHeader) {
    throw new AuthenticationError("Missing Authorization header.");
  }

  const [scheme, token] = authHeader.split(" ");

  if (scheme !== "Bearer" || !token || token !== expected) {
    throw new AuthenticationError("Invalid bearer token.");
  }
}