import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const pagePath = path.join(
  process.cwd(),
  'app/[locale]/games/spend-bill-gates-money/page.tsx'
);

describe('Spend Bill Gates Money independent route', () => {
  it('keeps the English search experiment and social titles aligned', async () => {
    const { generateMetadata } = await import(
      '@/app/[locale]/games/spend-bill-gates-money/page'
    );
    const metadata = await generateMetadata({
      params: Promise.resolve({ locale: 'en' }),
    });
    const title = 'Spend Bill Gates’ Money – Can You Spend $100 Billion?';
    expect(metadata.title).toEqual({ absolute: title });
    expect(metadata.openGraph?.title).toBe(title);
    expect(metadata.twitter?.title).toBe(title);
    expect(metadata.description).toContain('Save your scorecard');
    expect(metadata.openGraph?.description).toBe(metadata.description);
    expect(metadata.twitter?.description).toBe(metadata.description);
  });

  it('provides bilingual SEO, structured data, trust copy, and internal discovery', () => {
    expect(existsSync(pagePath)).toBe(true);
    if (!existsSync(pagePath)) return;

    const source = readFileSync(pagePath, 'utf8');

    expect(source).toContain('generateStaticParams');
    expect(source).toContain('generateMetadata');
    expect(source).toContain('SpendBillGatesMoneyGame');
    expect(source).toContain('Pick three different items');
    expect(source).toContain('选三件不同的商品');
    expect(source).not.toContain('三选一');
    expect(source).not.toContain('aggregateRating');
    expect(source).toContain('花光比尔·盖茨的钱 - 亿万富翁模拟器');
    expect(source).toContain('/games/spend-bill-gates-money');
    expect(source).toContain("'@type': 'VideoGame'");
    expect(source).toContain("'@type': 'FAQPage'");
    expect(source).toContain("'@type': 'BreadcrumbList'");
    expect(source).toContain('not affiliated with or endorsed by Bill Gates');
    expect(source).toContain('与比尔·盖茨、微软或任何相关组织无关');
    expect(source).toContain("getLocalizedPath(locale, '/games')");
    expect(source).toContain("href: '/guides/no-download-games'");
    expect(source).toContain('serializeJsonLd');
  });
});
