import { StatusDashboard } from '@/components/dashboard/Status';

export const metadata = { title: 'Project status' };

export default function StatusPage() {
  return (
    <div className="wrap page">
      <h1>Project status</h1>
      <StatusDashboard />
    </div>
  );
}
