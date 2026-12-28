import { checkAdmin } from '@/lib/owner';
import { NextResponse } from 'next/server';
import { uploadToImageKit } from '@/lib/imagekit';

export async function POST(req: Request) {
  try {
    const session = await checkAdmin();

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!(file instanceof File) || file.size > 5000000 || !['image/png','image/jpeg','image/webp','image/avif'].includes(file.type)) {
      return NextResponse.json({ error: 'Choose a PNG, JPEG, WebP or AVIF under 5 MB' }, { status: 400 });
    }

    const uploaded = await uploadToImageKit(file, file.name || 'upload.jpg', '/portfolio/projects');

    return NextResponse.json({ success: true, url: uploaded.url });
  } catch (error: any) {
    console.error('ImageKit upload error:', error);
    return NextResponse.json(
      { error: 'Image upload failed. Ensure ImageKit credentials are set.' },
      { status: 500 }
    );
  }
}
