import {observe} from '@/lib/observe';
import { checkAdmin } from '@/lib/owner';
import { NextResponse } from 'next/server';
import { uploadToImageKit } from '@/lib/imagekit';

async function handlePost(req: Request) {
  try {
    const session = await checkAdmin();

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if(Number(req.headers.get('content-length'))>5100000)return new Response(null,{status:413});
    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!(file instanceof File) || file.size > 5000000 || !['image/png','image/jpeg','image/webp','image/avif'].includes(file.type)) {
      return NextResponse.json({ error: 'Choose a PNG, JPEG, WebP or AVIF under 5 MB' }, { status: 400 });
    }

    const bytes=Buffer.from(await file.slice(0,16).arrayBuffer());
    const valid = file.type==='image/png' ? bytes.toString('hex').startsWith('89504e470d0a1a0a')
      :file.type==='image/jpeg' ? bytes.toString('hex').startsWith('ffd8ff')
      :file.type==='image/webp' ? bytes.toString('ascii',0,4)==='RIFF' && bytes.toString('ascii',8,12)==='WEBP'
      :bytes.toString('ascii',4,12)==='ftypavif';
    if(!valid)return NextResponse.json({error:'Invalid image data'},{status:400});
    const uploaded = await uploadToImageKit(file, crypto.randomUUID()+'.'+file.type.split('/')[1], '/portfolio/projects');

    return NextResponse.json({ success: true, url: uploaded.url });
  } catch (error: any) {
    console.error('ImageKit upload error:', error);
    return NextResponse.json(
      { error: 'Image upload failed. Ensure ImageKit credentials are set.' },
      { status: 500 }
    );
  }
}

export const POST=observe('/api/admin/upload',handlePost);
