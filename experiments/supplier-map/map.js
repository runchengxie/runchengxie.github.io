import { sample } from './sample.js';

const copy = {
  en: {
    lang: 'en', other: 'zh', switchLabel: '中文', switchLang: 'zh-CN',
    sample: 'Synthetic sample',
    title: 'Supplier relationship map',
    notice: 'Synthetic sample. All companies, relationships, sources and validity marks are invented. This is not research evidence.',
    caption: 'Synthetic sample. Arrows run from supplier to buyer; numbers match the list. Solid: in range. Dashed: ended. Dotted: validity incomplete.',
    listTitle: 'Relationships', help: 'Use the arrow keys to move between relationships. You can also select a line in the map.',
    marks: `T0–T4 are ordered sample marks, not dates. Status is evaluated at T${sample.asOf}.`,
    buyer: 'Buyer', supplier: 'Supplier', item: 'Sample item', itemLabel: 'Supplied item',
    source: 'Source', sourceNote: '(synthetic, no document exists)', validity: 'Validity', status: 'Status', missing: 'not stated', to: 'to',
    states: { active: 'In range', ended: 'Ended', unknown: 'Validity incomplete' },
  },
  zh: {
    lang: 'zh-CN', other: 'en', switchLabel: 'English', switchLang: 'en',
    sample: '合成样例',
    title: '供应商关系图',
    notice: '合成样例。所有公司、关系、来源和有效期标记均为虚构，不构成研究证据。',
    caption: '合成样例。箭头由供应商指向采购方，编号与列表对应。实线为有效期内，虚线为已结束，点线为有效期不完整。',
    listTitle: '关系列表', help: '用方向键切换关系，也可以在图中选择连线。',
    marks: `T0–T4 是有先后顺序的样例标记，不是日期。状态按 T${sample.asOf} 判断。`,
    buyer: '采购方', supplier: '供应商', item: '样例物料', itemLabel: '供应内容',
    source: '来源', sourceNote: '（合成编号，不存在对应文件）', validity: '有效期', status: '状态', missing: '未注明', to: '至',
    states: { active: '有效期内', ended: '已结束', unknown: '有效期不完整' },
  },
};

const params = new URLSearchParams(location.search);
const locale = params.get('lang') === 'zh' ? 'zh' : 'en';
const text = copy[locale];
const companies = new Map(sample.companies.map((company) => [company.id, company]));
const main = document.querySelector('main');
const svg = main.querySelector('svg');
const list = main.querySelector('ol');
const languageLink = main.querySelector('[data-language]');
const views = new Map();

function element(name, attributes = {}, content = '') {
  const node = document.createElement(name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  node.textContent = content;
  return node;
}

function shape(name, attributes, content = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
  node.textContent = content;
  return node;
}

const companyName = (id) => `${text[companies.get(id).role]} ${id}`;
const mark = (value) => value === null ? text.missing : `T${value}`;

function status({ from, to }) {
  if (to !== null && to < sample.asOf) return 'ended';
  if (from === null || to === null) return 'unknown';
  return 'active';
}

function select(id) {
  for (const [key, view] of views) {
    const selected = key === id;
    view.input.checked = selected;
    view.evidence.hidden = !selected;
    view.edge.classList.toggle('selected', selected);
  }
  const { supplier, buyer } = sample.relations.find((relation) => relation.id === id);
  for (const node of svg.querySelectorAll('.company')) {
    node.classList.toggle('selected', [supplier, buyer].includes(node.dataset.company));
  }
  params.set('lang', locale);
  params.set('relation', id);
  history.replaceState(null, '', `?${params}`);
  const next = new URLSearchParams(params);
  next.set('lang', text.other);
  languageLink.href = `?${next}`;
}

function drawRelation(relation, index) {
  const start = companies.get(relation.supplier);
  const end = companies.get(relation.buyer);
  const line = { x1: start.x, y1: start.y + 20, x2: end.x, y2: end.y - 26 };
  const middle = { x: (line.x1 + line.x2) / 2, y: (line.y1 + line.y2) / 2 };
  const edge = shape('g', { class: `edge ${status(relation)}`, 'data-relation': relation.id });
  edge.append(
    shape('line', { ...line, class: 'hit' }),
    shape('line', { ...line, class: 'line', 'marker-end': 'url(#arrow)' }),
    shape('circle', { cx: middle.x, cy: middle.y, r: 10 }),
    shape('text', { x: middle.x, y: middle.y }, index + 1),
  );
  edge.addEventListener('click', () => {
    const { input } = views.get(relation.id);
    select(relation.id);
    input.focus({ preventScroll: true });
    input.closest('li').scrollIntoView({ block: 'nearest', behavior: 'instant' });
  });
  svg.append(edge);
  return edge;
}

function listRelation(relation, index) {
  const row = element('li');
  const label = element('label');
  const evidenceId = `evidence-${relation.id}`;
  const input = element('input', { type: 'radio', name: 'relation', value: relation.id, 'aria-describedby': evidenceId });
  const state = text.states[status(relation)];
  const summary = element('span', {}, `${index + 1}. ${companyName(relation.supplier)} → ${companyName(relation.buyer)}`);
  label.append(input, summary, element('small', {}, state));
  const evidence = element('dl', { id: evidenceId });
  const facts = [
    [text.itemLabel, `${text.item} ${relation.item}`],
    [text.source, `${relation.source} ${text.sourceNote}`],
    [text.validity, `${mark(relation.from)} ${text.to} ${mark(relation.to)}`],
    [text.status, state],
  ];
  for (const [term, value] of facts) evidence.append(element('dt', {}, term), element('dd', {}, value));
  input.addEventListener('change', () => select(relation.id));
  row.append(label, evidence);
  list.append(row);
  return { input, evidence };
}

document.documentElement.lang = text.lang;
document.title = `${text.sample} · ${text.title}`;
for (const node of main.querySelectorAll('[data-text]')) node.textContent = text[node.dataset.text];
languageLink.textContent = text.switchLabel;
languageLink.lang = text.switchLang;
languageLink.hreflang = text.switchLang;

const arrow = shape('marker', { id: 'arrow', viewBox: '0 0 8 8', refX: 4, refY: 4, markerWidth: 9, markerHeight: 9, markerUnits: 'userSpaceOnUse', orient: 'auto' });
arrow.append(shape('path', { d: 'M0 0 8 4 0 8Z' }));
const definitions = shape('defs', {});
definitions.append(arrow);
svg.append(definitions);
sample.relations.forEach((relation, index) => {
  views.set(relation.id, { edge: drawRelation(relation, index), ...listRelation(relation, index) });
});
for (const { id, x, y } of sample.companies) {
  const node = shape('g', { class: 'company', 'data-company': id });
  node.append(shape('rect', { x: x - 44, y: y - 20, width: 88, height: 40, rx: 4 }), shape('text', { x, y }, companyName(id)));
  svg.append(node);
}
const requested = params.get('relation');
select(views.has(requested) ? requested : sample.relations[0].id);
main.hidden = false;
