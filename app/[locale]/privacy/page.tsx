import { AnalyticsChoice } from '@/components/analytics/AnalyticsChoice';
import { buildLanguageAlternates } from '@/lib/seo';
import { Metadata } from 'next';
import { PageCountPreference } from '@/components/analytics/PvuvPageCount';
import Link from 'next/link';

import { getLocalizedPath } from '@/i18n/config';

interface PrivacyPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PrivacyPageProps): Promise<Metadata> {
  const { locale: localeParam } = await params;
  const locale = localeParam === 'zh' ? 'zh' : 'en';
  const isZh = locale === 'zh';
  return {
    title: isZh ? '隐私政策 - Luma Game Hub' : 'Privacy Policy - Luma Game Hub',
    description: isZh
      ? '了解 Luma Game Hub 如何收集、使用和保护个人信息、分析数据与广告 Cookie。'
      : 'Learn how Luma Game Hub collects, uses, and protects personal information, analytics data, and advertising cookies.',
    alternates: {
      canonical: getLocalizedPath(locale, '/privacy'),
      languages: buildLanguageAlternates('/privacy'),
    },
  };
}

export default async function PrivacyPage({ params }: PrivacyPageProps) {
  const { locale } = await params;
  const isZh = locale === 'zh';

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="mb-8 text-4xl font-bold text-gray-900">
        {isZh ? '隐私政策' : 'Privacy Policy'}
      </h1>

      <div className="prose prose-indigo max-w-none">
        <p className="text-sm text-gray-500">
          {isZh ? '最后更新：2026年12月16日' : 'Last updated: December 16, 2026'}
        </p>

        <AnalyticsChoice isZh={isZh} />
        <section className="mt-8 space-y-3" id="page-counts">
          <h2 className="text-2xl font-semibold">{isZh ? '可选页面访问统计' : 'Optional page counts'}</h2>
          <p>{isZh
            ? '如果您尚未选择，我们会使用处理本次访问的托管服务商（主要为 Cloudflare，备用为 Vercel）根据 IP 地址推断的国家或地区。识别为美国、中国香港、日本、澳大利亚、新西兰或印度（印度仅限 UTC 2027 年 5 月 1 日前）的访问默认开启统计，其余地区及无法识别地区的访问默认关闭。您可以随时在下方更改设置。'
            : 'If you have not made a choice, we use the country or region estimated from your IP address by the hosting provider serving your visit (Cloudflare, or Vercel when backup hosting is used). Page counts are on by default for visits identified as coming from the United States, Hong Kong, Japan, Australia, New Zealand or India (India only before May 1, 2027 UTC) and off by default for other or unknown locations. You can change your setting below at any time.'}</p>
          <p>{isZh
            ? '开启后，选定的公开页面会将页面地址和保存在浏览器中的两个随机标识发送给 PVUV.ai。访客标识有效期为 30 天；若连续 30 分钟没有统计到新页面，会话标识到期。过期标识会在下次统计页面时替换。带查询参数或锚点的页面会跳过。PVUV.ai 会收到 IP 地址与浏览器请求头，以估算地区和评估流量质量；它还可根据 TLS/HTTP 连接特征计算带密钥的哈希值。关闭此设置会在此浏览器中保存您的选择，并清除这两个本地标识。开启「请勿跟踪」或全球隐私控制信号也会停止统计。'
            : 'When counting is on, selected public pages send PVUV.ai the page address and two random identifiers stored in this browser. The visitor ID expires after 30 days, and the session ID after 30 minutes without a counted page. Expired IDs are replaced on the next counted page. Pages with a query or fragment are skipped. PVUV.ai receives your IP address and browser headers to estimate your location and assess traffic. It can also compute a keyed hash from TLS/HTTP connection details. Turning this off saves your choice in this browser and clears both local IDs. Do Not Track and Global Privacy Control also stop counting.'}</p>
          <p className="mt-2"><a href="https://www.pvuv.ai/privacy" rel="noreferrer" className="underline">{isZh ? 'PVUV.ai 隐私政策' : 'PVUV.ai privacy policy'}</a></p>
          <p>{isZh
            ? '开启页面统计时，A7s 也会收到公开页面的域名、路径和窗口宽度，用于核对浏览量。该统计不使用 Cookie 或持久访客编号，不发送查询参数、片段或来源网址。关闭下方统计会同时停用两项计数。'
            : 'When page counts are on, A7s also receives the public domain, path and window width to compare page views. This counter uses no cookies or persistent visitor ID and excludes queries, fragments and referrers. Turning off page counts below stops both counters.'}</p>
          <PageCountPreference isZh={isZh} />
        </section>

        <section className="mt-8">
          <h2 className="text-2xl font-semibold text-gray-900">
            {isZh ? '1. 信息收集' : '1. Information Collection'}
          </h2>
          <p className="mt-4 text-gray-700">
            {isZh
              ? 'Luma Game Hub 致力于保护用户隐私。我们收集的信息包括：'
              : 'Luma Game Hub is committed to protecting user privacy. The information we collect includes:'}
          </p>
          <ul className="mt-4 list-disc space-y-2 pl-6 text-gray-700">
            <li>
              {isZh
                ? '浏览器类型、设备信息、近似地区、访问时间、引荐来源和页面访问等技术信息。'
                : 'Technical information such as browser type, device information, approximate region, visit time, referral source, and page visits.'}
            </li>
            <li>
              {isZh
                ? '游戏使用数据，例如游玩次数、评分、搜索、语言偏好和页面互动。'
                : 'Game usage data such as play count, ratings, searches, language preference, and page interactions.'}
            </li>
            <li>
              {isZh ? 'Cookie、广告 Cookie 和类似技术收集的信息。' : 'Information collected via cookies, advertising cookies, and similar technologies.'}
            </li>
          </ul>
        </section>

        <section className="mt-8">
          <h2 className="text-2xl font-semibold text-gray-900">
            {isZh ? '2. 信息使用' : '2. Information Use'}
          </h2>
          <p className="mt-4 text-gray-700">
            {isZh ? '我们使用收集的信息用于：' : 'We use the collected information to:'}
          </p>
          <ul className="mt-4 list-disc space-y-2 pl-6 text-gray-700">
            <li>{isZh ? '提供、维护和改进游戏服务。' : 'Provide, maintain, and improve game services.'}</li>
            <li>{isZh ? '分析网站使用情况、游戏热度、加载质量和搜索需求。' : 'Analyze website usage, game popularity, loading quality, and search demand.'}</li>
            <li>{isZh ? '收集反馈并排查游戏加载、搜索和页面体验问题。' : 'Collect feedback and troubleshoot game loading, search, and page experience issues.'}</li>
            <li>{isZh ? '防止欺诈、滥用、机器人请求和安全风险。' : 'Prevent fraud, abuse, bot traffic, and security risks.'}</li>
            <li>{isZh ? '在启用广告时衡量广告表现、控制广告频率并遵守广告平台规则。' : 'Measure ad performance, manage ad frequency, and comply with advertising platform rules when ads are enabled.'}</li>
          </ul>
        </section>

        <section className="mt-8">
          <h2 className="text-2xl font-semibold text-gray-900">
            {isZh ? '3. Cookie 和广告 Cookie' : '3. Cookies and Advertising Cookies'}
          </h2>
          <p className="mt-4 text-gray-700">
            {isZh
              ? '我们使用 Cookie 来改善用户体验、保存偏好、分析访问和支持网站运营。您可以通过浏览器设置管理 Cookie 偏好，但禁用 Cookie 可能影响部分网站功能。'
              : 'We use cookies to improve user experience, save preferences, analyze visits, and support site operations. You can manage cookie preferences through browser settings, but disabling cookies may affect some site functionality.'}
          </p>
          <p className="mt-3 text-gray-700">
            {isZh
              ? 'Google AdSense 需要通过站点审核并完成适用的隐私配置才会启用。启用后，Google 和广告供应商可能使用 Cookie、Web 信标、IP 地址或其他标识符，在浏览器中存取信息，用于展示和衡量广告、限制频次及防止滥用。广告个性化会按照适用的同意要求和您的选择处理。'
              : 'Google AdSense can be enabled after site approval and applicable privacy setup. When enabled, Google and ad vendors may use cookies, web beacons, IP addresses, or other identifiers to store or access information in your browser, serve and measure ads, limit their frequency, and prevent abuse. Personalized advertising is subject to applicable consent requirements and your choices.'}
          </p>
          <p className="mt-3 text-gray-700">
            {isZh
              ? '在允许个性化广告时，Google 和第三方广告供应商可根据您先前访问本站或其他网站的记录投放广告。您可以在 Google 广告中心关闭 Google 广告个性化。页面访问统计由本页上方的「可选页面访问统计」设置单独控制。'
              : 'When ad personalization is allowed, Google and third-party ad vendors may serve ads based on your prior visits to this site or other websites. You can turn off Google ad personalization in My Ad Center. Page counts have their own setting under Optional page counts above.'}
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-6 text-sm text-gray-600">
            <li>
              <a href="https://myadcenter.google.com/" className="text-indigo-600 underline">
                {isZh ? 'Google 广告中心' : 'Google My Ad Center'}
              </a>
            </li>
            <li>
              <a href="https://policies.google.com/technologies/partner-sites" className="text-indigo-600 underline">
                {isZh ? 'Google 如何使用合作网站的数据' : 'How Google uses data from partner sites'}
              </a>
            </li>
          </ul>
          <p className="mt-3 text-sm text-gray-600">
            {isZh ? '了解更多：' : 'Learn more:'}{' '}
            <a
              href="https://www.allaboutcookies.org/"
              target="_blank"
              rel="noopener"
              className="text-indigo-600 hover:text-indigo-500"
            >
              {isZh ? 'All About Cookies 指南' : 'All About Cookies guide'}
            </a>
          </p>
        </section>

        <section className="mt-8">
          <h2 className="text-2xl font-semibold text-gray-900">
            {isZh ? '4. 第三方服务' : '4. Third-Party Services'}
          </h2>
          <p className="mt-4 text-gray-700">
            {isZh ? '我们可能使用以下第三方服务：' : 'We may use the following third-party services:'}
          </p>
          <ul className="mt-4 list-disc space-y-2 pl-6 text-gray-700">
            <li>
              <strong>Cloudflare</strong>:{' '}
              {isZh
                ? '用于主要网站托管、内容分发和安全防护。Cloudflare 处理网络请求，并根据 IP 地址提供近似地区信息。'
                : 'Our primary provider for hosting, content delivery, and security. Cloudflare processes web requests and provides approximate location information based on IP addresses.'}{' '}
              <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener" className="text-indigo-600 hover:text-indigo-500">
                {isZh ? 'Cloudflare 隐私政策' : 'Cloudflare Privacy Policy'}
              </a>
            </li>
            <li>
              <strong>Vercel</strong>:{' '}
              {isZh
                ? '在使用备用托管时，Vercel 处理网络请求，并根据 IP 地址提供近似地区信息。'
                : 'When backup hosting is used, Vercel processes web requests and provides approximate location information based on IP addresses.'}{' '}
              <a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener" className="text-indigo-600 hover:text-indigo-500">
                {isZh ? 'Vercel 隐私政策' : 'Vercel Privacy Policy'}
              </a>
            </li>
            <li>
              <strong>Google Analytics</strong>:{' '}
              {isZh ? '用于网站分析、流量来源、页面访问和基础站内行为衡量' : 'For website analytics, traffic sources, page views, and basic site behavior measurement'} -{' '}
              <a href="https://policies.google.com/privacy" target="_blank" rel="noopener" className="text-indigo-600 hover:text-indigo-500">
                {isZh ? 'Google 隐私政策' : 'Google Privacy Policy'}
              </a>
            </li>
            <li>
              <strong>Google AdSense</strong>:{' '}
              {isZh
                ? '在获得批准并启用后，用于展示、衡量和管理广告。广告数据的使用和可用选择见上方「Cookie 和广告 Cookie」。'
                : 'If approved and enabled, for serving, measuring, and managing ads. See Cookies and Advertising Cookies above for data use and available choices.'} -{' '}
              <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener" className="text-indigo-600 hover:text-indigo-500">
                {isZh ? 'Google 广告技术说明' : 'Google advertising technologies'}
              </a>
            </li>
            <li>
              <strong>Microsoft Clarity</strong>:{' '}
              {isZh
                ? '用于热图和会话回放。启用后允许分析存储，拒绝广告存储。PVUV 浏览量开关不控制 Clarity。'
                : 'For heatmaps and session recordings. When enabled, Clarity allows analytics storage and denies ad storage. The PVUV page count switch does not control Clarity.'} -{' '}
              <a href="https://privacy.microsoft.com/privacystatement" target="_blank" rel="noopener" className="text-indigo-600 hover:text-indigo-500">
                {isZh ? 'Microsoft 隐私声明' : 'Microsoft Privacy Statement'}
              </a>
            </li>
            <li>
              <strong>Typeform</strong>:{' '}
              {isZh ? '用于收集用户反馈、游戏问题报告和开发者提交' : 'For user feedback, game issue reports, and developer submissions'} -{' '}
              <a href="https://www.typeform.com/privacy-policy/" target="_blank" rel="noopener" className="text-indigo-600 hover:text-indigo-500">
                {isZh ? 'Typeform 隐私政策' : 'Typeform Privacy Policy'}
              </a>
            </li>
            <li>
              <strong>Cloudinary</strong>:{' '}
              {isZh ? '用于托管和优化图片资源' : 'For hosting and optimising media assets'} -{' '}
              <a href="https://cloudinary.com/privacy" target="_blank" rel="noopener" className="text-indigo-600 hover:text-indigo-500">
                {isZh ? 'Cloudinary 隐私政策' : 'Cloudinary Privacy Policy'}
              </a>
            </li>
            <li>
              <strong>Upstash Redis</strong>:{' '}
              {isZh
                ? '仅在相关部署配置为使用此服务时，用于缓存和速率限制。'
                : 'Used for caching and rate limiting when a deployment is configured to use this service.'}{' '}
              <a href="https://upstash.com/docs/general/legal/privacy" target="_blank" rel="noopener" className="text-indigo-600 hover:text-indigo-500">
                {isZh ? 'Upstash 隐私政策' : 'Upstash Privacy Policy'}
              </a>
            </li>
          </ul>
        </section>

        <section className="mt-8">
          <h2 className="text-2xl font-semibold text-gray-900">
            {isZh ? '5. 数据安全' : '5. Data Security'}
          </h2>
          <p className="mt-4 text-gray-700">
            {isZh
              ? '我们采取合理的技术和组织措施保护您的信息，但无法保证 100% 安全。请妥善保管您的账户信息。'
              : 'We take reasonable technical and organizational measures to protect your information, but cannot guarantee 100% security. Please keep your account information secure.'}
          </p>
        </section>

        <section className="mt-8">
          <h2 className="text-2xl font-semibold text-gray-900">
            {isZh ? '6. 儿童隐私' : "6. Children's Privacy"}
          </h2>
          <p className="mt-4 text-gray-700">
            {isZh
              ? '我们的服务面向 13 岁及以上用户。我们不会故意收集 13 岁以下儿童的个人信息。'
              : 'Our services are intended for users aged 13 and above. We do not knowingly collect personal information from children under 13.'}
          </p>
        </section>

        <section className="mt-8">
          <h2 className="text-2xl font-semibold text-gray-900">
            {isZh ? '7. 您的权利' : '7. Your Rights'}
          </h2>
          <p className="mt-4 text-gray-700">
            {isZh ? '您有权：' : 'You have the right to:'}
          </p>
          <ul className="mt-4 list-disc space-y-2 pl-6 text-gray-700">
            <li>{isZh ? '访问您的个人信息' : 'Access your personal information'}</li>
            <li>{isZh ? '更正不准确的信息' : 'Correct inaccurate information'}</li>
            <li>{isZh ? '请求删除您的信息' : 'Request deletion of your information'}</li>
            <li>{isZh ? '反对或限制某些数据处理' : 'Object to or restrict certain data processing'}</li>
            <li>{isZh ? '通过浏览器或 Google 账号设置管理广告和 Cookie 偏好' : 'Manage advertising and cookie preferences through browser or Google account settings'}</li>
          </ul>
        </section>

        <section className="mt-8">
          <h2 className="text-2xl font-semibold text-gray-900">
            {isZh ? '8. 政策更新' : '8. Policy Updates'}
          </h2>
          <p className="mt-4 text-gray-700">
            {isZh
              ? '我们可能会不时更新本隐私政策。重大变更将在网站上发布通知。'
              : 'We may update this privacy policy from time to time. Significant changes will be posted on the website.'}
          </p>
        </section>

        <section className="mt-8">
          <h2 className="text-2xl font-semibold text-gray-900">
            {isZh ? '9. 联系我们' : '9. Contact Us'}
          </h2>
          <p className="mt-4 text-gray-700">
            {isZh ? '如有隐私、Cookie 或广告相关问题，请通过以下方式联系我们：' : 'For privacy, cookie, or advertising-related questions, please contact us at:'}
          </p>
          <p className="mt-2 text-gray-700">
            {isZh ? '邮箱' : 'Email'}: <a href="mailto:privacy@lumagamehub.com" className="text-indigo-600 hover:text-indigo-500">privacy@lumagamehub.com</a>
          </p>
        </section>
        <section className="mt-10 rounded-2xl border border-border bg-card p-6">
          <h2 className="text-2xl font-semibold text-foreground">
            {isZh ? '继续浏览 Luma' : 'Continue exploring Luma'}
          </h2>
          <p className="mt-3 text-muted-foreground">
            {isZh
              ? '了解隐私处理方式后，可以继续查看我们的内容审核标准、浏览器游戏目录和联系渠道。'
              : 'After reviewing our privacy practices, continue to our editorial standards, browser-game catalogue, or contact page.'}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href={getLocalizedPath(locale, '/about')} className="rounded-lg border px-4 py-2 text-sm font-medium text-primary hover:bg-primary/10">
              {isZh ? '关于 Luma' : 'About Luma'}
            </Link>
            <Link href={getLocalizedPath(locale, '/games')} className="rounded-lg border px-4 py-2 text-sm font-medium text-primary hover:bg-primary/10">
              {isZh ? '浏览游戏' : 'Browse games'}
            </Link>
            <Link href={getLocalizedPath(locale, '/contact')} className="rounded-lg border px-4 py-2 text-sm font-medium text-primary hover:bg-primary/10">
              {isZh ? '联系我们' : 'Contact us'}
            </Link>
          </div>
        </section>

      </div>
    </div>
  );
}
