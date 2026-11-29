'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {
  validateNov29VerbatimRelease, readNov29VerbatimReleaseAuthorization,
  validateNov29QuestionRelease, publicationContentHash:hash,
  NOV29_VERBATIM_RELEASE_PATH:AUTH, NOV29_VERBATIM_RELEASE_BASELINE:BASE,
  NOV29_VERBATIM_RELEASE_PATHS:CHANGED, NOV29_QUESTION_CONTENT_PATH:CONTENT,
  NOV29_VERBATIM_SOURCE_PATH:SOURCE, NOV29_VERBATIM_REVIEW_PATH:REVIEW,
  NOV29_VERBATIM_ATTACHMENT_HASH:ATTACHMENT
} = require('../scripts/check-publication.cjs');
const {POLICY_VERSION} = require('../scripts/check-course-content.cjs');
const MANIFEST='course-content/review-status.json', CATALOG='course-content/source-catalog.json';
const LEGACY='docs/existing.html', VENDOR='docs/vendor/font.woff2';

function refresh(f) {
  f.manifestBytes=Buffer.from(JSON.stringify(f.manifest));
  f.catalogBytes=Buffer.from(JSON.stringify(f.catalog));
  f.authorization.reviewManifestHash=hash(MANIFEST,f.manifestBytes);
  f.authorization.sourceCatalogHash=hash(CATALOG,f.catalogBytes);
  f.authorization.files=[...f.files].map(([name,bytes])=>({path:name,sha256:hash(name,bytes)}));
}
function fixture() {
  const files=new Map(CHANGED.map(name=>[name,Buffer.from('Synthetic verbatim output '+name+'\n')]));
  files.set(LEGACY,Buffer.from('Unchanged synthetic lesson\n'));
  files.set(VENDOR,Buffer.from([0,255,13,10]));
  const baselineFiles=new Map(files);
  for(const name of CHANGED) baselineFiles.set(name,Buffer.from('Previous synthetic wording\n'));
  const row=(name,bytes)=>({path:name,sha256:hash(name,bytes),status:name===LEGACY?'blocked':'needs-review',reason:'Synthetic review pending'});
  const manifest={schemaVersion:1,policyVersion:POLICY_VERSION,files:[...files].filter(([name])=>name!==VENDOR).map(([name,bytes])=>row(name,bytes))};
  const baselineManifest={...manifest,files:[...baselineFiles].filter(([name])=>name!==VENDOR).map(([name,bytes])=>row(name,bytes))};
  const importSourceBytes=Buffer.from('Synthetic user-supplied source\n'), fidelityReviewBytes=Buffer.from('Synthetic independent fidelity review\n');
  const catalog={schemaVersion:1,sources:[]};
  const authorization={
    schemaVersion:1,kind:'user-directed-verbatim-correction',policyVersion:POLICY_VERSION,
    requestQuote:'You should not change the phrasing of the notebooklm generated text as you suck at this:',
    priorPublicationRequest:'Publish the updated first-question page to the site so I can review it online.',
    requestDate:'2026-11-29',baselineCommit:BASE,scope:'Restore the supplied first-question wording only',
    contentReviewPerformed:false,currentExamAlignment:'unconfirmed',
    importSource:{path:SOURCE,sha256:hash(SOURCE,importSourceBytes),attachmentSha256:ATTACHMENT},
    fidelityReview:{author:'writer',reviewer:'independent reviewer',note:'Synthetic fidelity comparison',record:REVIEW,sha256:hash(REVIEW,fidelityReviewBytes),contentPath:CONTENT,contentSha256:hash(CONTENT,files.get(CONTENT))},
    changedPaths:[...CHANGED],deletedPaths:[]
  };
  const f={authorization,files,baselineFiles,manifest,catalog,baselineManifestBytes:Buffer.from(JSON.stringify(baselineManifest)),baselineCatalogBytes:Buffer.from(JSON.stringify(catalog)),importSourceBytes,fidelityReviewBytes,remoteBase:BASE};
  refresh(f); return f;
}
function rejected(f,pattern) {
  const result=validateNov29VerbatimRelease(f);
  assert.equal(result.ok,false);
  if(pattern)assert.match(result.errors.join('\n'),pattern);
}

test('verbatim correction permits only its exact copy-reviewed delta and grants no academic approval',()=>{
  const f=fixture(),before=JSON.stringify(f.manifest);
  const result=validateNov29VerbatimRelease(f);
  assert.equal(result.ok,true,result.errors.join('\n'));
  assert.equal(result.mode,'authorized-verbatim-correction-2026-11-29');
  assert.equal(result.contentReviewPerformed,false);
  assert.equal(result.currentExamAlignment,'unconfirmed');
  assert.equal(result.legacyApprovalGranted,false);
  assert.equal(JSON.stringify(f.manifest),before);
  assert.equal(validateNov29QuestionRelease(f).ok,false);
});

test('verbatim correction requires the new instruction, prior publish request and independent review',()=>{
  for(const mutate of [
    a=>{a.requestQuote='publish';},a=>{a.priorPublicationRequest='';},a=>{a.requestDate='2026-11-17';},
    a=>{a.baselineCommit='a'.repeat(40);},a=>{a.kind='user-requested-first-question-review';},
    a=>{a.scope=' ';},a=>{a.contentReviewPerformed=true;},a=>{a.currentExamAlignment='verified';},
    a=>{a.fidelityReview.note='';},a=>{a.fidelityReview.reviewer=' WRITER ';}
  ]){const f=fixture();mutate(f.authorization);rejected(f);}
  const moved=fixture();moved.remoteBase='b'.repeat(40);rejected(moved,/branch has moved/);
});

test('verbatim correction binds source copy, original attachment identity, report and rendered output',()=>{
  for(const mutate of [
    f=>{f.importSourceBytes=Buffer.from('Changed source');},f=>{f.importSourceBytes=undefined;},
    f=>{f.authorization.importSource.path='course-content/unrelated.md';},f=>{f.authorization.importSource.attachmentSha256='a'.repeat(64);},
    f=>{f.fidelityReviewBytes=Buffer.from('Changed review');},f=>{f.fidelityReviewBytes=undefined;},
    f=>{f.authorization.fidelityReview.record='course-content/old-review.md';},f=>{f.authorization.fidelityReview.contentPath=LEGACY;},
    f=>{f.authorization.fidelityReview.contentSha256='a'.repeat(64);},
    f=>{f.files.set(CONTENT,Buffer.from('Changed lesson'));f.manifest.files.find(row=>row.path===CONTENT).sha256=hash(CONTENT,f.files.get(CONTENT));refresh(f);}
  ]){const f=fixture();mutate(f);rejected(f,/source must remain bound|Copy-fidelity evidence/);}
});

test('verbatim correction rejects later lesson, reader, unrelated and vendor mutations',()=>{
  for(const name of [CONTENT,'docs/exam-problem-ui.js',LEGACY,VENDOR]){
    const f=fixture();f.files.set(name,Buffer.concat([f.files.get(name),Buffer.from('changed')]));rejected(f,/differs from the authorized snapshot/);
  }
});

test('verbatim correction rejects additions, deletions and extra changed paths even with refreshed hashes',()=>{
  const added=fixture(),extra='docs/courses/advanced-algorithms/exam-problems/legacy-2.html';
  added.files.set(extra,Buffer.from('Unrequested lesson'));added.manifest.files.push({path:extra,sha256:hash(extra,added.files.get(extra)),status:'needs-review'});
  added.authorization.changedPaths.push(extra);refresh(added);rejected(added,/exactly the five authorized/);
  const deleted=fixture();deleted.files.delete(LEGACY);deleted.manifest.files=deleted.manifest.files.filter(row=>row.path!==LEGACY);deleted.authorization.deletedPaths=[LEGACY];refresh(deleted);rejected(deleted,/cannot add or delete/);
  const unrelated=fixture();unrelated.files.set(LEGACY,Buffer.from('Altered legacy text'));unrelated.manifest.files.find(row=>row.path===LEGACY).sha256=hash(LEGACY,unrelated.files.get(LEGACY));unrelated.authorization.changedPaths.push(LEGACY);refresh(unrelated);rejected(unrelated,/exactly the five authorized/);
});

test('verbatim correction preserves source catalog, review inventory, statuses and unrelated evidence',()=>{
  const changedStatus=fixture();changedStatus.manifest.files.find(row=>row.path===CONTENT).status='blocked';refresh(changedStatus);rejected(changedStatus,/baseline review status/);
  const changedEvidence=fixture();changedEvidence.manifest.files.find(row=>row.path===LEGACY).reason+=' altered';refresh(changedEvidence);rejected(changedEvidence,/unrelated review evidence/);
  const missing=fixture();missing.manifest.files.pop();refresh(missing);rejected(missing,/unchanged baseline review inventory/);
  const catalog=fixture();catalog.catalog.note='Changed course evidence';refresh(catalog);rejected(catalog,/cannot change the course source catalog/);
  const approved=fixture(),previous=JSON.parse(approved.baselineManifestBytes);previous.files.find(row=>row.path===CONTENT).status='approved';approved.baselineManifestBytes=Buffer.from(JSON.stringify(previous));approved.manifest.files.find(row=>row.path===CONTENT).status='approved';refresh(approved);rejected(approved,/existing approval/);
});

test('verbatim correction retains exact hash, safe path and unique inventory enforcement',()=>{
  const stale=fixture();stale.manifest.files[0].sha256='a'.repeat(64);refresh(stale);rejected(stale,/sha256 differs/);
  const duplicate=fixture();duplicate.authorization.files.push({...duplicate.authorization.files[0]});rejected(duplicate,/Invalid or duplicate/);
  const inventory=fixture();inventory.authorization.files.pop();rejected(inventory,/inventory differs/);
  for(const unsafe of ['docs/../hidden','docs/file:stream','docs\\file.html']){const f=fixture();f.authorization.files[0].path=unsafe;rejected(f,/Invalid or duplicate/);}
  for(const field of ['manifestBytes','catalogBytes']){const f=fixture();f[field]=Buffer.concat([f[field],Buffer.from(' ')]);rejected(f,/changed after authorization/);}
});

test('verbatim correction normalizes only documented text line endings',()=>{
  const f=fixture();
  for(const name of [...CHANGED,LEGACY])f.files.set(name,Buffer.from(f.files.get(name).toString().replace(/\n/g,'\r\n')));
  for(const field of ['importSourceBytes','fidelityReviewBytes'])f[field]=Buffer.from(f[field].toString().replace(/\n/g,'\r\n'));
  assert.equal(validateNov29VerbatimRelease(f).ok,true);
  f.files.set(VENDOR,Buffer.from([0,255,10]));rejected(f,/differs from the authorized snapshot/);
});

test('verbatim authorization bytes are separately pinned and earlier records remain independent',()=>{
  const bytes=fs.readFileSync(path.join(__dirname,'..',AUTH)),a=readNov29VerbatimReleaseAuthorization(bytes);
  assert.equal(a.baselineCommit,BASE);
  assert.equal(a.contentReviewPerformed,false);
  assert.equal(a.importSource.attachmentSha256,ATTACHMENT);
  assert.deepEqual([...a.changedPaths].sort(),[...CHANGED].sort());
  const changed=JSON.parse(bytes);changed.files[0].sha256='a'.repeat(64);
  assert.throws(()=>readNov29VerbatimReleaseAuthorization(Buffer.from(JSON.stringify(changed))),/differs from the exact user-directed snapshot/);
  assert.throws(()=>readNov29VerbatimReleaseAuthorization(Buffer.concat([bytes,Buffer.from(' ')])),/differs from the exact user-directed snapshot/);
});
