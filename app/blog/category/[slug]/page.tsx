import {Topic,topic} from '../../Topic';
import {getPublished} from '@/lib/blog';

type Props={params:Promise<{slug:string}>};
export const dynamic='force-static';
export const dynamicParams=true;
export const revalidate=300;
export async function generateStaticParams(){
  const slugs=(await getPublished()).flatMap(a=>a.categorySlug);
  return [...new Set(slugs)].map(slug=>({slug}));
}
export async function generateMetadata({params}:Props){
  const {slug}=await params;
  const {title}=await topic('category',slug);
  return {title,description:'Technical writing on '+title,alternates:{canonical:'/blog/category/'+slug}};
}
export default async function Page({params}:Props){
  return <Topic kind="category" slug={(await params).slug}/>;
}
