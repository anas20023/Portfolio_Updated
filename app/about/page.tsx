import { About } from '@/components/about/About';
import { getProfile } from '@/lib/get-profile';
import { getSiteContent } from '@/lib/get-content';

export const metadata = { title: 'About' };
export const revalidate = 60;

export default async function AboutPage() {
  const [profile, { skills, services }] = await Promise.all([getProfile(), getSiteContent()]);
  return <About profile={profile} skills={skills} services={services} />;
}
