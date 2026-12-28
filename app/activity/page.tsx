import { ActivityDashboard } from '@/components/dashboard/Activity';

export const metadata = { title: 'Developer activity' };

export default function ActivityPage() {
  return (
    <div className="wrap page">
      <h1>Developer activity</h1>
      <ActivityDashboard />
    </div>
  );
}
