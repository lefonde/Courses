'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {
  validateNov29QuestionRelease, readNov29QuestionReleaseAuthorization,
  validateNov17SiteRelease, publicationContentHash:hash,
  NOV29_QUESTION_RELEASE_PATH:AUTH, NOV29_QUESTION_RELEASE_BASELINE:BASE,
  NOV29_QUESTION_RELEASE_PATHS:CHANGED, NOV29_QUESTION_CONTENT_PATH:CONTENT,
  NOV29_QUESTION_SOURCE_REVIEW_PATH:REVIEW
} = require('../scripts/check-publication.cjs');
const {POLICY_VERSION} = require('../scripts/check-course-content.cjs');
const MANIFEST = 'course-content/review-status.json', CATALOG = 'course-content/source-catalog.json';
const LEGACY = 'docs/existing.html', VENDOR = 'docs/vendor/font.woff2';
const ADDED = [CONTENT, 'docs/courses/advanced-algorithms/exam-problem-pages.json', 'docs/courses/advanced-algorithms/notebooklm-legacy-1.txt'];
const clone = value => JSON.parse(JSON.stringify(value));

function refresh(f) {
  f.manifestBytes = Buffer.from(JSON.stringify(f.manifest));
  f.catalogBytes = Buffer.from(JSON.stringify(f.catalog));
  f.authorization.reviewManifestHash = hash(MANIFEST, f.manifestBytes);
  f.authorization.sourceCatalogHash = hash(CATALOG, f.catalogBytes);
  f.authorization.files = [...f.files].map(([name, bytes]) => ({path:name, sha256:hash(name, bytes)}));
}

function fixture() {
  const files = new Map(CHANGED.map(name => [name, Buffer.from('Synthetic reviewed content for '+name+'\n')]));
  files.set(LEGACY, Buffer.from('Unchanged synthetic legacy lesson\n'));
  files.set(VENDOR, Buffer.from([0,255,13,10]));
  const baselineFiles = new Map([...files].filter(([name]) => !ADDED.includes(name)));
  for (const name of CHANGED.filter(name => !ADDED.includes(name))) baselineFiles.set(name, Buffer.from('Previous synthetic content\n'));
  const row = (name, bytes) => ({path:name, sha256:hash(name, bytes), status:name === LEGACY ? 'blocked' : 'needs-review', reason:'Synthetic pending review'});
  const manifest = {schemaVersion:1, policyVersion:POLICY_VERSION, files:[...files].filter(([name]) => name !== VENDOR).map(([name, bytes]) => row(name, bytes))};
  const baselineManifest = {...manifest, files:[...baselineFiles].filter(([name]) => name !== VENDOR).map(([name, bytes]) => row(name, bytes))};
  const sourceReviewBytes = Buffer.from('Synthetic independent historical-source review\n');
  const authorization = {
    schemaVersion:1, kind:'user-requested-first-question-review', policyVersion:POLICY_VERSION,
    requestQuote:'Publish the updated first-question page to the site so I can review it online.',
    requestDate:'2026-11-29', baselineCommit:BASE, scope:'Synthetic first-question online review only',
    contentReviewScope:'historical-first-question', currentExamAlignment:'unconfirmed',
    technicalReview:{author:'writer', reviewer:'independent reviewer', note:'Synthetic integration inspection'},
    sourceReview:{record:REVIEW, sha256:hash(REVIEW, sourceReviewBytes), contentPath:CONTENT, contentSha256:hash(CONTENT, files.get(CONTENT))},
    changedPaths:[...CHANGED], deletedPaths:[]
  };
  const f = {authorization, files, baselineFiles, manifest, catalog:{schemaVersion:1,sources:[]}, baselineManifestBytes:Buffer.from(JSON.stringify(baselineManifest)), sourceReviewBytes, remoteBase:BASE};
  refresh(f);
  return f;
}

function rejected(f, pattern) {
  const result = validateNov29QuestionRelease(f);
  assert.equal(result.ok, false);
  if (pattern) assert.match(result.errors.join('\n'), pattern);
}

test('first-question publication permits exactly its reviewed delta without promoting pending content', () => {
  const f = fixture(), before = JSON.stringify(f.manifest);
  const result = validateNov29QuestionRelease(f);
  assert.equal(result.ok, true, result.errors.join('\n'));
  assert.equal(result.mode, 'authorized-first-question-review-2026-11-29');
  assert.equal(result.contentReviewScope, 'historical-first-question');
  assert.equal(result.currentExamAlignment, 'unconfirmed');
  assert.equal(result.legacyApprovalGranted, false);
  assert.equal(JSON.stringify(f.manifest), before);
  assert.equal(validateNov17SiteRelease(f).ok, false);
});

test('first-question authorization requires the exact new request, historical review scope and distinct reviewers', () => {
  for (const mutate of [
    a => {a.requestQuote = 'publish';}, a => {a.requestDate = '2026-11-17';},
    a => {a.baselineCommit = 'a'.repeat(40);}, a => {a.kind = 'user-requested-site-release';},
    a => {a.scope = ' ';}, a => {a.contentReviewScope = 'full-course';},
    a => {a.currentExamAlignment = 'verified';}, a => {a.technicalReview.note = '';},
    a => {a.technicalReview.reviewer = ' WRITER ';}
  ]) {const f = fixture(); mutate(f.authorization); rejected(f);}
  const moved = fixture(); moved.remoteBase = 'b'.repeat(40); rejected(moved, /branch has moved/);
});

test('first-question snapshot rejects later lesson, shared UI and vendor mutations', () => {
  for (const name of [CONTENT, 'docs/app.js', LEGACY, VENDOR]) {
    const f = fixture(); f.files.set(name, Buffer.concat([f.files.get(name), Buffer.from('changed')]));
    rejected(f, /differs from the authorized snapshot/);
  }
});

test('first-question scope rejects another page or any deletion even with refreshed hashes', () => {
  const added = fixture();
  added.files.set('docs/courses/advanced-algorithms/exam-problems/legacy-2.html', Buffer.from('Unrequested synthetic page'));
  added.manifest.files.push({path:'docs/courses/advanced-algorithms/exam-problems/legacy-2.html',sha256:hash('docs/courses/advanced-algorithms/exam-problems/legacy-2.html', Buffer.from('Unrequested synthetic page')),status:'needs-review'});
  added.authorization.changedPaths.push('docs/courses/advanced-algorithms/exam-problems/legacy-2.html');
  refresh(added); rejected(added, /exactly the ten authorized/);
  const deleted = fixture(); deleted.files.delete(LEGACY); deleted.manifest.files = deleted.manifest.files.filter(row => row.path !== LEGACY);
  deleted.authorization.deletedPaths = [LEGACY]; refresh(deleted); rejected(deleted, /does not authorize deleting/);
});

test('source-review evidence binds the precise report and content separately from snapshot hashes', () => {
  for (const mutate of [
    f => {f.sourceReviewBytes = Buffer.from('A different review');},
    f => {f.sourceReviewBytes = undefined;},
    f => {f.authorization.sourceReview.record = 'course-content/unrelated.md';},
    f => {f.authorization.sourceReview.contentPath = LEGACY;},
    f => {f.authorization.sourceReview.contentSha256 = 'a'.repeat(64);},
    f => {f.files.set(CONTENT, Buffer.from('Later synthetic edit')); f.manifest.files.find(row=>row.path===CONTENT).sha256=hash(CONTENT,f.files.get(CONTENT));refresh(f);}
  ]) {const f = fixture(); mutate(f); rejected(f, /Source-review evidence/);}
});

test('first-question release preserves baseline statuses, unrelated review evidence and new pending states', () => {
  const changedStatus = fixture(); changedStatus.manifest.files.find(row=>row.path===LEGACY).status = 'needs-review'; refresh(changedStatus); rejected(changedStatus, /baseline review status/);
  const newStatus = fixture(); newStatus.manifest.files.find(row=>row.path===CONTENT).status = 'blocked'; refresh(newStatus); rejected(newStatus, /new sample files must remain needs-review/);
  const changedEvidence = fixture(); changedEvidence.manifest.files.find(row=>row.path===LEGACY).reason += ' altered'; refresh(changedEvidence); rejected(changedEvidence, /unrelated review evidence/);
  const missingBaseline = fixture(); missingBaseline.baselineManifestBytes = Buffer.from('{}'); rejected(missingBaseline, /valid baseline review/);
  const baselineApproval = fixture();
  const previous = JSON.parse(baselineApproval.baselineManifestBytes); previous.files.find(row=>row.path==='docs/app.js').status = 'approved';
  baselineApproval.baselineManifestBytes = Buffer.from(JSON.stringify(previous));
  baselineApproval.manifest.files.find(row=>row.path==='docs/app.js').status = 'approved';
  refresh(baselineApproval); rejected(baselineApproval, /existing approval/);
});

test('first-question release retains source catalog, registration, hashes and unique safe inventory checks', () => {
  const stale = fixture(); stale.manifest.files[0].sha256 = 'a'.repeat(64); refresh(stale); rejected(stale, /sha256 differs/);
  const missing = fixture(); missing.manifest.files.pop(); refresh(missing); rejected(missing, /missing from the review manifest/);
  const catalog = fixture(); catalog.catalog.schemaVersion = 99; refresh(catalog); rejected(catalog, /source-catalog/);
  const duplicate = fixture(); duplicate.authorization.files.push(clone(duplicate.authorization.files[0])); rejected(duplicate, /Invalid or duplicate/);
  const inventory = fixture(); inventory.authorization.files.pop(); rejected(inventory, /inventory differs/);
  for (const unsafe of ['docs/../hidden', 'docs/file:stream', 'docs\\file.html']) {
    const f = fixture(); f.authorization.files[0].path = unsafe; rejected(f, /Invalid or duplicate/);
  }
  for (const field of ['manifestBytes','catalogBytes']) {
    const f = fixture(); f[field] = Buffer.concat([f[field], Buffer.from(' ')]); rejected(f, /changed after authorization/);
  }
});

test('first-question snapshot normalizes only supported text line endings', () => {
  const f = fixture();
  for (const name of [...CHANGED, LEGACY]) f.files.set(name, Buffer.from(f.files.get(name).toString().replace(/\n/g,'\r\n')));
  f.sourceReviewBytes = Buffer.from(f.sourceReviewBytes.toString().replace(/\n/g,'\r\n'));
  assert.equal(validateNov29QuestionRelease(f).ok, true);
  f.files.set(VENDOR, Buffer.from([0,255,10])); rejected(f, /differs from the authorized snapshot/);
});

test('first-question authorization bytes are pinned independently of earlier release records', () => {
  const bytes = fs.readFileSync(path.join(__dirname, '..', AUTH));
  const a = readNov29QuestionReleaseAuthorization(bytes);
  assert.equal(a.requestDate,'2026-11-29');
  assert.equal(a.baselineCommit,BASE);
  assert.equal(a.currentExamAlignment,'unconfirmed');
  assert.deepEqual([...a.changedPaths].sort(), [...CHANGED].sort());
  const changed = JSON.parse(bytes); changed.files[0].sha256 = 'a'.repeat(64);
  assert.throws(()=>readNov29QuestionReleaseAuthorization(Buffer.from(JSON.stringify(changed))), /differs from the exact user-requested snapshot/);
  assert.throws(()=>readNov29QuestionReleaseAuthorization(Buffer.concat([bytes,Buffer.from(' ')])), /differs from the exact user-requested snapshot/);
});
