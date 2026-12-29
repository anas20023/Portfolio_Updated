import assert from 'node:assert/strict';

const base=process.env.BETTER_AUTH_URL;
const uri=process.env.MONGODB_URI;
if (!/^http:\/\/localhost:\d+$/.test(base||'') ||
    !/^mongodb:\/\/127\.0\.0\.1:\d+\/portfolioqa$/.test(uri||'') ||
    process.env.ADMIN_EMAIL!=='qa@example.invalid' || !process.env.CRON_SECRET) {
  throw Error('Start a dedicated local portfolioqa server as described in docs/TESTING.md');
}
const headers={origin:base,'Content-Type':'application/json'};
const api='/api/admin/blog';
const get=path=>fetch(base+path,{redirect:'manual'});
const send=(path,method,data)=>fetch(base+path,{method,headers,body:JSON.stringify(data),redirect:'error'});
assert.equal((await get('/admin/blog')).status,307);
assert.equal((await get(api)).status,401);
const auth=await send('/api/auth/sign-in/email','POST',{email:process.env.ADMIN_EMAIL,password:process.env.ADMIN_PASSWORD});
assert.equal(auth.status,200);
headers.cookie=auth.headers.getSetCookie().map(v=>v.split(';')[0]).join('; ');
const slug='qa-'+Date.now();
const post={title:'Local test '+slug,slug,excerpt:'An integration check',category:'Testing',tags:['Example'],content:'## Original text'};
async function save(status,changes={}){
  Object.assign(post,{status},changes);
  const res=await send(api,post.id?'PUT':'POST',post);
  assert.ok(res.ok,'Save '+status+' returned '+res.status);
  post.id=(await res.json()).post._id;
}
async function verify(visible){
  const url='/blog/'+slug;
  for(const path of [url,'/blog','/sitemap.xml','/rss.xml']){
    const response=await get(path);
    const text=await response.text();
    if(path===url){
      assert.equal(text.includes(post.title),visible,path);
      if (visible) {
        assert.ok(text.includes(post.content.slice(3)));
        assert.equal((await get(path)).headers.get('x-nextjs-cache'),'HIT');
      }
    }else assert.equal(text.includes(slug),visible,path);
  }
  console.log('Verified',post.status);
}
await save('DRAFT');
await verify(false);
await save('PUBLISHED');
await verify(true);
await save('PUBLISHED',{content:'## Revised text'});
await verify(true);
await save('DRAFT');
await verify(false);
await save('SCHEDULED',{scheduledAt:new Date(Date.now()+2500).toISOString()});
await new Promise(resolve=>setTimeout(resolve,2700));
for(const count of [1,0]){
  const res=await fetch(base+'/api/cron/publish',{method:'POST',headers:{authorization:'Bearer '+process.env.CRON_SECRET},redirect:'error'});
  assert.equal((await res.json()).published,count);
}
post.status='PUBLISHED';
await verify(true);
assert.ok((await send(api+'?id='+post.id,'DELETE')).ok);
post.status='ARCHIVED';
await verify(false);
