import test from 'node:test';
import assert from 'node:assert/strict';
import {publicIPv4,endpoints,checkServices} from '../lib/dashboard/status';
import {snapshot} from '../lib/dashboard/cache';

test('only configured HTTPS domains and public IPv4 targets',()=>{
  for(const ip of ['127.0.0.1','192.168.0.1','169.254.169.254','::1','10.1.1.1']) assert.equal(publicIPv4(ip),false);
  for(const url of ['http://example.org','https://localhost/','https://example.org:9443','https://example.org/?key=s']) assert.equal(endpoints(JSON.stringify([{name:'Example',url}])),null);
});
test('concurrent reads coalesce and health data does not reveal URLs',async()=>{
  let calls=0;
  const read=snapshot(async()=>++calls,1000);
  assert.deepEqual(await Promise.all([read(),read()]),[1,1]);
  const report=await checkServices('[{"name":"Service","url":"https://example.org/health"}]',async()=>({time:new Date().toISOString(),status:200,elapsed:11,deployment:null}));
  assert.equal(report.services.length,1);
  assert.ok(!JSON.stringify(report).includes('example.org'));
});
