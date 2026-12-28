import { permanentRedirect } from 'next/navigation';

export default async function LegacyProject({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  permanentRedirect('/project/' + encodeURIComponent(slug));
}
