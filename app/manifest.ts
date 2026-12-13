import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'converterdevtools — Free Online Tools',
    short_name: 'converterdevtools',
    description: 'Free online tools for PDF, calculators, SEO, AI writing, image converters and more.',
    start_url: '/',
    display: 'standalone',
    background_color: '#f9f9f5',
    theme_color: '#f9f9f5',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
