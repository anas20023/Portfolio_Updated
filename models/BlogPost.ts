import mongoose,{Schema,type Model} from 'mongoose';
import {blogStates,type PostInput} from '@/data/articles';

type Stored = Omit<PostInput,'category'|'tags'|'scheduledAt'> & {
  category:string; tags:string[]; authorId:string; author:string; scheduledAt:Date|null; publishedAt:Date|null;
  createdAt:Date; updatedAt:Date;
};
type Topic = {_id:string; name:string; description:string};
function makeTopic(model:string):Model<Topic>{
  const schema=new Schema<Topic>({
    _id:{type:String,required:true}, name:{type:String,required:true},description:{type:String,default:''},
  });
  return mongoose.models[model] || mongoose.model(model,schema);
}
// Slugs are the unique, immutable topic IDs. Updating the label cannot break a relationship.
export const Category=makeTopic('Category');
export const Tag=makeTopic('Tag');

const schema=new Schema<Stored>({
  title:{type:String,required:true}, slug:{type:String,required:true,unique:true},
  excerpt:String, content:String, coverImage:String, coverAlt:String,
  authorId:{type:String,required:true},author:{type:String,required:true},
  status:{type:String,enum:blogStates,required:true},featured:Boolean,
  seoTitle:String,seoDescription:String,canonicalUrl:String,
  publishedAt:Date, scheduledAt:Date,
  category:{type:String,ref:'Category',required:true},tags:[{type:String,ref:'Tag'}],
  diagram:[{_id:false,label:String,detail:String}],
},{timestamps:true});
schema.index({status:1,publishedAt:-1});
schema.index({status:1,scheduledAt:1});
schema.index({category:1,status:1});
schema.index({tags:1,status:1});
export const BlogPost:Model<Stored>=mongoose.models.BlogPost || mongoose.model('BlogPost',schema);
