import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { checkAdmin } from '@/lib/owner';
import { connectDB } from '@/lib/db';
import { affiliateInput } from '@/lib/commerce';
import { AffiliateModel } from '@/models/Affiliate';
import { observe } from '@/lib/observe';

const identifier = z.string().regex(/^[a-f\d]{24}$/);
const edit = affiliateInput.extend({ id: identifier.optional() });
const remove = z.object({id:identifier}).strict();

async function mutate(req:Request){
  if(!await checkAdmin()) return new Response(null,{status:401});
  if(!req.headers.get('content-type')?.startsWith('application/json')) return new Response(null,{status:415});
  const raw = await req.json().catch(()=>null);
  const result = req.method==='DELETE' ? remove.safeParse(raw) : edit.safeParse(raw);
  if(!result.success) return Response.json({error:result.error.issues[0].message},{status:400});
  const {id,...fields}=result.data;
  await connectDB();
  let previous;
  if(id){
    previous = req.method==='DELETE'
      ? await AffiliateModel.findByIdAndDelete(id)
      : await AffiliateModel.findByIdAndUpdate(id,{$set:fields},{runValidators:true,returnDocument:'before'});
    if(!previous) return Response.json({error:'This link no longer exists.'},{status:404});
  } else {
    await AffiliateModel.create(fields);
  }
  revalidatePath('/resources');
  if(previous?.article) revalidatePath('/blog/'+previous.article);
  if('article' in fields && fields.article) revalidatePath('/blog/'+fields.article);
  return Response.json({success:true},{headers:{'Cache-Control':'private, no-store'}});
}
export const POST = observe('/api/admin/affiliate',mutate);
export const DELETE = observe('/api/admin/affiliate',mutate);
