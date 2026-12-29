import { GoogleAuth } from 'google-auth-library';
import { z } from 'zod';
import type { Group, Row } from './metrics-reports';

const searchResult = z.object({
  rows:z.array(z.object({keys:z.array(z.string()).optional(),clicks:z.number(),impressions:z.number(),ctr:z.number(),position:z.number()})).optional(),
});
const gaResult = z.object({
  rows:z.array(z.object({metricValues:z.array(z.object({value:z.string()}))})).optional(),
});

async function provider(title:string, configured:boolean, read:()=>Promise<Group[]>):Promise<Group[]> {
  if(!configured) return [{title,rows:[['Connection','Not configured']]}];
  try { return await read(); }
  catch { return [{title,rows:[['Connection','Unavailable. Check service account access.']]}]; }
}

export async function googleReports(startDate:string,endDate:string,article:string|null) {
  const { GOOGLE_CLIENT_EMAIL:client_email, GOOGLE_PRIVATE_KEY:key, GOOGLE_ANALYTICS_PROPERTY_ID:property, GOOGLE_SEARCH_CONSOLE_SITE_URL:site }=process.env;
  const siteURL=process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_APP_URL;
  const auth=new GoogleAuth({
    credentials:{client_email,private_key:key?.replace(/\\n/g,'\n')},
    scopes:['https://www.googleapis.com/auth/analytics.readonly','https://www.googleapis.com/auth/webmasters.readonly'],
  });
  async function post(url:string, data:unknown) {
    const access=await auth.getAccessToken();
    if(!access) throw new Error('Authorization unavailable');
    const res=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+access,'Content-Type':'application/json'},body:JSON.stringify(data),redirect:'error',cache:'no-store',signal:AbortSignal.timeout(4500)});
    if(!res.ok) throw new Error('Provider unavailable');
    return res.json();
  }
  const results=await Promise.all([
    provider('Google Analytics',Boolean(client_email&&key&&property&&/^\d+$/.test(property)),async()=>{
      const names=['totalUsers','sessions','screenPageViews','userEngagementDuration','activeUsers'];
      const response=gaResult.parse(await post('https://analyticsdata.googleapis.com/v1beta/properties/'+property+':runReport',{
        dateRanges:[{startDate,endDate}],metrics:names.map(name=>({name})),
        ...(article && { dimensionFilter:{filter:{fieldName:'pagePath',stringFilter:{matchType:'EXACT',value:'/blog/'+article}}} }),
      }));
      const metrics=response.rows?.[0].metricValues;
      return [{title:'GA4 · provider time zone',rows:metrics?names.map((name,i):Row=>[name,metrics[i]?.value??null]):[]}];
    }),
    provider('Google Search Console',Boolean(client_email&&key&&site&&(!article||siteURL)),async()=>{
      const query=async(dimensions:string[])=>searchResult.parse(await post(
        'https://www.googleapis.com/webmasters/v3/sites/'+encodeURIComponent(site!)+'/searchAnalytics/query',{
          startDate,endDate,dimensions,rowLimit:10,
          ...(article&&{dimensionFilterGroups:[{filters:[{dimension:'page',operator:'equals',expression:new URL('/blog/'+article,siteURL).href}]}]}),
        })).rows??[];
      const [totals,keywords,pages]=await Promise.all([query([]),query(['query']),query(['page'])]);
      const first=totals[0];
      return [
        {title:'Search Console · Pacific time',rows:first?[
          ['Clicks',first.clicks],['Impressions',first.impressions],['CTR (%)',Number((100*first.ctr).toFixed(2))],['Average position',Number(first.position.toFixed(2))],
        ] as Row[]:[]},
        {title:'Top queries by clicks',rows:keywords.filter(r=>!r.keys?.[0].includes('@')).map((r):Row=>[r.keys?.[0]??'Unknown',r.clicks])},
        {title:'Top pages by clicks',rows:pages.map((r):Row=>[r.keys?.[0]?.split(/[?#]/)[0]??'Unknown',r.clicks])},
      ];
    }),
  ]);
  return results.flat();
}
