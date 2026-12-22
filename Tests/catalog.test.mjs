import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import ts from 'typescript';

const catalogPath = new URL('../JobsByRNPackages/JobsRNCatalog/src/catalog.ts', import.meta.url);
const swiftRoot = new URL('../../JobsBaseConfig@JobsSwiftBaseConfigDemo/', import.meta.url);
const { outputText } = ts.transpileModule(readFileSync(catalogPath, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { catalog } = await import('data:text/javascript;base64,' + Buffer.from(outputText).toString('base64'));

function allEntries(items) {
  return items.flatMap((item) => [item, ...(item.children ? allEntries(item.children) : [])]);
}

test('UIKit catalog has stable, unique and navigable routes', () => {
  const items = allEntries(catalog);
  assert.equal(catalog.length, 19);
  assert.equal(catalog.reduce((count, item) => count + item.children.length, 0), 147);
  assert.equal(new Set(items.map(({ id }) => id)).size, items.length);
  assert.equal(catalog[0].id, 'micro-apps');
  assert.equal(catalog.at(-1).id, 'other');
  for (const item of items) assert(item.id && item.title);
  assert.equal(items.filter(({ id }) => id.startsWith('JobsSwiftRefresher')).length, 1);
  assert(items.some(({ id }) => id === 'JobsSwiftRefresherDemoVC'));
});

test('registered Swift sources resolve when the sibling project is checked out', {
  skip: !existsSync(new URL('JobsSwiftBaseConfigDemo/', swiftRoot)),
}, () => {
  for (const item of allEntries(catalog)) {
    if (item.source) assert(existsSync(new URL(item.source, swiftRoot)), item.source);
  }
});

test('database routes remain direct and grouped by Swift provenance', () => {
  const database = catalog.find(({ id }) => id === 'database');
  assert.deepEqual(database?.children.map(({ id }) => id), [
    'JobsCoreDataDemoVC', 'FMDBDemoVC', 'JobsRealmDemoVC', 'WCDBDemoVC', 'ObjectBoxDemoVC',
    'JobsMobileDBDemo',
  ]);
  assert.equal(database.children.at(-1).title, 'JobsMobileDB');
  const source = new URL('../JobsByRNPackages/JobsRNServices/src/Sections/database/', import.meta.url);
  assert.ok(existsSync(new URL('JobsMobileDBDemo.tsx', source)));
  const translations = JSON.parse(readFileSync(new URL('mobile-db-translations.json', source)));
  for (const copy of Object.values(translations)) {
    assert.deepEqual(Object.keys(copy), Object.keys(translations.en));
    assert.ok(Object.values(copy).every(Boolean));
  }
});

test('JobsRemoteKits is a standalone offline entry in the first group', () => {
  const row = catalog[0].children.find(entry => entry.id === 'JobsRemoteKitsDemo');
  assert.equal(row?.title, 'JobsRemoteKits');
  const pkg = new URL('../JobsByRNPackages/JobsRNContainers/src/', import.meta.url);
  const html = JSON.parse(readFileSync(new URL('Sections/micro-apps/JobsRemoteKits.json', pkg))).html;
  assert.match(readFileSync(new URL('index.tsx', pkg), 'utf8'), /return <JobsRemoteKitsDemo \/>/);
  assert.match(html, /WebAssembly/);
  assert.doesNotMatch(html, /<script[^>]+src=/);
});
