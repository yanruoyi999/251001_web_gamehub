import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PittyPatGame, PittyPatLessons } from '@/components/game/pitty-pat-game';
import { PITTY_PAT_PATH } from '@/lib/games/pitty-pat';
import { buildAbsoluteUrl } from '@/lib/seo';

type PageProps = { params: Promise<{ locale: string }> };

const title = 'Pitty Pat Card Game: Play Online & Learn the Rules';
const description = 'Play a round of Pitty Pat against a bot, then use two practice hands to learn matching, flipping stock, and winning with a retained pair.';
const canonical = buildAbsoluteUrl(`/en${PITTY_PAT_PATH}`);

export const dynamicParams = false;

export function generateStaticParams() {
  return [{ locale: 'en' }];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  if ((await params).locale !== 'en') notFound();
  return {
    title,
    description,
    robots: { index: true, follow: true },
    alternates: { canonical, languages: {} },
    openGraph: { title, description, url: canonical, type: 'website', locale: 'en-US' },
  };
}

export default async function PittyPatPage({ params }: PageProps) {
  if ((await params).locale !== 'en') notFound();
  return (
    <article className="mx-auto max-w-3xl px-5 py-10 sm:py-14">
      <Link href="/en/games" className="text-sm font-semibold text-primary hover:underline">
        All games
      </Link>
      <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-3 leading-relaxed text-muted-foreground">{description}</p>
      <a href="#pitty-rules" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline">
        How to play
      </a>

      <PittyPatGame />
      <PittyPatLessons />

      <section className="mt-12 border-t border-border pt-8" aria-labelledby="pitty-rules">
        <h2 className="scroll-mt-24 text-2xl font-semibold" id="pitty-rules">How to play Pitty Pat</h2>
        <p className="mt-3 text-muted-foreground">This table uses a two-player Belize-style version. Each player starts with five cards from a standard 52-card deck. You go first.</p>
        <ol className="mt-4 list-decimal space-y-3 pl-5">
          <li><strong>Match the table card.</strong> Play one card with the same rank. Suits do not matter. Only the current player can play.</li>
          <li><strong>Flip if you cannot match.</strong> Turn one stock card face up onto the table and try that new rank. Pass if you still cannot match. The new face-up card stays on the table.</li>
          <li><strong>Discard after a match.</strong> Put a second card onto the table. It can be any rank. The table marks the first pair found in your starting hand and protects it from this free discard while both cards remain. You may still use either card to make a rank match.</li>
          <li><strong>End the round.</strong> You win as soon as your hand is empty or your only cards are your two retained starting cards. This check also happens immediately after a match, before a free discard.</li>
          <li><strong>Recycle the pile.</strong> If the stock is empty, shuffle the older discards and keep the current table card out of that shuffle. The table redeals on request if neither player can match any circulating card, if nothing can be flipped, or if 104 turns pass in a row.</li>
        </ol>
      </section>

      <p className="mt-8 border-t border-border pt-5 text-sm">
        For another card game with rank matching, see the{' '}
        <Link href="/en/guides/crazy-eights-rules" className="font-semibold text-primary hover:underline">
          Crazy Eights rules
        </Link>.
      </p>
    </article>
  );
}
