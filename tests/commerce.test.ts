import assert from 'node:assert/strict';
import test from 'node:test';
import { adApproved,affiliateInput } from '../lib/commerce';
import { transform } from '../lib/dev-tools';

test('ads require explicit approval, configuration, and an article path',()=>{
  const config={enabled:'true',approved:'true',client:'ca-pub-1234567890123456',slot:'1234567890'};
  assert.equal(adApproved(config,'/blog/demo'),true);
  for(const key of Object.keys(config)) assert.equal(adApproved({...config,[key]:''},'/blog/demo'),false);
  for(const path of ['/','/blog','/blog/preview','/blog/tag/test','/admin','/contact','/tools'])assert.equal(adApproved(config,path),false);
});

test('sponsored destinations and article slugs are validated',()=>{
  const data={name:'Resource',provider:'Example',url:'https://example.org/go?ref=site',article:'demo-article',description:'Useful',active:true};
  assert.ok(affiliateInput.safeParse(data).success);
  for(const url of ['javascript:alert(1)','http://example.org','https://localhost','https://127.0.0.1','https://a:b@example.org','https://app.local'])
    assert.equal(affiliateInput.safeParse({...data,url}).success,false);
  assert.equal(affiliateInput.safeParse({...data,article:'../admin'}).success,false);
});

test('local tools handle Unicode, malformed data, and v4 UUIDs',()=>{
  const sample='🦊 +& / বাংলায়';
  assert.equal(transform('text',transform('base64',sample)),sample);
  assert.equal(transform('decode',transform('encode',sample)),sample);
  assert.equal(transform('minify',transform('json','[1, 2]')),'[1,2]');
  assert.match(transform('uuid',''),/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/);
  for(const mode of ['json','decode','text'] as const)assert.throws(()=>transform(mode,'%zz'));
  assert.throws(()=>transform('encode','x'.repeat(100001)));
});
