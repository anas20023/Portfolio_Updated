import {timingSafeEqual} from 'node:crypto';
import {connectDB} from '@/lib/db';
import {BlogPost} from '@/models/BlogPost';
import {invalidateBlog} from '@/lib/blog';
import {observe} from '@/lib/observe';

async function publish(req:Request){
  const secret=process.env.CRON_SECRET;
  const provided=Buffer.from(req.headers.get('authorization')||'');
  const expected=Buffer.from('Bearer '+secret);
  if(!secret||secret.length<32||provided.length!==expected.length||!timingSafeEqual(provided,expected)){
    return new Response(null,{status:401});
  }
  let published=0;
  try{
    await connectDB();
    const now=new Date();
    for(;published<50;published++){
      const article=await BlogPost.findOneAndUpdate(
        {status:'SCHEDULED',scheduledAt:{$ne:null,$lte:now}},
        {$set:{status:'PUBLISHED',publishedAt:now,scheduledAt:null}},
        {sort:{scheduledAt:1},returnDocument:'after'},
      ).lean();
      if(!article)break;
      invalidateBlog(article);
    }
    return Response.json({published});
  }catch{
    console.error('Scheduled publication failed',{published});
    return Response.json({published,error:'Publication interrupted. Retry this job.'},{status:503});
  }
}
export const POST=observe('/api/cron/publish',publish);
