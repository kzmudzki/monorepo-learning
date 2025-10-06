import { NextRequest, NextResponse } from 'next/server';
import { getCloudflareUploadUrl } from '@/lib/cloudflare';
import type { CloudflareUploadResponse } from '@crochet/shared';

export async function POST(req: NextRequest) {
  try {
    // TODO: Verify user is authenticated and has creator role
    const { maxDurationSeconds } = await req.json();

    // Get upload URL from Cloudflare Stream
    const { uploadUrl, videoId } = await getCloudflareUploadUrl(
      maxDurationSeconds || 3600
    );

    const response: CloudflareUploadResponse = {
      uploadUrl,
      videoId,
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Failed to get upload URL:', error);
    return NextResponse.json(
      { error: 'Failed to generate upload URL', message: error.message },
      { status: 500 }
    );
  }
}

