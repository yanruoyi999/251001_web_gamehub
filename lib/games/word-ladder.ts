export const ladders = [
  { path: ['cold', 'cord', 'card', 'ward', 'warm'] },
  { path: ['head', 'heal', 'teal', 'tell', 'tall', 'tail'] },
  { path: ['mate', 'made', 'mode', 'more'] },
  { path: ['fall', 'fail', 'foil', 'foul', 'soul'] },
  { path: ['soft', 'soot', 'boot', 'boat', 'coat'] },
  { path: ['love', 'live', 'line', 'link', 'pink'] },
  { path: ['sand', 'band', 'bend', 'bead', 'beat', 'boat'] },
  { path: ['fire', 'fine', 'line', 'lane', 'late', 'lake'] },
  { path: ['book', 'boot', 'bolt', 'belt', 'melt'] },
  { path: ['moon', 'moan', 'mean', 'meat', 'seat'] },
  { path: ['hand', 'band', 'bond', 'pond', 'fond'] },
  { path: ['blue', 'glue', 'glum', 'plum', 'plug'] },
  { path: ['dusk', 'dust', 'rust', 'rest', 'best'] },
  { path: ['rose', 'role', 'roll', 'toll', 'tall'] },
  { path: ['pine', 'wine', 'wide', 'wade', 'wave'] },
  { path: ['east', 'fast', 'fest', 'fist', 'fish'] },
  { path: ['gold', 'hold', 'held', 'head', 'lead'] },
  { path: ['bear', 'beat', 'belt', 'bell', 'bull'] },
  { path: ['ring', 'ding', 'dine', 'fine', 'file', 'fill', 'fell', 'bell'] },
  { path: ['gear', 'hear', 'head', 'herd', 'hard', 'hare', 'hate', 'gate'] },
  { path: ['hand', 'band', 'bond', 'fond', 'font', 'foot'] },
  { path: ['bake', 'bare', 'bore', 'core', 'cork', 'cook'] },
  { path: ['lost', 'list', 'lint', 'hint', 'hind', 'find'] },
  { path: ['east', 'fast', 'fest', 'west'] },
  { path: ['word', 'cord', 'card', 'care', 'came', 'game'] },
  { path: ['fire', 'fore', 'core', 'cork', 'cook', 'cool', 'coal'] },
  { path: ['bank', 'bane', 'base', 'bash', 'cash'] },
  { path: ['boat', 'coat', 'coal', 'coil', 'coin', 'chin', 'chip', 'ship'] },
  { path: ['sand', 'band', 'bane', 'bone', 'done', 'dune'] },
  { path: ['duck', 'buck', 'bunk', 'bank', 'band', 'bond', 'pond'] },
  { path: ['cake', 'bake', 'bike', 'bite'] },
  { path: ['wind', 'bind', 'band', 'bald', 'ball', 'call', 'calm'] },
  { path: ['fork', 'cork', 'core', 'care', 'case', 'cash', 'dash', 'dish'] },
  { path: ['desk', 'deck', 'dock', 'lock', 'look', 'book'] },
  { path: ['bite', 'bike', 'bake', 'bare', 'bark'] },
  { path: ['hole', 'hale', 'hall', 'hill'] },
  { path: ['dawn', 'darn', 'dare', 'dire', 'dine', 'dune', 'dunk', 'dusk'] },
  { path: ['goat', 'coat', 'cost', 'cast', 'case', 'came', 'lame', 'lamb'] },
  {
    path: [
      'gate',
      'late',
      'lace',
      'lack',
      'lock',
      'look',
      'loom',
      'doom',
      'door',
    ],
  },
  { path: ['cake', 'cane', 'lane', 'land', 'lend', 'lead', 'leaf', 'loaf'] },
  { path: ['fast', 'fest', 'feat', 'flat', 'flaw', 'flow', 'slow'] },
  { path: ['jump', 'lump', 'lamp', 'lame', 'game', 'gale', 'gall', 'fall'] },
  { path: ['hear', 'head', 'held', 'hold', 'cold', 'cord', 'lord', 'loud'] },
  { path: ['head', 'bead', 'beat', 'boat', 'boot', 'foot'] },
  { path: ['hair', 'hail', 'hall', 'hale', 'hole', 'home', 'come', 'comb'] },
  { path: ['home', 'come', 'core', 'corn', 'torn', 'town'] },
  { path: ['hill', 'hall', 'hale', 'dale'] },
  { path: ['cold', 'hold', 'held', 'head', 'heat'] },
] as const;

const extraWords = [
  'able ache acid acre acts aged ages aide aids aims airs airy akin also alto',
  'amid arch area arms army arts asks atom aunt away axis axle back bags bait',
  'barb barn bass bath beak bean beds been beer bees beet bent bets bill bird',
  'bits bold bomb boom born boss both bout bowl boys brag bran bred brew brim',
  'brow buds bugs bulk bump burn buys cage camp cape carp cars cart cats cave',
  'cell cent chat chew chop city clam clan clap clay clip clot club clue code',
  'colt cone coot cope cosy cove crab cram crew crib crop crow cube cuff cups',
  'curb cure curl cute cuts damp dark dart data date days dead deaf deal dean',
  'dear deep deer dent dial dice diet dime dirt disk dive dogs dole dome dose',
  'dots dove down drag draw drew drip drop drum dual duel dull dump duty earn',
  'ease echo edit eggs else ends envy epic even ever exam exit eyed eyes face',
  'fact fade fair fake fame fang fare farm fate fawn fear feed feel feet felt',
  'fend fern film fizz flag flap flea fled flew flip flop foam fold folk food',
  'fool ford form fort four free frog from fuel full fund fuse gain gang gave',
  'gaze gift gild girl give glad glee glen glow goal golf gone gong good gown',
  'grab gram gray grew grid grim grin grip grit grow gulf gull gulp gust guys',
  'hack half halt hang harm harp hash haul have hawk haze heap heed heel heir',
  'helm help herb here hero hide high hike hire hiss hive hoax holy hone hood',
  'hoof hook hoop hoot hope horn hose host howl huge hulk hull hump hung hunt',
  'hurt hush husk iced idea idle idol inch info into ions iris iron isle itch',
  'jack jade jail java jazz jeep jerk jest jolt judo junk jury just kale keen',
  'keep kelp kept kick kids kiln kilo kind king kiss kite knee knew knit knob',
  'knot know lady lair lark lash lass last lawn laws lazy leak lean leap leek',
  'left legs lens lent less liar lice lick lied life lift like lily limb lime',
  'limp lion lips loam loan lobe loft logo lone long loon loop loot lore lose',
  'loss luck lull lung lure lush lute lynx mace mail main make male mall mane',
  'many maps mare mark mask mass mast math meal meet menu mere mess mice mild',
  'mile milk mill mind mine mint miss mist mock mole mood most move much mule',
  'must mute myth nail name near neat neck need nest nets news next nice nine',
  'node none noon nose note nuts oaks oats obey odds oils omit once only onto',
  'open oral oval oven over owed owns pace pack pact page paid pair pale palm',
  'park part pass past path pave pawn peak pear peas peel peer pest pets pick',
  'pies pike pile pill pins pint pipe plan play plot plus poem poet pole pony',
  'pool poor port pose post pots pour pull punk pure push puts putt quit quiz',
  'race rack rage rail rain rank rant rare rate read real rear reed reef rent',
  'rice rich ride ripe rise risk road roam roar robe rock roof room root rope',
  'rude ruin rule runs rush sack safe sage said sail sake sale salt same sate',
  'save seal seam seed seek seem seen self sell send sent shed shin shoe shop',
  'shot show sick side sign silk sing sink site size skin skis slab slam slew',
  'slim slip slit slot snap snow soak sock soil sold sole some song soon sore',
  'sort soup sour span spin spit spot stab star stay stem step stop stub stun',
  'such suit sung sure surf swan swap swim tack take talk tame tank tape task',
  'team tear tend tent term test text than that them then they thin this thus',
  'tick tide tied ties tile time tiny tips tire toes told tone took tool tops',
  'tore toss tour trap tree trip true tube tuck tune turn twin type unit upon',
  'used user uses vans vast veil vent verb very vest vice view vine void vote',
  'wage wait wake walk wall want warp wart wary wash watt waxy ways weak wean',
  'wear weed week weep weld well went were what when wick wife wild will wing',
  'wink wins wipe wire wise wish with woes woke wolf wood wool wore work worm',
  'worn wrap wren yard yarn yawn year yell yeti yoga yolk your zero zinc zone',
  'zoom',
].join(' ').split(' ');
const words = new Set<string>([
  ...ladders.flatMap(({ path }) => [...path]),
  ...extraWords,
]);

function oneLetterApart(left: string, right: string) {
  return (
    left.length === right.length &&
    [...left].filter((letter, position) => right[position] !== letter)
      .length === 1
  );
}

export function checkMove(path: readonly string[], input: string) {
  const word = input.trim().toLowerCase();
  if (path.includes(word)) return 'repeat';
  if (!oneLetterApart(path.at(-1) ?? '', word)) return 'letters';
  if (!words.has(word)) return 'unknown';
  return 'valid';
}

// Index each word by its four single-letter wildcard patterns.
const neighbors = new Map<string, string[]>();
function patterns(word: string) {
  return Array.from(word, (_, i) => word.slice(0, i) + '*' + word.slice(i + 1));
}
for (const word of words) {
  for (const key of patterns(word)) {
    const bucket = neighbors.get(key) ?? [];
    bucket.push(word);
    neighbors.set(key, bucket);
  }
}

const order = new Map([...words].map((w, i) => [w, i]));
export function shortestRoute(
  path: readonly string[],
  target: string
): string[] | null {
  const current = path.at(-1);
  if (!current || !words.has(current) || !words.has(target)) return null;
  if (current === target) return [current];
  const queue = [[current]];
  const seen = new Set(path);
  for (const route of queue) {
    const choices = patterns(route.at(-1)!).flatMap(
      key => neighbors.get(key) ?? []
    );
    for (const word of choices.sort((a, b) => order.get(a)! - order.get(b)!)) {
      if (seen.has(word)) continue;
      if (word === target) return [...route, word];
      seen.add(word);
      queue.push([...route, word]);
    }
  }
  return null;
}

export function nextHint(path: readonly string[], target: string) {
  return shortestRoute(path, target)?.[1] ?? null;
}

export function dailyRound(now: Date) {
  return Math.floor(now.getTime() / 86400000) % ladders.length;
}

export function sharedRound(hash: string) {
  const match = /^#ladder-([1-9]\d?)$/.exec(hash);
  return match && Number(match[1]) <= ladders.length
    ? Number(match[1]) - 1
    : null;
}
