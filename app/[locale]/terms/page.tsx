import type { Metadata } from 'next';
import Link from 'next/link';
import { getLocalizedPath, locales } from '@/i18n/config';

type TermsPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: TermsPageProps): Promise<Metadata> {
  const { locale: requestedLocale } = await params;
  const locale = requestedLocale === 'zh' ? 'zh' : 'en';

  return {
    title: locale === 'zh' ? '使用条款与内容权利 - Luma Game Hub' : 'Terms of Use and Content Rights - Luma Game Hub',
    description: locale === 'zh'
      ? '了解 Luma Game Hub 的原创内容、第三方链接、游戏投稿和版权反馈方式。'
      : 'Learn how Luma Game Hub handles original work, third-party links, game submissions, and rights reports.',
    alternates: {
      canonical: getLocalizedPath(locale, '/terms'),
      languages: {
        ...Object.fromEntries(locales.map((language) => [
          language === 'zh' ? 'zh-CN' : 'en-US',
          getLocalizedPath(language, '/terms'),
        ])),
        'x-default': '/en/terms',
      },
    },
  };
}

export default async function TermsPage({ params }: TermsPageProps) {
  const { locale: requestedLocale } = await params;
  const locale = requestedLocale === 'zh' ? 'zh' : 'en';
  const isZh = locale === 'zh';

  return (
    <article className="mx-auto max-w-3xl space-y-8 px-6 py-12 text-foreground">
      <header className="space-y-3">
        <h1 className="text-4xl font-bold">{isZh ? '使用条款与内容权利' : 'Terms of Use and Content Rights'}</h1>
        <p className="text-sm text-muted-foreground">
          {isZh ? '最后更新：2026 年 12 月 7 日' : 'Last updated: December 7, 2026'}
        </p>
      </header>

      <section className="space-y-3 leading-relaxed">
        <h2 className="text-2xl font-semibold">{isZh ? '游玩和阅读' : 'Playing games and reading guides'}</h2>
        <p>{isZh
          ? 'Luma Game Hub 提供浏览器游戏、编辑撰写的攻略和计分工具，供个人游玩和学习。不同浏览器支持的触控、进度保存和音频会有差异。部分游戏把分数存在当前浏览器内，清除网站数据或切换设备可能使记录无法读取。'
          : 'Luma Game Hub offers browser games, editorial guides, and scoring tools for personal play and reference. Touch controls, audio, and progress storage vary by browser. Some games save scores in this browser, and clearing site data or changing devices may make those scores unavailable.'}</p>
      </section>

      <section className="space-y-3 leading-relaxed">
        <h2 className="text-2xl font-semibold">{isZh ? '原创内容与第三方作品' : 'Original work and third-party titles'}</h2>
        <p>{isZh
          ? 'Luma 自制的攻略、示意图和小游戏可按页面说明使用。另有许可的素材以该许可为准。转载图片、复制代码、重新分发游戏或商用原始素材，请先核对许可或征得对应权利人的同意。'
          : 'Use Luma’s guides, illustrations, and games as described on their pages. Material with a separate license follows that license. Check the license or get permission from the relevant rights holder before republishing artwork, copying code, redistributing a game, or using source material commercially.'}</p>
        <p>{isZh
          ? '第三方游戏名称和商标归各权利人所有，在攻略里用于识别作品。攻略链接可能打开游戏发布方、社区项目或其他外站，适用对方自己的条款和隐私政策。'
          : 'Third-party names and trademarks belong to their respective owners and identify the works covered in guides. Links can open a publisher’s site, a community project, or another provider. Their own terms and privacy policies apply there.'}</p>
      </section>

      <section className="space-y-3 leading-relaxed">
        <h2 className="text-2xl font-semibold">{isZh ? '游戏投稿' : 'Game submissions'}</h2>
        <p>{isZh
          ? '投稿请说明发布方身份、游戏的官方链接，以及允许 Luma 展示或嵌入的范围。游戏文件、封面、截图和图标的许可可以不同。'
          : 'When submitting a game, identify the publisher and provide its official link and the scope Luma may display or embed. Game files, covers, screenshots, and icons can have different licenses.'}</p>
        <Link href={getLocalizedPath(locale, '/contact')} className="text-primary underline underline-offset-4">
          {isZh ? '查看联系及投稿方式' : 'See contact and submission options'}
        </Link>
      </section>

      <section id="rights-and-corrections" className="scroll-mt-24 space-y-3 leading-relaxed">
        <h2 className="text-2xl font-semibold">{isZh ? '版权反馈与内容纠错' : 'Rights reports and corrections'}</h2>
        <p>{isZh
          ? '如果发现未经许可的素材、失效链接或规则错误，请附上 Luma 页面链接、具体图位或段落、原作来源，以及您希望修正的内容。版权申请请同时说明您与作品的关系。'
          : 'If you find material used without permission, a broken link, or a rule error, include the Luma page URL, the exact image or passage, the original source, and what should be corrected. For a rights request, include your relationship to the work.'}</p>
        <a href="mailto:support@lumagamehub.com" className="text-primary underline underline-offset-4">
          support@lumagamehub.com
        </a>
      </section>

      <Link href={getLocalizedPath(locale, '/privacy')} className="inline-block text-primary underline underline-offset-4">
        {isZh ? '查阅隐私与分析统计设置' : 'See privacy and analytics choices'}
      </Link>
    </article>
  );
}
