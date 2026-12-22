import {
  NextResponse
} from 'next/server';
import {
  createClient
} from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const fail = (error: string, status: number) =>
  NextResponse.json({
    error
  }, {
    status
  });

// 1. POST: Validate access code
export async function POST(req: Request) {
  try {
    const {
      code
    } = await req.json();

    const {
      data: album,
      error
    } = await supabase
      .from('albums')
      .select('*')
      .eq('access_code', code)
      .single();

    if (error || !album) {
      return fail('That access code is not right.', 401);
    }

    const res = NextResponse.json({
      ok: true,
      albumId: album.id
    });
    return res;
  } catch (err) {
    return fail('Server error occurred.', 500);
  }
}

// 2. GET: Fetch album photos
export async function GET(req: Request) {
  try {
    const {
      searchParams
    } = new URL(req.url);
    const albumId = searchParams.get('albumId');

    if (!albumId) {
      return fail('Album ID is required.', 400);
    }

    const {
      data: photos,
      error
    } = await supabase
      .from('photos')
      .select('*')
      .eq('album_id', albumId);

    if (error) {
      return fail('Failed to fetch photos.', 500);
    }

    return NextResponse.json({
      photos
    });
  } catch (err) {
    return fail('Server error occurred.', 500);
  }
}

// 3. PUT: Save selected and discarded photos
export async function PUT(req: Request) {
  try {
    const { albumId, selectedIds, discardedIds, ids } = await req.json();
    const finalSelectedIds = Array.isArray(selectedIds) ? selectedIds : ids;

    if (!albumId) {
      return fail('Album ID is required.', 400);
    }

    if (Array.isArray(finalSelectedIds) && finalSelectedIds.length > 0) {
      const { error } = await supabase
        .from('photos')
        .update({ status: 'selected' })
        .eq('album_id', albumId)
        .in('id', finalSelectedIds);

      if (error) {
        return fail('Could not save selected photos.', 500);
      }
    }

    // Mark discarded entries
    if (discardedIds && discardedIds.length > 0) {
      const { error } = await supabase
        .from('photos')
        .update({ status: 'discarded' })
        .eq('album_id', albumId)
        .in('id', discardedIds);

      if (error) {
        return fail('Could not save discarded photos.', 500);
      }
    }

    return NextResponse.json({
      ok: true,
      message: 'Selection saved.',
    });
  } catch (err) {
    return fail('Server error occurred.', 500);
  }
}