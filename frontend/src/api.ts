import { frontendConfig } from "./config/env";
export type Session = {
  accessToken: string;
  agent: { email: string; displayName?: string | null; canInvite: boolean };
};
export async function api<T>(
  path: string,
  token?: string,
  body?: object,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(frontendConfig.apiBaseUrl + "/api" + path, {
    method: body ? "POST" : "GET",
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal,
  });
  if (response.status === 401 && token)
    window.dispatchEvent(new Event("session-expired"));
  const result = await response.json();
  if (!response.ok) throw new Error(result.error?.message ?? "Request failed");
  return result.data;
}
