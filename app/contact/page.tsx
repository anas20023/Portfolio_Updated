import { Contact } from '@/components/contact/Contact';
import { getProfile } from '@/lib/get-profile';

export const metadata = { title: 'Contact' };
export const revalidate = 60;

export default async function ContactPage() {
  const { email, github, linkedin, location } = await getProfile();
  return <Contact email={email} github={github} linkedin={linkedin} location={location} />;
}
