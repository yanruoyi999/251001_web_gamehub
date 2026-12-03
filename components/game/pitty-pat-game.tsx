'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { trackInteraction } from '@/lib/analytics/events';
import { pittyPatLessons } from '@/lib/games/pitty-pat-lessons';
import {
  cardId, chooseBotMove, dealRound, isRetained, legalMoves, playMove,
  type Card, type Move, type Round, type Seat,
} from '@/lib/games/pitty-pat';

const symbols = { clubs: '♣', diamonds: '♦', hearts: '♥', spades: '♠' };
const rankNames: Record<string, string> = { A: 'ace', J: 'jack', Q: 'queen', K: 'king' };

function cardName(card: Card) {
  return `${rankNames[card.rank] ?? card.rank} of ${card.suit}`;
}

function CardFace({ card }: { card: Card }) {
  const red = card.suit === 'hearts' || card.suit === 'diamonds';
  return (
    <span className={red ? 'text-red-700' : 'text-slate-950'} aria-hidden="true">
      {card.rank}{symbols[card.suit]}
    </span>
  );
}

function description(round: Round) {
  if (round.phase === 'won') return round.seat === 0 ? 'You won the round.' : 'The bot won the round.';
  if (round.phase === 'drawn') return 'The round is blocked. Deal a new hand to try again.';
  if (round.seat === 1) return `Bot’s turn. The table shows ${cardName(round.up)}.`;
  if (round.phase === 'discard') return 'Your match is on the table. Choose a card to discard.';
  const first = legalMoves(round)[0];
  const up = `The table shows ${cardName(round.up)}.`;
  if (first?.type === 'flip') return `Your turn. ${up} You have no match. Flip one stock card.`;
  if (first?.type === 'pass') return `${up} You still have no match. Pass your turn.`;
  return `Your turn. ${up} Play a matching rank.`;
}

function recordEvent(name: string, properties: Record<string, string | number>) {
  trackInteraction(name, { game_slug: 'pitty_pat', ...properties }, { waitForInitialization: true });
}

function recordMove(before: Round, after: Round, move: Move) {
  const properties = { player_count: 2, turn_index: before.turn };
  if (before.seat === 0) {
    if (move.type === 'flip') recordEvent('card_draw', properties);
    if (move.type === 'match') recordEvent('pair_play', properties);
    if (move.type === 'pass' || move.type === 'discard') recordEvent('turn_end', { ...properties, action: move.type });
  }
  if (after.phase === 'won' || after.phase === 'drawn') {
    const outcome = after.phase === 'drawn' ? 'draw' : after.seat === 0 ? 'player_win' : 'bot_win';
    recordEvent('round_finish', { ...properties, outcome });
    if (outcome !== 'draw') recordEvent('round_win', { ...properties, outcome });
  }
}

export function PittyPatGame() {
  const [round, setRound] = useState<Round | null>(null);
  const liveRound = useRef<Round | null>(null);
  const status = useRef<HTMLParagraphElement>(null);

  function startRound() {
    const previous = liveRound.current;
    if (previous && previous.phase !== 'won' && previous.phase !== 'drawn') return;
    const next = dealRound();
    liveRound.current = next;
    setRound(next);
    if (previous) recordEvent('new_round', { player_count: 2 });
    recordEvent('game_start', { player_count: 2 });
    status.current?.focus();
  }

  function apply(current: Round, seat: Seat, move: Move) {
    if (liveRound.current !== current) return;
    const next = playMove(current, seat, move);
    if (next === current) return;
    liveRound.current = next;
    setRound(next);
    recordMove(current, next, move);
    if (seat === 0) status.current?.focus();
  }

  useEffect(() => {
    if (!round || round.seat !== 1) return;
    const move = chooseBotMove(round);
    if (!move) return;
    const timer = window.setTimeout(() => apply(round, 1, move), 380);
    return () => window.clearTimeout(timer);
  }, [round]);

  const moves = round?.seat === 0 ? legalMoves(round) : [];
  const pileMove = moves.find(move => move.type === 'flip' || move.type === 'pass');
  const finished = round?.phase === 'won' || round?.phase === 'drawn';

  return (
    <section className="mt-8 rounded-2xl border border-border bg-card px-4 py-5 sm:p-6" aria-labelledby="pitty-table" data-clarity-mask="true">
      <h2 id="pitty-table" className="text-2xl font-semibold">Play against the bot</h2>
      <p ref={status} tabIndex={-1} className="mt-2 text-sm leading-relaxed text-muted-foreground" role="status">
        {round ? description(round) : 'Five cards each. Match the table card by rank to shed your cards.'}
      </p>
      {!round && <Button className="mt-4 min-h-11" onClick={startRound}>Start a round</Button>}
      {round && (
        <>
          <p className="mt-4 text-sm">Turn {round.turn} · Bot has {round.hands[1].length} cards</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <div className="rounded-lg border border-border px-3 py-2">
              <span className="mr-2 text-xs text-muted-foreground">Table</span>
              <span className="rounded bg-white px-2 py-1 font-semibold" aria-label={cardName(round.up)}>
                <CardFace card={round.up} />
              </span>
            </div>
            <p className="text-sm text-muted-foreground">Stock {round.stock.length}</p>
            {pileMove && (
              <Button variant="outline" className="min-h-11" onClick={() => apply(round, 0, pileMove)}>
                {pileMove.type === 'flip' ? 'Flip stock' : 'Pass turn'}
              </Button>
            )}
          </div>
          <h3 className="mt-5 font-semibold">Your hand</h3>
          <ul className="mt-2 flex flex-wrap gap-2" aria-label="Cards in your hand">
            {round.hands[0].map(card => {
              const move = moves.find(candidate => 'card' in candidate && candidate.card === card);
              const retained = isRetained(round, 0, card);
              const action = round.phase === 'discard' ? 'Discard' : 'Match with';
              return (
                <li key={cardId(card)}>
                  <button
                    type="button"
                    className="min-h-14 min-w-[46px] rounded-lg border-2 border-primary bg-white px-2 text-lg font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:border-slate-300"
                    disabled={!move}
                    aria-label={`${move ? action + ' ' : ''}${cardName(card)}${retained ? ', retained pair' : ''}`}
                    onClick={() => { if (move) apply(round, 0, move); }}
                  >
                    <CardFace card={card} />
                    {retained && <span className="block text-[10px] leading-tight text-slate-700">Pair</span>}
                  </button>
                </li>
              );
            })}
          </ul>
          {finished && <Button className="mt-5 min-h-11" onClick={startRound}>Deal another round</Button>}
        </>
      )}
    </section>
  );
}

export function PittyPatLessons() {
  const [lessonIndex, setLessonIndex] = useState(-1);
  const [answers, setAnswers] = useState<number[]>([]);
  const lessonProgress = useRef({ lessonIndex: -1, answers: [] as number[] });
  const lessonStatus = useRef<HTMLParagraphElement>(null);

  function startLesson(index: number) {
    if (lessonProgress.current.lessonIndex >= index) return;
    lessonProgress.current = { lessonIndex: index, answers: [] };
    setLessonIndex(index);
    setAnswers([]);
    recordEvent('tutorial_step_view', { lesson_hand: index + 1, lesson_step: 1 });
    lessonStatus.current?.focus();
  }

  function answer(index: number, stepIndex: number, option: number) {
    const progress = lessonProgress.current;
    if (progress.lessonIndex !== index || progress.answers.length !== stepIndex) return;
    const activeLesson = pittyPatLessons[index];
    const correct = option === activeLesson.steps[stepIndex].correct;
    const selected = [...progress.answers, option];
    lessonProgress.current = { lessonIndex: index, answers: selected };
    setAnswers(selected);
    recordEvent('tutorial_answer', {
      lesson_hand: index + 1, lesson_step: stepIndex + 1, outcome: correct ? 'correct' : 'incorrect',
    });
    if (selected.length < activeLesson.steps.length) {
      recordEvent('tutorial_step_view', {
        lesson_hand: index + 1, lesson_step: selected.length + 1,
      });
    } else if (index === 1) {
      const passed = activeLesson.steps.every((step, i) => step.correct === selected[i]);
      recordEvent('tutorial_finish', { outcome: passed ? 'independent_pass' : 'independent_retry_needed' });
    }
    lessonStatus.current?.focus();
  }

  const current = pittyPatLessons[lessonIndex];
  const stepIndex = answers.length;
  const complete = current && stepIndex === current.steps.length;
  const step = current?.steps[stepIndex];

  return (
    <section className="mt-12" aria-labelledby="pitty-practice" data-clarity-mask="true">
      <h2 className="text-2xl font-semibold" id="pitty-practice">Practice with two hands</h2>
      <p ref={lessonStatus} tabIndex={-1} className="mt-2 text-muted-foreground" role="status">
        {current ? `${current.title}${complete ? ' · Complete' : ` · Question ${stepIndex + 1}`}`
          : 'Learn with feedback, then try a new hand. The second hand reveals its answers after both choices.'}
      </p>
      {lessonIndex === -1 && <Button className="mt-4 min-h-11" variant="outline" onClick={() => startLesson(0)}>Start the first hand</Button>}
      {current && (lessonIndex === 0 || complete) && answers.length > 0 && (
        <ol className="mt-4 space-y-3" aria-label="Answers and explanations">
          {answers.map((choice, i) => {
            const explained = current.steps[i];
            return (
              <li key={explained.question} className="rounded-lg border border-border bg-muted/40 p-3 text-sm">
                <p className="font-semibold">{choice === explained.correct ? 'Correct' : 'Check this decision'} · {explained.question}</p>
                <p className="mt-1">{explained.explanation}</p>
              </li>
            );
          })}
        </ol>
      )}
      {step && (
        <div className="mt-4 rounded-lg border border-border p-4">
          <p className="text-sm leading-relaxed">{step.setup}</p>
          <fieldset className="mt-4 space-y-2">
            <legend className="pb-2 font-semibold">{step.question}</legend>
            {step.options.map((option, i) => (
              <button
                key={option}
                type="button"
                className="block min-h-11 w-full rounded-md border border-border px-3 py-2 text-left text-sm hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                onClick={() => answer(lessonIndex, stepIndex, i)}
              >
                {option}
              </button>
            ))}
          </fieldset>
        </div>
      )}
      {lessonIndex === 0 && complete && (
        <Button className="mt-4 min-h-11" variant="outline" onClick={() => startLesson(1)}>Start the second hand</Button>
      )}
    </section>
  );
}
