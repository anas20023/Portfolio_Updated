import { observe } from '@/lib/observe';
import { checkAdmin } from '@/lib/owner';
import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { connectDB } from '@/lib/db';
import { readSiteContent, type SiteContentData } from '@/lib/get-content';
import { SiteContentModel } from '@/models/SiteContent';

const required = z.string().trim().min(1, 'This field is required.');
const lines = z.array(z.string().trim()).transform(values => values.filter(Boolean));
const schemas = {
  skills: z.array(z.object({ category: required, icon: required.default('Code2'), items: lines })),
  services: z.array(z.object({ title: required, description: required, icon: required.default('Rocket') })),
  education: z.array(z.object({
    institution: required, degree: required, duration: required,
    cgpa: z.string().trim().optional(), highlights: lines,
  })),
  leadership: z.array(z.object({ title: required, role: required, description: required })),
  competitiveProgramming: z.object({ platform: required, solved: required, achievements: lines }),
} satisfies Record<keyof SiteContentData, z.ZodTypeAny>;

async function handleGET() {
  try {
    if (!await checkAdmin()) return new Response(null,{status:401});
    return NextResponse.json({ success: true, content: await readSiteContent() });
  } catch (error) {
    console.error('Error fetching content:', error);
    return NextResponse.json({ error: 'Could not load saved content. Please retry.' }, { status: 503 });
  }
}

async function handlePUT(req: Request) {
  try {
    const session = await checkAdmin();
    if (!session) {
      return NextResponse.json({ error: 'Sign in again to save your changes.' }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    if (typeof body?.section !== 'string' || !Object.hasOwn(schemas, body.section)) {
      return NextResponse.json({ error: 'Unknown content section.' }, { status: 400 });
    }
    const section = body.section as keyof SiteContentData;
    const result = schemas[section].safeParse(body.data);
    if (!result.success) {
      const issue = result.error.issues[0];
      const [index, field] = issue.path;
      const label = typeof index === 'number' ? `Entry ${index + 1}, ${field}` : index || section;
      return NextResponse.json({ error: `${label}: ${issue.message}` }, { status: 400 });
    }

    await connectDB();
    const updated = await SiteContentModel.findOneAndUpdate(
      { key: 'main' },
      { $set: { [section]: result.data }, $addToSet: { savedSections: section } },
      { returnDocument: 'after', upsert: true, runValidators: true, setDefaultsOnInsert: false }
    ).lean();

    revalidatePath('/');
    revalidatePath('/about');
    revalidatePath('/experience');
    return NextResponse.json({ success: true, content: updated });
  } catch (error) {
    console.error('Error updating content:', error);
    return NextResponse.json({ error: 'Could not save this section. Please retry.' }, { status: 500 });
  }
}

export const GET = observe('/api/admin/content', handleGET);
export const PUT = observe('/api/admin/content', handlePUT);
