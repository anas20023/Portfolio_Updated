import test from 'node:test';
import assert from 'node:assert/strict';
import { csv, estimateUsd, dimensions, incoming, percentile, range, type Metric } from '../lib/metrics';
import { audience, operational, trend } from '../lib/metrics-reports';

const time=new Date('2026-07-01T07:00:00Z');
const sample={event:'page_view',path:'/blog/intro',visitor:crypto.randomUUID(),session:crypto.randomUUID(),consent:true};

test('events require consent and public paths, without raw queries or unverified outcomes',()=>{
  assert.ok(incoming.safeParse(sample).success);
  for(const patch of [{consent:false},{path:'/blog/intro?email=test'},{path:'/admin'},{prompt:'raw data'},
    {referrer:'https://example.org/path'},{event:'purchase_completed'},{event:'meeting_booked'},{value:-1}]) {
    assert.equal(incoming.safeParse({...sample,...patch}).success,false);
  }
  assert.deepEqual(dimensions('Mobile Safari','invalid'),{country:'Unknown',browser:'Safari',device:'Mobile'});
});

test('UTC periods include the last day and compare equal durations across months',()=>{
  const dates=(query:string)=>range(new URL('https://localhost/?'+query),time);
  assert.equal(dates('').previous.toISOString(),'2026-06-18T00:00:00.000Z');
  assert.equal(dates('').to.toISOString(),'2026-07-02T00:00:00.000Z');
  for(const value of ['from=2025-02-29','to=2026-07-02','from=2026-01-01','to=2026-06-23']) assert.throws(()=>dates(value),RangeError);
});

test('visitors, sessions and active visitors are distinct from views',()=>{
  const views:Metric[]=[{...sample,time},{...sample,time},{...sample,time,event:'engagement',value:35}];
  const totals=Object.fromEntries(audience(views,new Set([sample.visitor]),new Date(time.getTime()+310000)).totals);
  assert.equal(totals.Visitors,1);
  assert.equal(totals['Page views'],2);
  assert.equal(totals['Returning visitors'],1);
  assert.equal(totals['Active in final 5 min'],0);
  assert.equal(totals['Mean engagement per session (s)'],35);
  assert.deepEqual(trend(views,new Date('2026-06-30'),2,'page_view'),[['2026-06-30',0],['2026-07-01',2]]);
});

test('monitoring counts server errors, avoids fabricated latencies and token estimates',()=>{
  assert.equal(percentile([],.95),null);
  const totals=Object.fromEntries(operational([200,404,500,200].map((status,i)=>({status,path:'/api/sample',time,event:'http',value:i+1}))).totals);
  assert.equal(totals['P50 latency (ms)'],2);
  assert.equal(totals['P99 latency (ms)'],4);
  assert.equal(totals['API error rate (%)'],25);
  assert.equal(totals['Reported input tokens'],null);
});

test('CSV escapes arbitrary provider strings and avoids spreadsheet formula injection',()=>{
  assert.equal(csv([['  =A1','name"here',null,-5]]),`"'  =A1","name""here","","-5"`);
});

test('estimates use only matching, recent operator-verified rates and measured tokens',()=>{
  const config=JSON.stringify({model:'example',inputPerMillionUsd:1,outputPerMillionUsd:2,verifiedOn:'2026-06-30'});
  assert.equal(estimateUsd('example',config,10,5,time.getTime()),.00002);
  assert.equal(estimateUsd('wrong',config,10,5,time.getTime()),undefined);
  assert.equal(estimateUsd('example',config,10,undefined,time.getTime()),undefined);
  assert.equal(estimateUsd('example',config,10,5,Date.parse('2026-08-01')),undefined);
});
