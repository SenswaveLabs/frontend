import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/account/', '/legal/app/'],
      },
    ],
    sitemap: 'https://senswave.net/sitemap.xml',
  };
}
