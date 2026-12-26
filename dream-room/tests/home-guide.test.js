import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';

const read = path => readFile(new URL(`../public/${path}`, import.meta.url), 'utf8');
const articles = async folder => (await readdir(new URL(`../public/${folder}/`, import.meta.url), { withFileTypes: true }))
  .filter(entry => entry.isDirectory()).map(entry => entry.name).sort();
const items = html => [...html.matchAll(/<li><a href="([^"]+)">(<span class="t">.*?)<\/a><\/li>/g)].map(m => [m[1], m[2]]);

test('文章總頁收齊小筆記與陪伴的每一篇', async () => {
  const links = items(await read('notes/index.html')).map(([href]) => href);
  const expected = [
    ...(await articles('notes')).map(name => `${name}/`),
    ...(await articles('companion')).map(name => `../companion/${name}/`)
  ];
  assert.deepEqual([...links].sort(), expected.sort());
});

test('文章總頁的陪伴清單與陪伴頁一致', async () => {
  const own = items(await read('companion/index.html')).map(([href, body]) => [`../companion/${href}`, body]);
  const merged = items(await read('notes/index.html')).filter(([href]) => href.startsWith('../companion/'));
  assert.deepEqual(merged, own);
});

test('首頁只有一個文章按鈕，篇數與實際相同', async () => {
  const html = await read('index.html');
  assert.equal(html.match(/href="\.\/(notes|companion)\/"/g).length, 1);
  assert.ok(html.includes(`${(await articles('notes')).length} 篇文章`));
  assert.ok(html.includes(`${(await articles('companion')).length} 篇短文`));
});
