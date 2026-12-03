// Run with: npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { splitProjectFacts } from '../src/lib/portfolio-facts.ts';

test('splitProjectFacts moves the header lines out of the body', () => {
    const html =
        '<p><strong>Project category:</strong> Hardware–software integrated design<br><strong>Project type:</strong> Smart Door Lock System</p>' +
        '<p><strong>Client:</strong> Entryphone</p><p></p><p><strong>Country:</strong> United Kingdom</p>' +
        '<h3>Device summary</h3><p>Status: kept in the body</p>';
    const { facts, body } = splitProjectFacts(html);
    assert.deepEqual(facts, {
        category: 'Hardware–software integrated design',
        type: 'Smart Door Lock System',
        client: 'Entryphone',
        country: 'United Kingdom',
    });
    assert.equal(body, '<h3>Device summary</h3><p>Status: kept in the body</p>');
});

test('splitProjectFacts leaves a text without facts alone', () => {
    const html = '<p>Intro text.</p><p>Client: later</p>';
    assert.deepEqual(splitProjectFacts(html), { facts: {}, body: html });
});

test('splitProjectFacts looks inside the CMS wrapper', () => {
    const { facts, body } = splitProjectFacts(
        '<div class="payload-richtext"><p dir="ltr"><strong>Client:</strong> Perseo srls</p><h3>Device summary</h3></div>',
    );
    assert.deepEqual(facts, { client: 'Perseo srls' });
    assert.equal(body, '<div class="payload-richtext"><h3>Device summary</h3></div>');
});
