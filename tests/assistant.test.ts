import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compareRole, retrieve, type Evidence } from '../lib/assistant';

const facts: Evidence[] = [
  { kind: 'projects', title: 'Atlas', href: '/project/atlas', text: 'Compare records. Plans for AWS.', stack: ['Next.js', 'React'] },
  { kind: 'experience', title: 'Teaching assistant', href: '/experience', text: 'C++' },
  { kind: 'skills', title: 'Skills', href: '/about', text: 'JavaScript', stack: ['JavaScript'] },
];

test('retrieves published evidence, resolves a follow-up and abstains for unrelated questions', () => {
  assert.equal(retrieve(facts, 'Tell me about Atlas')[0], facts[0]);
  assert.equal(retrieve(facts, 'What is its stack?', 'Tell me about Atlas')[0], facts[0]);
  assert.deepEqual(retrieve(facts, 'Where is Zanzibar?').filter(f => f.kind !== 'profile'), []);
});

test('role matching uses explicit stacks and preserves missing qualifications', () => {
  const result = compareRole(facts, 'NextJS, Java, AWS and C++ for 4 years', ['Kubernetes']);
  assert.deepEqual(result.matched, ['Next.js', 'C++']);
  assert.deepEqual(result.gaps.sort(), ['4 years','AWS','Java']);
  assert.equal(result.evidence[1].fact.href, '/experience');
});
