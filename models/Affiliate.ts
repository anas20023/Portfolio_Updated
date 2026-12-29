import { Schema, model, models, type Model } from 'mongoose';
import type { Affiliate } from '@/lib/commerce';

const schema = new Schema<Affiliate>({
  name: { type: String, required: true },
  provider: { type: String, required: true },
  url: { type: String, required: true },
  description: { type: String, required: true },
  article: { type: String, default: '' },
  active: { type: Boolean, default: false },
}, { timestamps: true });
schema.index({active: 1, article: 1});
export const AffiliateModel: Model<Affiliate> = models.Affiliate ?? model('Affiliate', schema);
