import './globals.css';
import type { Metadata } from 'next';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import { ThemeProvider } from 'next-themes';
import { AppShell } from '@/components/layout/AppShell';
import { profile } from '@/data/profile';
import { getProfile } from '@/lib/get-profile';
import { skills } from '@/data/projects';
import { siteConfig } from '@/lib/constants';
import Script from 'next/script';

export const metadata: Metadata = {
  verification: {google: process.env.GOOGLE_SITE_VERIFICATION || undefined},
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${profile.name} — ${profile.title}`,
    template: `%s — ${profile.name}`,
  },
  description: profile.summary,
  keywords: [
    profile.name,
    'Software Engineer',
    'Developer Portfolio',
    'Next.js',
    'React',
    'TypeScript',
    'Full Stack Developer',
    'Competitive Programming',
    ...skills.flatMap((g) => g.items),
  ],
  authors: [{ name: profile.name }],
  creator: profile.name,

  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/',
    title: `${profile.name} — ${profile.title}`,
    description: profile.summary,
    siteName: `${profile.name} — Portfolio`,
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: `${profile.name} — ${profile.title}`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${profile.name} — ${profile.title}`,
    description: profile.summary,
    images: [profile.image],
    creator: '@anas20023',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { name, resumeUrl, availability, email, github, linkedin, location, title } = await getProfile();
  return (

    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable}`}
      suppressHydrationWarning
    >
      <body id="top" data-clarity-mask="true" className="font-sans antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-100 focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-accent-foreground"
          >
            Skip to content
          </a>
          <Script
            id="person-jsonld"
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                '@context': 'https://schema.org',
                '@type': 'Person',
                name: profile.name,
                jobTitle: profile.title,
                description: profile.summary,
                url: siteConfig.url,
                image: profile.image,
                sameAs: [profile.github, profile.linkedin].filter(Boolean),
                knowsAbout: skills.flatMap((g) => g.items),
                address: {
                  '@type': 'PostalAddress',
                  addressLocality: profile.location,
                },
              }),
            }}
          />
          <Script
            id="google-tag-manager"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-PBCW2Z8T');`,
            }}
          />
          <Script
            id="microsoft-clarity"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `(function(c,l,a,r,i,t,y){
  c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
  t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
  y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
})(window, document, "clarity", "script", "100m9trio4v");`,
            }}
          />
          <AppShell info={{availability,email,github,linkedin,location,title}} name={name} resumeUrl={resumeUrl}>{children}</AppShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
