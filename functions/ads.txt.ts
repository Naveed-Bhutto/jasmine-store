import { Env } from './types';

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { env } = context;
  const pubId = env.ADSENSE_PUB_ID || 'ca-pub-1234567890123456';
  // Standard Google AdSense ads.txt format
  const content = `google.com, ${pubId}, DIRECT, f08c47e02334ad48\n`;

  return new Response(content, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
    },
  });
};
