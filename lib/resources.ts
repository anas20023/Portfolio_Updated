import { connectDB } from '@/lib/db';
import { AffiliateModel } from '@/models/Affiliate';
import { affiliateInput, type Resource } from '@/lib/commerce';

export async function readResources(article?:string): Promise<Resource[]> {
  await connectDB();
  const rows = await AffiliateModel.find(article === undefined ? {} : {active:true, article})
    .select('name provider url description article active').sort({updatedAt:-1}).lean();
  return rows.map(({_id,...row}) => ({id:String(_id), ...affiliateInput.parse(row)}));
}
