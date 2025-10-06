const PAYLOAD_URL = process.env.NEXT_PUBLIC_PAYLOAD_URL || 'http://localhost:3001';
const PAYLOAD_API_KEY = process.env.PAYLOAD_API_KEY;

export async function fetchFromPayload<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(PAYLOAD_API_KEY && { Authorization: `users API-Key ${PAYLOAD_API_KEY}` }),
    ...options?.headers,
  };

  const response = await fetch(`${PAYLOAD_URL}/api${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    throw new Error(`Payload API error: ${response.statusText}`);
  }

  return response.json();
}

export { PAYLOAD_URL };

