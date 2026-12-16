import { describe, expect, it } from 'vitest';
import { ladders, checkMove, nextHint, shortestRoute, dailyRound, sharedRound } from '@/lib/games/word-ladder';

describe('word ladder', () => {
  it('has a distinct, completable route for every authored puzzle', () => {
    expect(new Set(ladders.map(({ path }) => `${path[0]}:${path.at(-1)}`)).size).toBe(ladders.length);
    for (const { path } of ladders) {
      const previous: string[] = [path[0]];
      for (const next of path.slice(1)) {
        expect(checkMove(previous, next)).toBe('valid');
        previous.push(next);
      }
      expect(nextHint([path[0]], path.at(-1)!)).toBeTruthy();
    }
  });

  it('handles normalization, illegal changes, unknown words and repeats', () => {
    expect(checkMove(['cold'], ' CORD ')).toBe('valid');
    expect(checkMove(['cold'], 'warm')).toBe('letters');
    expect(checkMove(['cold'], 'colx')).toBe('unknown');
    expect(checkMove(['cold', 'cord'], 'cold')).toBe('repeat');
  });

  it('hints from the player position and avoids already visited words', () => {
    expect(nextHint(['cold', 'cord'], 'warm')).toBe('card');
    expect(nextHint(['warm'], 'warm')).toBeNull();
    expect(nextHint(['cold', 'cord', 'card'], 'cold')).toBeNull();
  });
});


it('supports the original series and checks each shortest replay against its authored route', () => {
  expect(ladders).toHaveLength(48);
  for(const {path} of ladders){
    const route=shortestRoute([path[0]],path.at(-1)!)!;
    expect(route[0]).toEqual(path[0]);
    expect(route.at(-1)).toEqual(path.at(-1));
    expect(route.length).toBeLessThanOrEqual(path.length);
    for(let i=1;i<route.length;i++)expect(checkMove(route.slice(0,i),route[i])).toBe('valid');
  }
  expect(shortestRoute(['cold'],'warm')).toHaveLength(5);
  expect(shortestRoute(['cold','cord','card'],'cold')).toBeNull();
  expect(shortestRoute(['cold','cord','word'],'warm')).toEqual(['word','ward','warm']);
});
it('changes together at UTC midnight, rotates all rounds and rejects invalid friend URLs',()=>{
  const epoch=Date.parse('2026-12-16T00:00:00Z');
  expect(dailyRound(new Date(epoch-1))).not.toBe(dailyRound(new Date(epoch)));
  expect(new Set(ladders.map((_,i)=>dailyRound(new Date(epoch+i*86400000)))).size).toBe(48);
  expect(sharedRound('#ladder-48')).toBe(47);
  for(const hash of ['#ladder-0','#ladder-49','#ladder-1-words','#ladder-01',''])expect(sharedRound(hash)).toBeNull();
});

it('accepts common alternate steps outside the authored solutions',()=>{
  for(const [start,next] of [['mate','make'],['make','take'],['home','some'],['cold','sold'],['sold','sole'],['zero','hero']]){
    expect(checkMove([start],next)).toBe('valid');
  }
});
