import {checkAdmin} from '@/lib/owner';
import {connectDB} from '@/lib/db';
import {BlogPost,Category,Tag} from '@/models/BlogPost';
import {invalidateBlog} from '@/lib/blog';
import {postSchema,taxonomySchema,topicSlug} from '@/data/articles';
import {siteConfig} from '@/lib/constants';
import {observe} from '@/lib/observe';

function reply(value:unknown,status=200){
  return Response.json(value,{status,headers:{'Cache-Control':'private, no-store'}});
}
function error(message:string,status=400){return reply({error:message},status)}
function validId(value:unknown):value is string{return typeof value==='string' && /^[a-f0-9]{24}$/i.test(value)}

async function topic(kind:'category'|'tag',name:string){
  const model=kind==='category'?Category:Tag;
  const slug=topicSlug(name);
  await model.updateOne({_id:slug},{$setOnInsert:{name}},{upsert:true});
  return slug;
}

async function handle(req:Request){
  try{
    const owner=await checkAdmin();
    if(!owner)return error('Sign in as the site owner.',401);
    await connectDB();
    if(req.method==='GET'){
      const [posts,categories,tags]=await Promise.all([
        BlogPost.find().sort({updatedAt:-1}).lean(),Category.find().sort({name:1}).lean(),Tag.find().sort({name:1}).lean(),
      ]);
      return reply({posts,categories,tags});
    }
    if(req.method==='DELETE'){
      const id=new URL(req.url).searchParams.get('id');
      if(!validId(id))return error('Invalid post ID.');
      const previous=await BlogPost.findByIdAndUpdate(id,{$set:{status:'ARCHIVED',scheduledAt:null}},{returnDocument:'before'}).lean();
      if(!previous)return error('Unknown article.',404);
      invalidateBlog(previous);
      return reply({success:true});
    }
    if(!req.headers.get('content-type')?.includes('application/json'))return error('JSON required.',415);
    if(Number(req.headers.get('content-length'))>1000000)return error('Post too large.',413);
    const body=await req.json().catch(()=>null);
    if(req.method==='PATCH'){
      const parsed=taxonomySchema.safeParse(body);
      if(!parsed.success)return error(parsed.error.issues[0].message);
      const {kind,name,slug,description}=parsed.data;
      const model=kind==='category'?Category:Tag;
      await model.updateOne({_id:slug},{$set:{name,description}},{upsert:true});
      invalidateBlog();
      return reply({success:true});
    }
    const parsed=postSchema.safeParse(body);
    if(!parsed.success)return error(parsed.error.issues[0].message);
    const data=parsed.data;
    if(req.method==='PUT'&&!validId(body.id))return error('Invalid post ID.');
    const previous=req.method==='PUT'?await BlogPost.findById(body.id).lean():null;
    if(req.method==='PUT'&&!previous)return error('Unknown article.',404);
    const category=await topic('category',data.category);
    const tags=[...new Set(await Promise.all(data.tags.map(t=>topic('tag',t))))];
    const changes={
      ...data,category,tags,authorId:previous?.authorId??owner.user.id,author:previous?.author??siteConfig.name,
      publishedAt:data.status==='PUBLISHED'?previous?.publishedAt??new Date():previous?.publishedAt??null,
      scheduledAt:data.status==='SCHEDULED'?new Date(data.scheduledAt!):null,
    };
    const post=previous
      ?await BlogPost.findByIdAndUpdate(body.id,{$set:changes},{returnDocument:'after',runValidators:true}).lean()
      :(await BlogPost.create(changes)).toObject();
    if(!post)return error('Unknown article.',404);
    invalidateBlog(previous,post);
    return reply({post},previous?200:201);
  }catch(err){
    if(err && typeof err==='object' && 'code' in err && err.code===11000)return error('That slug already exists.',409);
    console.error('Blog operation failed',{method:req.method,reason:err instanceof Error?err.name:'unknown'});
    return error('Blog operation failed. Check the database and try again.',503);
  }
}
export const GET=observe('/api/admin/blog',handle);
export const POST=observe('/api/admin/blog',handle);
export const PUT=observe('/api/admin/blog',handle);
export const PATCH=observe('/api/admin/blog',handle);
export const DELETE=observe('/api/admin/blog',handle);
