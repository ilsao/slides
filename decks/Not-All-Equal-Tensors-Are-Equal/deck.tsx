import { useMemo, type ReactNode } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { defineDeck, fadeTransition, type SlideRenderProps } from '../../src/presentation';
import './styles.css';

// Numbers come from the paper (mirage.tex and tables/, snapshot of 2026-12-19).

type Page = readonly [id: string, title: string, steps: number];
export const pages: readonly Page[] = [
  ['cover', 'Not All Equal Tensors Are Equal', 1],
  ['background', 'Testing DL libraries', 1],
  ['representation', 'Same values, different representations', 1],
  ['motivation', 'A sign error from representation alone', 1],
  ['challenge', 'Transformations change values', 2],
  ['overview', 'Mirage', 3],
  ['objective', 'Mutation objective', 1],
  ['construction', 'Backward–forward construction', 1],
  ['example', 'A transposed conjugate view', 1],
  ['search', 'Path search', 1],
  ['oracles', 'Two oracles', 2],
  ['setup', 'Setup', 1],
  ['overall', 'Four known defects, two only in gradients', 1],
  ['rq1', 'RQ1. Mutation finds DLPack, at a cost', 1],
  ['rq2', 'RQ2. RO finds two gradient-only defects', 1],
  ['rq3', 'RQ3. More classes, not more defects', 1],
  ['limitations', 'Limitations', 1],
  ['conclusion', 'Takeaways', 1],
  ['backup-cost', 'Backup: cost', 1],
  ['backup-centaur', 'Backup: Centaur’s defect count', 1],
] as const;
const mainCount = pages.findIndex(page => page[0] === 'conclusion') + 1;

function Issue({ n, preview }: { n: number; preview: boolean }) {
  return preview ? <span className="me-issue">#{n}</span>
    : <a className="me-issue" href={`https://github.com/pytorch/pytorch/issues/${n}`} target="_blank" rel="noreferrer">#{n}</a>;
}
function TeX({ math, block = false }: { math: string; block?: boolean }) {
  const html = useMemo(() => katex.renderToString(math, { displayMode: block, throwOnError: false, strict: false }), [math, block]);
  return <span className={block ? 'me-tex me-tex-block' : 'me-tex'} dangerouslySetInnerHTML={{ __html: html }}/>;
}

const A_VALUES = ['1+i', '2+2i', '3+3i', '4+4i', '5+5i', '6+6i'];
const C_VALUES = ['1−i', '4−4i', '2−2i', '5−5i', '3−3i', '6−6i'];
const Z_VALUES = ['1−i', '2−2i', '3−3i', '4−4i', '5−5i', '6−6i'];
const S0 = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6];
const S1 = [1, -1, 4, -4, 2, -2, 5, -5, 3, -3, 6, -6];

function Matrix({ values, cols, mark, small = false }: { values: readonly string[]; cols: number; mark?: number; small?: boolean }) {
  return <div className={small ? 'me-matrix me-matrix-sm' : 'me-matrix'} style={{ gridTemplateColumns: `repeat(${cols}, auto)` }}>
    {values.map((v, i) => <span key={i} data-mark={i === mark || undefined}>{v}</span>)}
  </div>;
}
function Storage({ cells, mark, label }: { cells: readonly number[]; mark: number; label: string }) {
  return <div className="me-storage">
    <span>{label}</span>
    <div>{Array.from({ length: cells.length / 2 }, (_, k) => <span key={k} data-mark={k === mark || undefined}>
      <i>{fmt(cells[2 * k])}</i><i>{fmt(cells[2 * k + 1])}</i></span>)}</div>
  </div>;
}
const fmt = (v: number) => v < 0 ? `−${-v}` : String(v);

function Cover() {
  return <div className="me-cover">
    <h1>Not All Equal Tensors Are Equal</h1>
    <h2>Representation-Aware Fuzzing of Deep Learning Libraries</h2>
    <p className="me-cover-authors">Chen En Lo, Cheng Fu Tu, Shu An Chen</p>
    <p>National Yang Ming Chiao Tung University</p>
  </div>;
}

function Background() {
  return <>
    <div className="me-cols">
      <div><h3>Valid inputs</h3><p>FreeFuzz, TitanFuzz, ACETest, Centaur</p></div>
      <div><h3>Oracles</h3><p>CPU vs. GPU, autodiff modes, equivalent graphs</p></div>
    </div>
    <p className="me-point">Each treats a tensor as its values.</p>
  </>;
}

function Representation() {
  return <div className="me-repr">
    <TeX block math={String.raw`p(\boldsymbol{i}) = o + \sum_{k} i_k\, s_k`}/>
    <div className="me-repr-rows">
      <div className="me-repr-row"><b>A</b><Matrix values={A_VALUES} cols={3} mark={1}/><Storage label="" cells={S0} mark={1}/><span>strides (3, 1)</span></div>
      <div className="me-repr-row"><b>B</b><Matrix values={A_VALUES} cols={3} mark={1}/><Storage label="" cells={S1} mark={2}/><span>strides (1, 2), conj</span></div>
    </div>
  </div>;
}

function Motivation({ preview }: { preview: boolean }) {
  return <>
    <div className="me-flow">
      <span className="me-mono">x</span><span>→</span><code>torch.from_dlpack</code><span>→</span><span className="me-mono">x</span>
      <span className="me-mono">x′ <small>(neg bit)</small></span><span>→</span><code>torch.from_dlpack</code><span>→</span><span className="me-mono me-wrong">−x</span>
    </div>
    <p className="me-point">1,204 of 1,204 elements flipped, on PyTorch 2.7.1 and 2.15.0 (<Issue n={209926} preview={preview}/>).</p>
  </>;
}

function Challenge({ step }: { step: number }) {
  return <div className="me-chal">
    <div className="me-chal-row">
      <Matrix small values={['1', '2', '3', '4', '5', '6']} cols={3}/>
      <span className="me-op">slice</span>
      <Matrix small values={['1', '3', '4', '6']} cols={2}/>
      <p>Values lost</p>
    </div>
    <div className="me-chal-row" data-show={step >= 1}>
      <Matrix small values={['1', '0', '2', '0', '3', '0', '4', '0', '5', '0', '6', '0']} cols={6}/>
      <span className="me-op">slice</span>
      <Matrix small values={['1', '2', '3', '4', '5', '6']} cols={3}/>
      <p>Same values, new strides</p>
    </div>
  </div>;
}

function Node({ x, y, w, h, title, lines = [], dim }: { x: number; y: number; w: number; h: number; title: string; lines?: readonly ReactNode[]; dim?: boolean }) {
  const top = lines.length > 0;
  return <g className="me-node" data-dim={dim || undefined}>
    <rect x={x} y={y} width={w} height={h}/>
    <text x={x + w / 2} y={top ? y + 44 : y + h / 2 + 9} className="me-node-title">{title}</text>
    {lines.map((line, i) => <text key={i} x={x + w / 2} y={y + 86 + i * 34} className="me-node-sub">{line}</text>)}
  </g>;
}
function Overview({ step }: { step: number }) {
  const focus = ['all', 'engine', 'oracle'][step];
  const dim = (g: string) => focus !== 'all' && focus !== g;
  const d = (g: string) => dim(g) || undefined;
  return <svg className="me-arch" viewBox="0 0 1408 560" role="img" aria-label="Mirage architecture">
    <defs><marker id="me-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#1b1f24"/></marker></defs>
    <g className="me-region" data-dim={d('engine')}><rect x={0} y={170} width={790} height={390}/></g>
    <Node x={0} y={0} w={300} h={110} title="Centaur test" dim={dim('input')}/>
    <Node x={420} y={0} w={370} h={110} title="Original run" dim={dim('input')}/>
    <Node x={430} y={230} w={330} h={110} title="State model" dim={dim('engine')}/>
    <Node x={30} y={230} w={330} h={110} title="Path explorer" dim={dim('engine')}/>
    <Node x={30} y={410} w={330} h={110} title="Transform registry" dim={dim('engine')}/>
    <Node x={430} y={410} w={330} h={110} title="Tracker" dim={dim('engine')}/>
    <Node x={880} y={290} w={250} h={180} title="Variant run" lines={['CPU  f(x)', 'CUDA  f(x′)']} dim={dim('oracle')}/>
    <Node x={1190} y={190} w={218} h={280} title="Oracle" lines={['', 'CO', '', 'RO']} dim={dim('oracle')}/>
    <g className="me-edges">
      <path d="M300,55 H418" data-dim={d('input')}/>
      <path d="M600,110 V228" data-dim={d('engine')}/>
      <path d="M430,285 H362" data-dim={d('engine')}/>
      <path d="M195,340 V408" data-dim={d('engine')}/>
      <path d="M360,465 H428" data-dim={d('engine')}/>
      <path d="M760,440 H878" data-dim={d('oracle')}/>
      <path d="M790,55 H1005 V288" data-dim={d('oracle')}/>
      <path d="M1005,55 H1299 V188" data-dim={d('oracle')}/>
      <path d="M1130,380 H1188" data-dim={d('oracle')}/>
      <path className="me-feedback" d="M595,520 V542 H14 V285 H28" data-dim={d('engine')}/>
    </g>
    <g className="me-edge-labels">
      <text x={616} y={176} data-dim={d('engine')}>A</text>
      <text x={211} y={382} data-dim={d('engine')}>path</text>
      <text x={812} y={428} data-dim={d('oracle')}>B</text>
    </g>
  </svg>;
}

function Objective() {
  return <div className="me-objective">
    <TeX block math={String.raw`A \equiv_L B \quad\land\quad \rho(A) \neq \rho(B)`}/>
    <dl className="me-defs">
      <dt><TeX math={String.raw`\equiv_L`}/></dt><dd>same shape, dtype, device and values</dd>
      <dt><TeX math={String.raw`\rho`}/></dt><dd>strides, offset, layout, overlap, lazy bits, autograd</dd>
    </dl>
  </div>;
}

function Construction() {
  const steps = [
    ['Backward', String.raw`X_{i-1} = g_{\tau_i}(X_i)`],
    ['Copy', String.raw`C' = X_0.\mathtt{contiguous()}`],
    ['Forward', String.raw`Z_i = f_{\tau_i}(Z_{i-1})`],
    ['Validate', String.raw`A \equiv_L B,\ \rho(A)\neq\rho(B)`],
  ];
  return <>
    <div className="me-steps">{steps.map(([name, math], i) => <div key={name}>
      <span>{i + 1}</span><b>{name}</b><TeX math={math}/></div>)}</div>
    <p className="me-point">40 transformation types</p>
  </>;
}

function Example() {
  const cols = [
    { name: 'A', values: A_VALUES, c: 3, mark: 1, stride: '(3, 1)', conj: '0', buf: 'S₀' },
    { name: 'C', values: C_VALUES, c: 2, mark: 2, stride: '(1, 3)', conj: '1', buf: 'S₀' },
    { name: 'C′', values: C_VALUES, c: 2, mark: 2, stride: '(2, 1)', conj: '0', buf: 'S₁' },
    { name: 'Z₁', values: Z_VALUES, c: 3, mark: 1, stride: '(1, 2)', conj: '0', buf: 'S₁' },
    { name: 'B', values: A_VALUES, c: 3, mark: 1, stride: '(1, 2)', conj: '1', buf: 'S₁' },
  ];
  const ops = ['conj, transpose', 'contiguous', 'transpose', 'conj'];
  return <>
    <div className="me-example">
      <span/>{cols.map((col, i) => <div key={col.name} className="me-ex-head">
        {i > 0 && <span className="me-ex-op">{ops[i - 1]}</span>}<b>{col.name}</b></div>)}
      <span/>{cols.map(col => <div key={col.name}><Matrix small values={col.values} cols={col.c} mark={col.mark}/></div>)}
      <span className="me-ex-label">strides</span>{cols.map(col => <div key={col.name}>{col.stride}</div>)}
      <span className="me-ex-label">conj</span>{cols.map(col => <div key={col.name}>{col.conj}</div>)}
      <span className="me-ex-label">buffer</span>{cols.map(col => <div key={col.name}>{col.buf}</div>)}
    </div>
    <div className="me-ex-storage">
      <Storage label="S₀" cells={S0} mark={1}/>
      <Storage label="S₁" cells={S1} mark={2}/>
    </div>
  </>;
}

function Search() {
  return <div className="me-search">
    <div>
      <TeX block math={String.raw`\sum_{\ell=1}^{L} \frac{m!}{(m-\ell)!}`}/>
      <p><b>60,880</b> paths for m = 40, L = 3</p>
    </div>
    <table className="me-plain-table">
      <tbody>
        <tr><th>Path</th><td>ordered-pair coverage</td></tr>
        <tr><th>Key</th><td>deduplicate representations</td></tr>
        <tr><th>Class</th><td>bandit reward when new</td></tr>
      </tbody>
    </table>
  </div>;
}

function Oracles({ step }: { step: number }) {
  return <div className="me-oracles">
    <div className="me-pair-grid">
      <span/><b>CPU</b><span/><b>CUDA</b>
      <b>Original</b><div className="me-cell"><TeX math="c_0"/></div><span>CO</span><div className="me-cell"><TeX math="g_0"/></div>
      <span/><span/><span/><span className="me-ro">RO</span>
      <b>Variant</b><div className="me-cell"><TeX math="c_1"/></div><span>CO</span><div className="me-cell me-cell-mark"><TeX math="g_1"/></div>
    </div>
    <div className="me-tol-wrap" data-show={step >= 1}>
      <svg className="me-tol" viewBox="0 0 600 200" role="img" aria-label="g0 and g1 are each within tau of c but 1.5 tau apart">
        <line x1={20} y1={100} x2={580} y2={100} className="me-tol-axis"/>
        <line x1={60} y1={76} x2={60} y2={124} className="me-tol-axis"/><line x1={540} y1={76} x2={540} y2={124} className="me-tol-axis"/>
        <circle cx={120} cy={100} r={10} className="me-tol-g0"/><circle cx={300} cy={100} r={7} className="me-tol-c"/><rect x={470} y={90} width={20} height={20} className="me-tol-g1"/>
        <text x={120} y={62}>g₀</text><text x={300} y={62}>c</text><text x={480} y={62}>g₁</text>
        <text x={60} y={160}>c − τ</text><text x={540} y={160}>c + τ</text>
        <line x1={120} y1={186} x2={480} y2={186} className="me-tol-span"/><text x={300} y={176} className="me-mark-text">1.5τ</text>
      </svg>
      <p>Both CO checks pass. RO flags the pair.</p>
    </div>
  </div>;
}

function Setup() {
  return <div className="me-setup">
    <table className="me-plain-table">
      <tbody>
        <tr><th>Targets</th><td>PyTorch 2.7.1, 2.15.0</td></tr>
        <tr><th>Inputs</th><td>10,428 from 522 APIs</td></tr>
        <tr><th>Search</th><td>≤ 256 paths per tensor, ≤ 5 steps</td></tr>
        <tr><th>Hardware</th><td>16 × H200</td></tr>
      </tbody>
    </table>
    <table className="me-table me-config">
      <thead><tr><th/><th>RM</th><th>CO</th><th>RO</th></tr></thead>
      <tbody>
        <tr><td>Centaur</td><td/><td>●</td><td/></tr>
        <tr><td>Mirage w/o RO</td><td>●</td><td>●</td><td/></tr>
        <tr><td>Mirage w/o CO</td><td>●</td><td/><td>●</td></tr>
        <tr><td>Mirage</td><td>●</td><td>●</td><td>●</td></tr>
      </tbody>
    </table>
  </div>;
}

function Overall({ preview }: { preview: boolean }) {
  const rows = [
    ['CELU cancellation', 'CO', 158314],
    ['DLPack sign loss', 'CO, RO', 209926],
    ['AvgPool2d window shift', 'RO backward', 188344],
    ['logdet transpose', 'RO backward', 204407],
  ] as const;
  return <>
    <div className="me-overall">
      <table className="me-table">
        <thead><tr><th>Defect</th><th>Found by</th><th>Issue</th></tr></thead>
        <tbody>{rows.map(([name, how, n]) => <tr key={name} data-mark={how === 'RO backward' || undefined}>
          <td>{name}</td><td>{how}</td><td><Issue n={n} preview={preview}/></td></tr>)}</tbody>
      </table>
      <table className="me-table">
        <thead><tr><th/><th className="num">2.7.1</th><th className="num">2.15.0</th></tr></thead>
        <tbody>{[['Centaur', 1, 0], ['w/o RO', 2, 1], ['w/o CO', 3, 2], ['Mirage', 4, 2]].map(([k, a, b]) =>
          <tr key={k}><td>{k}</td><td className="num">{a}</td><td className="num">{b}</td></tr>)}</tbody>
      </table>
    </div>
    <p className="me-point">All four were reported before. No new defects confirmed.</p>
  </>;
}

function Rq1() {
  return <>
    <table className="me-table me-rq1">
      <thead><tr><th>Equal CO budget</th><th>2.7.1</th><th>2.15.0</th></tr></thead>
      <tbody>
        <tr><td>Centaur</td><td>CELU</td><td>none</td></tr>
        <tr><td>Mirage w/o RO</td><td className="me-mark-text">DLPack</td><td className="me-mark-text">DLPack</td></tr>
      </tbody>
    </table>
    <p className="me-point">8,595 mutants take the place of 8,595 original inputs.</p>
  </>;
}

function Rq2({ preview }: { preview: boolean }) {
  return <div className="me-cols">
    <div>
      <h3>logdet <Issue n={204407} preview={preview}/></h3>
      <p>Gradient comes back transposed</p>
      <p className="me-figure">0.185 → <span className="me-mark-text">1.95 × 10⁻¹⁵</span></p>
      <p>max error after transposing it</p>
    </div>
    <div>
      <h3>AvgPool2d <Issue n={188344} preview={preview}/></h3>
      <p>CUDA backward drops the padding offset</p>
      <p className="me-figure me-mark-text">28 / 28</p>
      <p>observations explained</p>
    </div>
  </div>;
}

const strategies = [
  ['Random', 4.7705, 4, 2], ['Greedy', 1.0105, 1, 0], ['Bandit-1', 5.3737, 2, 0], ['Bandit-2', 5.3141, 2, 0],
  ['Bandit-Full', 5.1210, 4, 2], ['Unguided', 5.3489, 4, 2], ['Mirage', 5.3533, 4, 2],
] as const;
function Rq3() {
  const max = 6;
  return <div className="me-chart" role="img" aria-label="New representation classes per tensor and defects found, per search strategy">
    <div className="me-chart-head"><span/><span>New classes per tensor (2.7.1)</span><span className="num">Defects (2.7.1 / 2.15.0)</span></div>
    {strategies.map(([name, classes, b1, b2]) => <div key={name} className="me-bar-row" data-mark={name === 'Bandit-1' || undefined}>
      <span>{name}</span>
      <div className="me-bar-track"><div className="me-bar" style={{ width: `${classes / max * 100}%` }}/>
        <span className="me-bar-value" style={{ left: `${classes / max * 100}%` }}>{classes.toFixed(2)}</span></div>
      <span className="num">{b1} / {b2}</span>
    </div>)}
  </div>;
}

function Limitations() {
  return <ul className="me-list">
    <li>A finite set of constructions; each path is tried once per input</li>
    <li>RO depends on the observation and tolerance chosen per API</li>
    <li>One seed, one library, previously known defects</li>
  </ul>;
}

function Conclusion() {
  return <>
    <ul className="me-list">
      <li>Tensor representation is a testing dimension of its own</li>
      <li>Backward–forward construction changes it without changing values</li>
      <li>Same-device comparison found two defects that cross-device checks missed</li>
    </ul>
    <p className="me-questions">Questions?</p>
  </>;
}

function BackupCost() {
  const rows = [
    ['Variants run', '0', '1,456,829', '0', '1,461,930'],
    ['Device forwards', '20,040', '3,935,929', '20,000', '3,873,718'],
    ['Search (worker-s)', '0', '261,778', '0', '250,244'],
    ['Forwards (worker-s)', '710', '68,024', '3,493', '107,328'],
    ['Gradients (worker-s)', '0', '18,733', '0', '18,532'],
    ['RO checks (worker-s)', '0', '11,679', '0', '11,984'],
  ];
  return <table className="me-table">
    <thead><tr><th/><th className="num">Centaur 2.7.1</th><th className="num">Mirage 2.7.1</th><th className="num">Centaur 2.15.0</th><th className="num">Mirage 2.15.0</th></tr></thead>
    <tbody>{rows.map(([k, ...v]) => <tr key={k}><td>{k}</td>{v.map((x, i) => <td key={i} className="num">{x}</td>)}</tr>)}</tbody>
  </table>;
}
function BackupCentaur({ preview }: { preview: boolean }) {
  return <table className="me-plain-table">
    <tbody>
      <tr><th>12 APIs</th><td>in Centaur’s public issue list</td></tr>
      <tr><th>3</th><td>produced no inputs</td></tr>
      <tr><th>1</th><td>no 2.7.1 baseline (det)</td></tr>
      <tr><th>6</th><td>no flags under the reported name</td></tr>
      <tr><th>2</th><td>rrelu: input validation, <Issue n={153281} preview={preview}/>; fmin: unresolved, <Issue n={158172} preview={preview}/></td></tr>
    </tbody>
  </table>;
}

export function NotAllEqualSlide({ slide, step, mode, still, reducedMotion, active }: SlideRenderProps) {
  const id = String(slide.id);
  const index = pages.findIndex(page => page[0] === id);
  const preview = mode === 'preview';
  const cover = id === 'cover';
  return <section className={`me-slide me-s-${id}`} data-step={step} data-still={still || reducedMotion || !active} lang="en" aria-label={slide.title}>
    {!cover && <h1 className="me-title">{slide.title}</h1>}
    <main className="me-body">
      {id === 'cover' && <Cover/>}
      {id === 'background' && <Background/>}
      {id === 'representation' && <Representation/>}
      {id === 'motivation' && <Motivation preview={preview}/>}
      {id === 'challenge' && <Challenge step={step}/>}
      {id === 'overview' && <Overview step={step}/>}
      {id === 'objective' && <Objective/>}
      {id === 'construction' && <Construction/>}
      {id === 'example' && <Example/>}
      {id === 'search' && <Search/>}
      {id === 'oracles' && <Oracles step={step}/>}
      {id === 'setup' && <Setup/>}
      {id === 'overall' && <Overall preview={preview}/>}
      {id === 'rq1' && <Rq1/>}
      {id === 'rq2' && <Rq2 preview={preview}/>}
      {id === 'rq3' && <Rq3/>}
      {id === 'limitations' && <Limitations/>}
      {id === 'conclusion' && <Conclusion/>}
      {id === 'backup-cost' && <BackupCost/>}
      {id === 'backup-centaur' && <BackupCentaur preview={preview}/>}
    </main>
    {!cover && index < mainCount && <span className="me-page">{index + 1}</span>}
  </section>;
}

export const notAllEqualDeck = defineDeck({
  id: 'Not-All-Equal-Tensors-Are-Equal', title: 'Not All Equal Tensors Are Equal', version: 1, language: 'en',
  description: 'Representation-aware fuzzing of deep learning libraries. About 17 minutes.',
  size: { width: 1600, height: 900 },
  slides: pages.map(([id, title, steps]) => ({ id, title, steps })),
  previews: [
    { slideId: 'representation' }, { slideId: 'overview', step: 0 }, { slideId: 'example' },
    { slideId: 'oracles' }, { slideId: 'cover' }, { slideId: 'construction' },
    { slideId: 'overall' }, { slideId: 'rq2' }, { slideId: 'rq3' },
  ],
  chapters: [
    { id: 'intro', title: 'Motivation', slideId: 'cover' },
    { id: 'approach', title: 'Approach', slideId: 'overview' },
    { id: 'evaluation', title: 'Evaluation', slideId: 'setup' },
    { id: 'end', title: 'Takeaways', slideId: 'limitations' },
    { id: 'backup', title: 'Backup', slideId: 'backup-cost' },
  ],
  RenderSlide: NotAllEqualSlide, transition: fadeTransition(.2), freezeEntranceOnNavigation: true,
  handout: { title: 'Speaker notes', href: new URL('./SPEAKER_NOTES.md', import.meta.url).href },
});
