import { NextRequest, NextResponse } from 'next/server';
import { fetchFromPayload } from '@/lib/payload';
import { generateSignedStreamUrl } from '@/lib/cloudflare';
import type { Video, Course, PaginatedResponse, Purchase, VideoStreamResponse } from '@crochet/shared';

export async function GET(
  req: NextRequest,
  { params }: { params: { videoId: string } }
) {
  try {
    const { videoId } = params;

    // TODO: Get userId from session/auth
    const userId = 'temp-user-id'; // Replace with actual auth

    // 1. Get video from Payload CMS
    const video = await fetchFromPayload<Video>(`/videos/${videoId}`);

    if (!video) {
      return NextResponse.json({ error: 'Video not found' }, { status: 404 });
    }

    // 2. Find which course contains this video
    const coursesResponse = await fetchFromPayload<PaginatedResponse<Course>>(
      `/courses?where[videos.video][equals]=${videoId}&depth=0`
    );

    const course = coursesResponse.docs[0];

    if (!course) {
      return NextResponse.json({ error: 'Course not found for this video' }, { status: 404 });
    }

    // 3. Check if user purchased the course
    const purchasesResponse = await fetchFromPayload<PaginatedResponse<Purchase>>(
      `/purchases?where[user][equals]=${userId}&where[course][equals]=${course.id}&where[status][equals]=completed`
    );

    if (purchasesResponse.docs.length === 0) {
      return NextResponse.json(
        { error: 'You must purchase this course to watch videos' },
        { status: 403 }
      );
    }

    // 4. Generate signed Cloudflare Stream URL (expires in 1 hour)
    const streamUrl = generateSignedStreamUrl(video.cloudflareVideoId, 3600);

    const response: VideoStreamResponse = {
      streamUrl,
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Failed to get stream URL:', error);
    return NextResponse.json(
      { error: 'Failed to generate stream URL', message: error.message },
      { status: 500 }
    );
  }
}

