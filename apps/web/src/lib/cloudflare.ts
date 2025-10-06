import { createHmac } from 'crypto';

const CLOUDFLARE_ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID;
const CLOUDFLARE_API_TOKEN = process.env.CLOUDFLARE_API_TOKEN;
const CLOUDFLARE_STREAM_SIGNING_KEY = process.env.CLOUDFLARE_STREAM_SIGNING_KEY;
const CLOUDFLARE_CUSTOMER_CODE = process.env.CLOUDFLARE_CUSTOMER_CODE;

export async function getCloudflareUploadUrl(maxDurationSeconds: number = 3600) {
  if (!CLOUDFLARE_ACCOUNT_ID || !CLOUDFLARE_API_TOKEN) {
    throw new Error('Missing Cloudflare environment variables');
  }

  const response = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/stream/direct_upload`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${CLOUDFLARE_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        maxDurationSeconds,
      }),
    }
  );

  if (!response.ok) {
    throw new Error(`Cloudflare API error: ${response.statusText}`);
  }

  const data = await response.json();

  return {
    uploadUrl: data.result.uploadURL,
    videoId: data.result.uid,
  };
}

export function generateSignedStreamUrl(videoId: string, expiresInSeconds: number = 3600): string {
  if (!CLOUDFLARE_STREAM_SIGNING_KEY || !CLOUDFLARE_CUSTOMER_CODE) {
    throw new Error('Missing Cloudflare signing configuration');
  }

  const expiresAt = Math.floor(Date.now() / 1000) + expiresInSeconds;

  // Create HMAC signature for signed URLs
  const signature = createHmac('sha256', CLOUDFLARE_STREAM_SIGNING_KEY)
    .update(`${videoId}${expiresAt}`)
    .digest('base64url');

  return `https://customer-${CLOUDFLARE_CUSTOMER_CODE}.cloudflarestream.com/${videoId}/manifest/video.m3u8?token=${signature}&exp=${expiresAt}`;
}

