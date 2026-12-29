import { observe } from '@/lib/observe';
import { projectSchema, idSchema } from '@/lib/validation';
import { checkAdmin } from '@/lib/owner';
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { ProjectModel } from '@/models/Project';
import { revalidatePath } from 'next/cache';



async function handleGET() {
  try {
    if (!await checkAdmin()) return new Response(null,{status:401});
    await connectDB();
    const projects = await ProjectModel.find({}).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ success: true, projects });
  } catch (error: any) {
    console.error('Error fetching projects:', error);
    return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 });
  }
}

async function handlePOST(req: Request) {
  try {
    const session = await checkAdmin();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const parsed = projectSchema.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({error:"Invalid project fields"},{status:400});
    const data=parsed.data;
    if (!data.slug || !data.title) {
      return NextResponse.json({ error: 'Slug and title are required' }, { status: 400 });
    }

    await connectDB();
    const project = await ProjectModel.create(data);

    revalidatePath('/project');
    revalidatePath('/');
    if (project?.slug) {
      revalidatePath(`/project/${project.slug}`);
    }

    return NextResponse.json({ success: true, project }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating project:', error);
    return NextResponse.json({ error: 'Failed to create project' }, { status: 500 });
  }
}

async function handlePUT(req: Request) {
  try {
    const session = await checkAdmin();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const parsed = projectSchema.partial().extend({id:idSchema}).safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({error:"Invalid project fields"},{status:400});
    const {id,...data}=parsed.data;
    if (!id) {
      return NextResponse.json({ error: 'Project ID is required' }, { status: 400 });
    }

    await connectDB();
    const updated = await ProjectModel.findByIdAndUpdate(id, data, { returnDocument: 'after' });

    revalidatePath('/project');
    revalidatePath('/');
    if (updated?.slug) {
      revalidatePath(`/project/${updated.slug}`);
    }

    return NextResponse.json({ success: true, project: updated });
  } catch (error: any) {
    console.error('Error updating project:', error);
    return NextResponse.json({ error: 'Failed to update project' }, { status: 500 });
  }
}

async function handleDELETE(req: Request) {
  try {
    const session = await checkAdmin();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Project ID is required' }, { status: 400 });
    }

    await connectDB();
    await ProjectModel.findByIdAndDelete(id);

    revalidatePath('/project');
    revalidatePath('/');

    return NextResponse.json({ success: true, message: 'Project deleted' });
  } catch (error: any) {
    console.error('Error deleting project:', error);
    return NextResponse.json({ error: 'Failed to delete project' }, { status: 500 });
  }
}

export const GET = observe('/api/admin/projects', handleGET);
export const POST = observe('/api/admin/projects', handlePOST);
export const PUT = observe('/api/admin/projects', handlePUT);
export const DELETE = observe('/api/admin/projects', handleDELETE);
