import mongoose, { Schema, type Model } from 'mongoose';
import { connectDB } from '@/lib/db';
import type { Metric } from './metrics';

const schema = new Schema<Metric>({
  time: { type: Date, required: true, expires: 90*86400 },
  event: { type: String, required: true },
  path: String, visitor: String, session: String, slug: String, value: Number,
  id: { type: String, unique: true, sparse: true },
  referrer: String, device: String, country: String, browser: String,
  status: Number, inputTokens: Number, outputTokens: Number, estimatedUsd: Number,
}, {versionKey:false});
schema.index({ event: 1, time: -1 });
export const Metrics: Model<Metric> = mongoose.models.PortfolioMetric || mongoose.model('PortfolioMetric',schema);

export const metricsEnabled = () => process.env.NODE_ENV === 'production' && process.env.NEXT_PHASE !== 'phase-production-build' &&
  process.env.METRICS_ENABLED === 'true' && Boolean(process.env.MONGODB_URI);

export async function record(metric: Omit<Metric, 'time'>) {
  if (!metricsEnabled()) return;
  await connectDB();
  try {
    await Metrics.create({ ...metric, time:new Date() });
  } catch (err) {
    if ((err as { code?: number }).code !== 11000) throw err;
  }
}

export async function affiliateClicks(from: Date, to: Date): Promise<{slug:string;count:number}[]> {
  if (!metricsEnabled()) return [];
  await connectDB();
  return Metrics.aggregate([
    { $match:{ event:'affiliate_link_click',slug:{$type:'string'},time:{$gte:from,$lt:to} } },
    { $group:{_id:'$slug', count:{$sum:1}} },
    { $project:{_id:0,slug:'$_id',count:1} },
  ]).option({maxTimeMS:4000});
}
