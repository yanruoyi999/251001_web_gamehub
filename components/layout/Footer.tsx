import Link from 'next/link';
import { Gamepad2 } from 'lucide-react';
import { getLocalizedPath } from '@/i18n/config';

interface FooterProps {
  locale: string;
}

export function Footer({ locale }: FooterProps) {
  const isZh = locale === 'zh';
  const localizedPath = (pathname = '') => getLocalizedPath(locale, pathname);
  const contactEmail = 'support@lumagamehub.com';
  const trustLinks = [
    {
      href: localizedPath('/about'),
      label: isZh ? '关于我们的游戏库' : 'About our game library',
    },
    {
      href: localizedPath('/contact'),
      label: isZh ? '举报游戏或申请下架' : 'Report a game or request removal',
    },
    {
      href: localizedPath('/privacy'),
      label: isZh ? '隐私与 Cookie' : 'Privacy & Cookies',
    },
    {
      href: localizedPath('/privacy') + '#analytics-settings',
      label: isZh ? '访问分析设置' : 'Analytics settings',
    },
    {
      href: localizedPath('/terms'),
      label: isZh ? '使用条款与版权' : 'Terms & Content Rights',
    },
  ];

  return (
    <footer data-print-hide className="border-t border-border bg-card">
      <div className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6 md:py-10">
        <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-[1.35fr_1fr_1fr]">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground shadow-sm shadow-primary/20">
                <Gamepad2 className="size-4" aria-hidden="true" />
              </div>
              <span className="text-lg font-bold text-foreground">
                Luma <span className="text-primary">Game Hub</span>
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              {isZh
                ? '发现最好玩的在线小游戏，无需下载，随时畅玩。'
                : 'Discover curated browser games you can play instantly, no downloads required.'}
            </p>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold text-foreground">
              {isZh ? '快速链接' : 'Quick Links'}
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-muted-foreground">
              <li>
                <Link prefetch={false} href={localizedPath()} className="hover:text-primary">
                  {isZh ? '首页' : 'Home'}
                </Link>
              </li>
              <li>
                <Link prefetch={false}
                  href={localizedPath('/games')}
                  className="hover:text-primary"
                >
                  {isZh ? '全部游戏' : 'All Games'}
                </Link>
              </li>
              <li>
                <Link prefetch={false}
                  href={localizedPath('/guides')}
                  className="hover:text-primary"
                >
                  {isZh ? '专题合集' : 'Guides'}
                </Link>
              </li>
              <li>
                <Link prefetch={false}
                  href={localizedPath('/search')}
                  className="hover:text-primary"
                >
                  {isZh ? '搜索游戏' : 'Search Games'}
                </Link>
              </li>
              <li>
                <Link prefetch={false}
                  href={localizedPath('/guides/free-games-no-ads')}
                  className="hover:text-primary"
                >
                  {isZh ? '怎样避开游戏中的干扰' : 'Finding games with fewer interruptions'}
                </Link>
              </li>
              <li>
                <Link prefetch={false}
                  href={localizedPath('/guides/games-to-play-when-bored')}
                  className="hover:text-primary"
                >
                  {isZh ? '无聊时玩什么' : 'Games When Bored'}
                </Link>
              </li>
              <li>
                <Link prefetch={false}
                  href={localizedPath('/about')}
                  className="hover:text-primary"
                >
                  {isZh ? '关于我们' : 'About Us'}
                </Link>
              </li>
              <li>
                <Link prefetch={false}
                  href={localizedPath('/contact')}
                  className="hover:text-primary"
                >
                  {isZh ? '联系我们' : 'Contact Us'}
                </Link>
              </li>
              <li>
                <Link prefetch={false}
                  href={localizedPath('/privacy')}
                  className="hover:text-primary"
                >
                  {isZh ? '隐私政策' : 'Privacy Policy'}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold text-foreground">
              {isZh ? '游戏分类' : 'Categories'}
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link prefetch={false}
                  href={localizedPath('/games/category/action')}
                  className="hover:text-primary"
                >
                  {isZh ? '动作游戏' : 'Action'}
                </Link>
              </li>
              <li>
                <Link prefetch={false}
                  href={localizedPath('/games/category/puzzle')}
                  className="hover:text-primary"
                >
                  {isZh ? '益智游戏' : 'Puzzle'}
                </Link>
              </li>
              <li>
                <Link prefetch={false}
                  href={localizedPath('/games/category/adventure')}
                  className="hover:text-primary"
                >
                  {isZh ? '冒险游戏' : 'Adventure'}
                </Link>
              </li>
              <li>
                <Link prefetch={false}
                  href={localizedPath('/games/category/casual')}
                  className="hover:text-primary"
                >
                  {isZh ? '休闲游戏' : 'Casual'}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold text-foreground">
              {isZh ? '信任与支持' : 'Trust & Support'}
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <a
                  href={`mailto:${contactEmail}`}
                  className="hover:text-primary"
                >
                  {contactEmail}
                </a>
              </li>
              {trustLinks.map(link => (
                <li key={link.href}>
                  <Link prefetch={false} href={link.href} className="hover:text-primary">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-border pt-6 text-center text-xs text-muted-foreground">
          <p>
            {isZh
              ? '© 2026 Luma Game Hub。精选免费浏览器小游戏，无需下载。'
              : '© 2026 Luma Game Hub. Curated free browser games, no downloads required.'}
          </p>
        </div>
      </div>
    </footer>
  );
}
