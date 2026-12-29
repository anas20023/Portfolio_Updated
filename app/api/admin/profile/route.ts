import { observe } from '@/lib/observe';
import { profileSchema } from '@/lib/validation';
import { checkAdmin } from '@/lib/owner';
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { ProfileModel } from '@/models/Profile';
import { profile as staticProfile } from '@/data/profile';
import { revalidatePath } from 'next/cache';



async function handleGET() {
  try {
    if (!await checkAdmin()) return new Response(null,{status:401});
    await connectDB();
    let doc = await ProfileModel.findOne({}).lean();
    if (!doc) {
      doc = staticProfile as any;
    }
    return NextResponse.json({ success: true, profile: doc });
  } catch (error: any) {
    console.error('Error fetching profile:', error);
    return NextResponse.json({ success: true, profile: staticProfile });
  }
}

async function handlePUT(req: Request) {
  try {
    const session = await checkAdmin();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const parsed = profileSchema.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({error:"Invalid profile fields"},{status:400});
    const data=parsed.data;
    await connectDB();

    const updated = await ProfileModel.findOneAndUpdate(
      {},
      { $set: data },
      { returnDocument: 'after', upsert: true }
    );

    revalidatePath('/', 'layout');
    revalidatePath('/about');
    revalidatePath('/contact');
    return NextResponse.json({ success: true, profile: updated });
  } catch (error: any) {
    console.error('Error updating profile:', error);
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
  }
}

export const GET = observe('/api/admin/profile', handleGET);
export const PUT = observe('/api/admin/profile', handlePUT);
