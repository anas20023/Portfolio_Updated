import { checkAdmin } from '@/lib/owner';
import { NextResponse } from 'next/server';
import { getUploadAuthParams } from '@/lib/imagekit';

export async function GET() {
  try {
    const session = await checkAdmin();

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const authParams = getUploadAuthParams();
    return NextResponse.json(authParams);
  } catch (error: any) {
    console.error('ImageKit auth error:', error);
    return NextResponse.json(
      { error: 'Failed to generate ImageKit upload signature.' },
      { status: 500 }
    );
  }
}

