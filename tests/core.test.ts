import test from 'node:test';
import assert from 'node:assert/strict';
import { makeBudget } from '../lib/rate-limit';
import { contactSchema, projectSchema } from '../lib/validation';

test('bounded rate windows expire without unbounded storage', () => {
  const allow = makeBudget(1);
  assert.ok(allow('a',1,10,0));
  assert.equal(allow('a',1,10,1),false);
  assert.equal(allow('b',1,10,2),false);
  assert.ok(allow('b',1,10,10));
});
test('reject malformed content', () => {
  assert.equal(contactSchema.safeParse({name:'A',email:'invalid'}).success,false);
  assert.equal(projectSchema.partial().safeParse({slug:'../other'}).success,false);
});
