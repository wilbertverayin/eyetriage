import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'EyeTriage',
    short_name: 'EyeTriage',
    description: 'Eye triage and referral support for health workers in the Philippines.',
    start_url: '/dashboard',
    display: 'standalone',
    background_color: '#f8f5f0',
    theme_color: '#f8f5f0',
    icons: [
      { src: '/icon-classic.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  };
}
