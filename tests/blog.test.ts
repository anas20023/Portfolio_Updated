import assert from 'node:assert/strict';
import test from 'node:test';
import {headingsFor,jsonLd,postSchema,readingTime,topicSlug} from '../data/articles';

const base={title:'Sample',slug:'sample'};
const article={...base,status:'PUBLISHED',excerpt:'Summary',content:'## Section'};
test('draft defaults are private and publishing requires an excerpt and body',()=>{
  assert.equal(postSchema.parse(base).status,'DRAFT');
  assert.equal(postSchema.safeParse({...base,status:'PUBLISHED'}).success,false);
  assert.equal(postSchema.safeParse(article).success,true);
});
test('scheduling requires a future timestamp and usable content',()=>{
  const schedule={...article,status:'SCHEDULED'};
  for(const scheduledAt of [null,'yesterday',new Date(0).toISOString()]){
    assert.equal(postSchema.safeParse({...schedule,scheduledAt}).success,false);
  }
  const scheduledAt=new Date(Date.now()+60000).toISOString();
  assert.equal(postSchema.safeParse({...schedule,scheduledAt}).success,true);
  assert.equal(postSchema.safeParse({...schedule,scheduledAt,content:''}).success,false);
});
test('invalid slugs and unsafe covers and canonical URLs are rejected',()=>{
  for(const slug of ['category','tag','a/b','..','Ab','--','x'.repeat(121)])assert.equal(postSchema.safeParse({...base,slug}).success,false);
  for(const canonicalUrl of ['javascript:alert(1)','http://example.org','https://a:b@example.org'])assert.equal(postSchema.safeParse({...base,canonicalUrl}).success,false);
  const coverImage='https://example.org/cover.png';
  assert.equal(postSchema.safeParse({...article,coverImage}).success,false);
  assert.equal(postSchema.safeParse({...article,coverImage,coverAlt:'Blue sky'}).success,true);
  assert.equal(topicSlug(' C++  examples '),'cplusplus-examples');
});
test('structured data escapes script terminators and round-trips',()=>{
  const data={title:'</script><script>alert(1)</script>'};
  assert.ok(!jsonLd(data).includes('<'));
  assert.deepEqual(JSON.parse(jsonLd(data)),data);
});
test('contents preserve source anchors and skip fenced examples',()=>{
  assert.deepEqual(headingsFor('## First\n~~~js\n## Example\n~~~\n## Final'),[{line:1,text:'First'},{line:5,text:'Final'}]);
  assert.equal(readingTime('word '.repeat(221)),2);
});
