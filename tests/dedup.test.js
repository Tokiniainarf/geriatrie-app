const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
const list = {};
const values = {};
const opened = [];
const context = vm.createContext({
  localStorage: { getItem: key => values[key] || null },
  document: { getElementById: id => id === 'calc-list' ? list : id === 'appSearchExtraStyles' ? {} : null },
  sw: view => opened.push(view),
  openStudyCard: card => opened.push(card.id),
  setTimeout: fn => fn(),
  dictFocusTerm: term => opened.push(term)
});
context.window = context;
for (const name of ['data-bundle.js', 'editorial.js', 'pocket.js', 'calculateurs.js', 'appsearch.js']) {
  vm.runInContext(source(name), context, { filename: name });
}
const app = source('app.js');
vm.runInContext(app.slice(app.indexOf('function collectAllFlashcards()'), app.indexOf('window.collectAllFlashcards =')), context);
const search = vm.runInContext('AppSearch', context);
const tools = context.Medicalcul;
const ids = query => Array.from(search.search(query), item => item.id);
function renderedIds() {
  tools.renderList();
  return Array.from(list.innerHTML.matchAll(/onclick="Medicalcul.showDetail\('([^']+)'\)/g), match => match[1]);
}

test('un favori récent reste unique et les autres outils restent accessibles', () => {
  values.medicalcul_favorites = JSON.stringify(['mms', 'mms', 'retiré']);
  values.medicalcul_recent = JSON.stringify(['mms', 'cam', 'cam', 'adl', 'retiré']);
  const actual = renderedIds();
  assert.deepEqual(actual.slice(0, 3), ['mms', 'cam', 'adl']);
  assert.deepEqual(actual.sort(), Array.from(context.CALCULATEURS, c => c.id).sort());
  assert.match(list.innerHTML, /Autres calculateurs/);
  tools.currentSearch = 'MMSE';
  assert.deepEqual(renderedIds(), ['mms']);
  assert.match(list.innerHTML, /is-starred/);
  assert.doesNotMatch(list.innerHTML, /Reprendre/);
  tools.currentSearch = '';
  tools.currentDomain = 'Autonomie';
  const visible = renderedIds();
  assert.ok(visible.includes('adl'));
  assert.ok(!visible.includes('mms'));
  tools.currentDomain = 'all';
  values.medicalcul_recent = '{';
  values.medicalcul_favorites = '{}';
  assert.equal(renderedIds().length, context.CALCULATEURS.length);
});

test('la recherche ouvre le bon calculateur et garde les variantes médicales distinctes', () => {
  for (const [query, expected] of Object.entries({
    'score MMSE': 'mms', 'score MMS': 'mms', 'score ADL': 'adl', 'score CAM': 'cam',
    'score SOFA': 'sofa', 'score Wells EP': 'wells_ep', 'score CHA2DS2-VASc': 'cha2ds2vasc',
    'score HAS-BLED': 'hasbled', 'score FRAX': 'frax', 'score MNA-SF': 'mna_sf'
  })) {
    assert.deepEqual(ids(query), ['calc-' + expected], query);
  }
  assert.deepEqual(ids('score MNA').sort(), ['calc-mna_complet', 'calc-mna_sf']);
  assert.deepEqual(ids('calculateur Wells').sort(), ['calc-wells_ep', 'calc-wells_tvp']);
  assert.deepEqual(ids('score Yesavage').sort(), ['calc-gds15', 'calc-gds30']);
  assert.deepEqual(ids('formules').filter(id => id.startsWith('form-')).sort(), Array.from({ length: 8 }, (_, i) => 'form-' + (i + 1)));
  const top = search.search('MMSE')[0];
  assert.equal(top.id, 'calc-mms');
  opened.length = 0;
  tools.openScore = id => opened.push(id);
  top.link();
  assert.deepEqual(opened, ['scores', 'mms']);
});

test('les cartes identiques ne sont proposées qu’une fois et ouvrent la bonne question', () => {
  const results = search.search('cartes critères classent une dénutrition comme sévère');
  assert.equal(results.length, 1);
  const card = results[0];
  assert.equal(card.type, 'flashcard');
  assert.match(card.title, /dénutrition/i);
  assert.ok(!card.snippet.includes(card.title));
  opened.length = 0;
  card.link();
  assert.equal(card.id, 'fc-' + opened[0]);
});

test('les abréviations et le vocabulaire aboutissent à une seule définition du dictionnaire', () => {
  const entries = search.search('MMSE').filter(r => r.type === 'vocabulaire');
  assert.equal(entries.length, 1);
  opened.length = 0;
  entries[0].link();
  assert.deepEqual(opened, ['dict', 'MMSE']);
});
