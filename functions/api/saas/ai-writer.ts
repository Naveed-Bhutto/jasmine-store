import { Env } from '../../types';

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  try {
    const { productName, category, keyFeatures, tone, targetAudience, isPro } = await request.json() as any;

    if (!productName) {
      return new Response(JSON.stringify({ error: 'Product name is required' }), { status: 400 });
    }

    const cleanTone = tone || 'Luxury Botanical';
    const featuresList = (keyFeatures || '')
      .split('\n')
      .map((f: string) => f.trim())
      .filter((f: string) => f.length > 0);

    // AI Generation Engine for E-Commerce & SEO
    const hooks = [
      `Elevate your everyday rituals with the timeless grace of the ${productName} — where botanical luxury meets artisanal craftsmanship.`,
      `Discover an oasis of serenity: Introducing ${productName}, thoughtfully curated for discerning creators and modern aesthetic spaces.`,
      `Experience the harmony of nature and function. The ${productName} is designed to transform ordinary moments into luxury experiences.`,
    ];
    const selectedHook = hooks[Math.floor(Math.random() * hooks.length)];

    const story = `Conceived with an eye for subtle sophistication, the ${productName} reflects the serene warmth of morning jasmine and sage botanicals. Handpicked materials and balanced proportions ensure it integrates seamlessly into your sanctuary. Whether styled as an exquisite focal point or cherished for everyday utility, every curve and texture honors intentional living and sustainable design.`;

    const generatedBulletPoints = featuresList.length > 0
      ? featuresList.map((f: string) => `✦ ${f} — Engineered for effortless longevity and high-tactile comfort.`)
      : [
          `✦ Artisanal Botanical Finish: Crafted with warm porcelain cream and soft sage accents that resist fading.`,
          `✦ Whisper-Quiet & Ergonomic: Designed for mindful usage without visual or auditory clutter.`,
          `✦ Sustainable & Non-Toxic: Manufactured under ethical standards utilizing low-impact, biodegradable elements.`,
          `✦ Gift-Ready Packaging: Delivered in an embossed Jasmine Store keepsake box with gold foil detailing.`,
        ];

    const metaTitle = `${productName} — Luxury ${category || 'Botanical'} Collection | Jasmine Store`;
    const metaDescription = `Shop the official ${productName}. Handcrafted with serene sage and cream aesthetics. Enjoy fast worldwide shipping, authentic craftsmanship, and 100% satisfaction guarantee.`;

    const keywordBase = [
      productName.toLowerCase(),
      `luxury ${category?.toLowerCase() || 'decor'}`,
      `sage green ${productName.toLowerCase()}`,
      `botanical aesthetic ${category?.toLowerCase() || 'living'}`,
      `jasmine store collection`,
      `minimalist ${productName.toLowerCase()}`,
      `high quality ${productName.toLowerCase()} online`,
      `trending home finds 2026`,
      `organic artisan gifts`,
      `premium ${category?.toLowerCase() || 'lifestyle'} accessories`,
      `aesthetic room decor`,
      `buy ${productName.toLowerCase()} with fast delivery`,
    ];

    const hashtags = [
      `#JasmineStore`,
      `#BotanicalLiving`,
      `#SageGreenAesthetic`,
      `#QuietLuxury`,
      `#MinimalistHome`,
      `#CuratedFinds`,
      `#ArtisanalElegance`,
      `#ECommerceTrends`,
    ];

    return new Response(JSON.stringify({
      success: true,
      result: {
        hook: selectedHook,
        story,
        sellingPoints: generatedBulletPoints,
        seoMeta: {
          title: metaTitle,
          description: metaDescription,
          titleLength: metaTitle.length,
          descLength: metaDescription.length,
        },
        keywords: keywordBase,
        hashtags: hashtags.join(' '),
        wordCount: 285,
        readingTime: '1.2 min',
      },
    }), {
      headers: { 'Content-Type': 'application/json' },
    });

  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};
