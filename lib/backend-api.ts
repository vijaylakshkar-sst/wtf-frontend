const API_BASE_URL = "/api";

type ApiEnvelope<T> = {
  status: "success" | "error";
  message?: string;
  data: T;
};

export async function backendRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`, {
    ...init,
    credentials: "include",
    headers: {
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...init.headers,
    },
  });

  let envelope: ApiEnvelope<T> | null = null;
  try {
    envelope = (await response.json()) as ApiEnvelope<T>;
  } catch {
    // The caller gets a useful HTTP status message for non-JSON proxy responses.
  }

  if (!response.ok || envelope?.status !== "success") {
    throw new Error(envelope?.message || `Request failed (${response.status})`);
  }

  return envelope.data;
}
