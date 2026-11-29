'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

// Independently compares imported prose/TeX with the user's archived input.
// This does not render Markdown or assert academic correctness.
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8').replace(/\r\n/g, '\n');
const source = read('course-content/imports/legacy-1-notebooklm-original.md');
const html = read('docs/courses/advanced-algorithms/exam-problems/legacy-1.html');
const meta = JSON.parse(read('docs/courses/advanced-algorithms/exam-problem-pages.json')).pages.find(p => p.id === 'legacy-1');
const normalize = value => value.replace(/\s+/g, ' ').trim();
const entities = {amp:'&', lt:'<', gt:'>', quot:'"', apos:"'", nbsp:'\u00a0'};
const decode = value => value.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (whole, key) => {
  if (key.startsWith('#x')) return String.fromCodePoint(parseInt(key.slice(2), 16));
  if (key.startsWith('#')) return String.fromCodePoint(parseInt(key.slice(1), 10));
  return entities[key.toLowerCase()] ?? whole;
});
const htmlText = value => decode(value.replace(/<!--[\s\S]*?-->/g, '').replace(/<\/?([a-z][a-z0-9]*)\b[^>]*>/gi, (tag, name) =>
  /^(section|p|h[1-6]|div|li|ol|ul|blockquote|hr|br|details|summary)$/i.test(name) ? '\n' : ''));

function protectMath(value, expression) {
  const formulas = [];
  const text = value.replace(expression, (match, display, inline) => {
    formulas.push({kind:display === undefined ? 'inline' : 'display', tex:display ?? inline});
    return `@@MATH${String(formulas.length-1).padStart(4, '0')}@@`;
  });
  return {text, formulas};
}
const expected = protectMath(source, /\$\$([\s\S]*?)\$\$|\$([^$\n]*?)\$/g);
const actual = protectMath(htmlText(html), /\\\[([\s\S]*?)\\\]|\\\(([\s\S]*?)\\\)/g);

function markdownBodyText(value) {
  return value.split('\n').slice(1).map(original => {
    let line = original.replace(/^> ?/, '');
    if (/^\s*---\s*$/.test(line)) return '';
    if (/^#{1,6} /.test(line)) line = line.replace(/^#{1,6} +/, '');
    else line = line.replace(/^(?:\* |\d+\. )/, '');
    return line.replace(/`([^`]+)`/g, '$1').replace(/\*/g, '');
  }).join('\n');
}

test('NotebookLM input remains bound to the supplied original, allowing only Git line-ending normalization', () => {
  assert.equal(crypto.createHash('sha256').update(source).digest('hex'), '56d41a40753bfc2df2e6dcdfffab18dbd8482d6c1d9f178f09a8128bb23c3c52');
});

test('verbatim page retains every supplied word, punctuation mark and their order', () => {
  assert.equal(meta.title, source.split('\n')[0].replace(/^# /, ''));
  assert.equal(normalize(actual.text), normalize(markdownBodyText(expected.text)));
  assert.equal(meta.contentMode, 'verbatim');
  for (const field of ['lead', 'instruction', 'notice']) assert.equal(meta[field], '', `${field} must not add rewritten course prose`);
});

test('verbatim page preserves all 298 TeX expressions and their display modes exactly', () => {
  assert.equal(expected.formulas.length, 298);
  assert.equal(expected.formulas.filter(f => f.kind === 'display').length, 20);
  assert.deepEqual(actual.formulas, expected.formulas);
});

test('original section headings, navigation order and safe HTML structure are preserved', () => {
  const headings = [...source.matchAll(/^## (.+)$/gm)].map(m => m[1]);
  const renderedHeadings = [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)].map(m => htmlText(m[1]));
  assert.equal(headings.length, 7);
  assert.deepEqual(renderedHeadings, headings);
  assert.deepEqual(meta.sections.map(([, label]) => label), headings);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length);
  for (const [section] of meta.sections) assert.ok(ids.includes(`problem-${section}`));
  assert.doesNotMatch(html, /<(script|iframe|object|embed)\b|\bon[a-z]+\s*=/i);
});

test('disclosures retain the original headings and HTML tags remain balanced', () => {
  const sourceHeadings = [...source.matchAll(/^(#{2,4}) (.+)$/gm)].map(m => ({level:m[1].length, text:m[2]}));
  const renderedHeadings = [...html.matchAll(/<(h[2-4]|summary)\b[^>]*>([\s\S]*?)<\/\1>/gi)]
    .map(m => ({level:m[1] === 'summary' ? 3 : Number(m[1][1]), text:htmlText(m[2]).replace(/\\\(([\s\S]*?)\\\)/g, (_, tex) => `$${tex}$`)}));
  assert.deepEqual(renderedHeadings, sourceHeadings);
  assert.equal((html.match(/<summary\b/g) || []).length, 6);
  const stack = [];
  const voidTags = new Set(['area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr']);
  for (const match of html.replace(/<!--[\s\S]*?-->/g, '').matchAll(/<(\/)?([a-z][a-z0-9]*)\b[^>]*>/gi)) {
    const tag = match[2].toLowerCase();
    if (voidTags.has(tag)) continue;
    if (match[1]) assert.equal(stack.pop(), tag, `misnested closing ${tag}`);
    else stack.push(tag);
  }
  assert.deepEqual(stack, []);
});
