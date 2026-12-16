import { WithPermission } from '@/components/analytics/AnalyticsChoice';
import { buildLanguageAlternates } from '@/lib/seo';
import { DocumentShell, documentMetadata, documentViewport } from '@/components/layout/document-shell';
import type { Metadata } from 'next';
import { ReactNode } from 'react';
import { IntlProvider } from '@/components/layout/intl-provider';
import { notFound } from 'next/navigation';
import { getMessages, getTranslations, translationTimeZone } from '@/i18n/request';
import {
  getLocalizedPath,
  locales,
  Locale,
} from '@/i18n/config';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ClarityConsent } from '@/components/analytics/ClarityConsent';
import { PvuvPageCount } from '@/components/analytics/PvuvPageCount';
import { TypeformFeedbackButton } from '@/components/feedback/TypeformFeedbackButton';
import { SpendBillGatesMoneyContextLinks } from '@/components/seo/spend-bill-gates-money-context-links';

export const viewport = documentViewport;

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export function generateStaticParams() {
  return locales.map(locale => ({ locale }));
}

export async function generateMetadata({
  params,
}: LocaleLayoutProps): Promise<Metadata> {
  const { locale } = await params;
  const typedLocale = locale as Locale;

  if (!locales.includes(typedLocale)) {
    return {};
  }

  const t = await getTranslations({ locale: typedLocale, namespace: 'home' });
  const canonical = getLocalizedPath(typedLocale);
  const ogLocale = typedLocale === 'zh' ? 'zh-CN' : 'en-US';

  return {
    ...documentMetadata,
    title: { default: t('title'), template: '%s | Luma Game Hub' },
    description: t('description'),
    alternates: {
      canonical,
      languages: buildLanguageAlternates(),
    },
    openGraph: {
      ...documentMetadata.openGraph,
      title: t('title'),
      description: t('description'),
      url: canonical,
      locale: ogLocale,
      alternateLocale: [typedLocale === 'zh' ? 'en-US' : 'zh-CN'],
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;
  const typedLocale = locale as Locale;

  if (!locales.includes(typedLocale)) {
    notFound();
  }

  const messages = await getMessages({ locale: typedLocale });

  return (
    <DocumentShell locale={typedLocale}>
    <IntlProvider
      locale={typedLocale}
      messages={messages}
      timeZone={translationTimeZone}
    >
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <a
          href="#main-content"
          className="sr-only fixed left-4 top-4 z-[60] rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground focus:not-sr-only focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          {typedLocale === 'zh' ? '跳到主要内容' : 'Skip to main content'}
        </a>
        <Header />
        <main id="main-content" className="flex-1">
          {children}
          <PvuvPageCount />
        </main>
        <SpendBillGatesMoneyContextLinks />
        <Footer locale={typedLocale} />
        <WithPermission service="clarity"><ClarityConsent locale={typedLocale} /></WithPermission>
        <TypeformFeedbackButton locale={typedLocale} />
      </div>
    </IntlProvider>
    </DocumentShell>
  );
}
