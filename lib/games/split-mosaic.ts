export function assemble(rows: string[], cut: number, bits: number) {
  const pieces = [
    rows.map(s => s.slice(0, cut)),
    rows.map(s => s.slice(cut)),
  ].map((part, i) =>
    bits & (1 << i) ? part.reverse().map(s => [...s].reverse().join('')) : part
  );
  if (bits & 4) pieces.reverse();
  return pieces[0].map((s, i) => s + pieces[1][i]);
}
export const puzzles = [
  { grid: ['BABB', 'AAAB'], target: ['AABB', 'BAAB'] },
  { grid: ['BAAA', 'BAAB'], target: ['BAAB', 'BAAA'] },
  { grid: ['ABAA', 'BABA'], target: ['BAAA', 'ABAB'] },
  { grid: ['BABB', 'AAAA'], target: ['AAAA', 'BBBA'] },
  { grid: ['BBBA', 'AABA'], target: ['BAAA', 'BABB'] },
  { grid: ['BBAB', 'AAAA'], target: ['AAAB', 'BABA'] },
  { grid: ['ABACC', 'CBBAC'], target: ['CBACC', 'ABBAC'] },
  { grid: ['CCABA', 'BABCB'], target: ['CCABB', 'BABCA'] },
  { grid: ['BAAAC', 'CAAAC'], target: ['AACBA', 'AACCA'] },
  { grid: ['ABABC', 'CBCAA'], target: ['BCAAC', 'BACBA'] },
  { grid: ['BBBCA', 'ACCBA'], target: ['CACCA', 'BABBB'] },
  { grid: ['BCBCA', 'BACBC'], target: ['CBCBC', 'ABACB'] },
  {
    grid: ['CBCCDB', 'DDADDD', 'BDAACA'],
    target: ['CAADBB', 'DDADDD', 'DCCBCA'],
  },
  {
    grid: ['ACABAA', 'BABDBC', 'AAACAD'],
    target: ['ACABAD', 'BABDBC', 'AAACAA'],
  },
  {
    grid: ['CDAADD', 'ACABAD', 'ACAACC'],
    target: ['DDCDAA', 'ADACAB', 'CCACAA'],
  },
  {
    grid: ['DCBBDA', 'ACDDCD', 'BDDDDC'],
    target: ['DDDBCD', 'DDCADC', 'BBCDAD'],
  },
  {
    grid: ['BDDDBD', 'CCDDBD', 'CCCDAC'],
    target: ['DADCCC', 'DBDDCC', 'CBDDDB'],
  },
  {
    grid: ['CCDCAB', 'BDDCCB', 'ADCCAB'],
    target: ['BACCDC', 'BCCDDB', 'BACDCA'],
  },
  {
    grid: ['DCCDACD', 'DDABABA', 'ABDDBDC'],
    target: ['BDDBACD', 'ABADDBA', 'ADCCDDC'],
  },
  {
    grid: ['DDDADDA', 'BBCBBAC', 'DDDBADB'],
    target: ['DDDABDA', 'BBCBCAB', 'DDDBADD'],
  },
  {
    grid: ['CACBACB', 'DBBAADD', 'DBAAAAB'],
    target: ['CBCACBA', 'DDDBBAA', 'ABDBAAA'],
  },
  {
    grid: ['DBCAADC', 'CABDABA', 'AACDBCA'],
    target: ['CAAACBD', 'BACABAD', 'CBDCDAA'],
  },
  {
    grid: ['BCCDBDA', 'AAACBCD', 'BBDBCDC'],
    target: ['DACBDBB', 'CDBCAAA', 'DCBDCCB'],
  },
  {
    grid: ['ABDCDAA', 'BDBDDAA', 'CBACDCB'],
    target: ['BCABDCD', 'AABDBDD', 'AACBACD'],
  },
];
