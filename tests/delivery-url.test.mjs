import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveLocalDelivery} from '../src/delivery-url.js';
const id='a'.repeat(32)+'.jpg';
const record={id,url:`http://10.8.0.2:8000/photo/${id}`,baseUrlExplicit:false};
test('published app uses its HTTPS origin, not an internal server/VPN IP',()=>{
 const result=resolveLocalDelivery(record,{origin:'https://wardrobe.example.com'});
 assert.equal(result.url,`https://wardrobe.example.com/photo/${id}`);
 assert.equal(result.local,false);
});
test('an app opened via Wi-Fi IP keeps that reachable origin and port',()=>{
 const result=resolveLocalDelivery(record,{origin:'http://192.168.1.20:8080'});
 assert.equal(result.url,`http://192.168.1.20:8080/photo/${id}`);
 assert.equal(result.local,true);
});
test('localhost uses the server-detected LAN address',()=>{
 assert.equal(resolveLocalDelivery(record,{origin:'http://localhost:8000'}).url,record.url);
});
test('explicit server origin and client override retain priority',()=>{
 assert.equal(resolveLocalDelivery({...record,baseUrlExplicit:true},{origin:'https://wardrobe.example.com'}).url,record.url);
 const result=resolveLocalDelivery({...record,baseUrlExplicit:true},{origin:'http://localhost:8000',override:'http://192.168.1.33:9000/'});
 assert.equal(result.downloadUrl,`http://192.168.1.33:9000/download/${id}`);
});
test('a loopback-only configuration never produces a phone QR',()=>{
 for(const host of ['127.0.0.1','localhost','[::1]','0.0.0.0']){
  assert.throws(()=>resolveLocalDelivery({...record,url:`http://${host}:8000/photo/${id}`},{origin:'http://localhost:8000'}),/لم يُكتشف/);
 }
});
test('rejects malformed image IDs and non-origin overrides',()=>{
 assert.throws(()=>resolveLocalDelivery({...record,id:'../../file'},{origin:'http://localhost:8000'}));
 for(const override of ['javascript:alert(1)','https://user:pass@example.com','http://192.168.1.20:8000/wrong-path']){
  assert.throws(()=>resolveLocalDelivery(record,{origin:'http://localhost:8000',override}));
 }
});
test('changing the selected adapter keeps the existing photo ID and its download',()=>{
 const first=resolveLocalDelivery(record,{origin:'http://localhost:8000'});
 const corrected=resolveLocalDelivery(record,{origin:'http://localhost:8000',override:'http://192.168.7.20:8080'});
 assert.equal(new URL(first.url).pathname,new URL(corrected.url).pathname);
 assert.equal(corrected.url,`http://192.168.7.20:8080/photo/${id}`);
 assert.equal(corrected.downloadUrl,`http://192.168.7.20:8080/download/${id}`);
 assert.equal(corrected.local,true);
});
test('clearing an operator override restores the server default',()=>{
 const configured={...record,baseUrlExplicit:true,url:`http://192.168.7.50:8000/photo/${id}`};
 assert.equal(resolveLocalDelivery(configured,{origin:'http://localhost:8000',override:''}).url,configured.url);
});
