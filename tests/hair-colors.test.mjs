import test from 'node:test';
import assert from 'node:assert/strict';
import { recolorHairPixels } from '../src/hair-colors.js';

const fixture=()=>{
  const data=new Uint8ClampedArray(4*274);
  [[38,153,213,255],[245,233,217,255],[226,176,66,210],[154,102,33,255]].forEach((p,n)=>data.set(p,(270+n)*4));
  return data;
};
test('original blonde and unrecognized colors preserve the exact pixels',()=>{
  for(const id of ['blonde','missing',undefined]){
    const data=fixture(),before=data.slice();recolorHairPixels(data,1,id);assert.deepEqual(data,before);
  }
});
test('hair colors preserve skin, white fabric and alpha',()=>{
  for(const id of ['black','red','brown']){
    const data=fixture(),before=data.slice();recolorHairPixels(data,1,id);
    assert.deepEqual(data.slice(270*4,272*4),before.slice(270*4,272*4));
    for(let i=3;i<data.length;i+=4)assert.equal(data[i],before[i]);
    assert.notDeepEqual(data.slice(272*4,273*4),before.slice(272*4,273*4));
  }
});
test('different colors stay distinct and preserve strand lighting',()=>{
  const samples=['black','red','brown'].map(id=>{const data=fixture();recolorHairPixels(data,1,id);
    const bright=data[272*4]+data[272*4+1]+data[272*4+2];
    const shadow=data[273*4]+data[273*4+1]+data[273*4+2];assert(bright>shadow);return data.slice(272*4,273*4).join(',');
  });
  assert.equal(new Set(samples).size,3);
});
test('the top of the cap and transparent pixels are never tinted',()=>{
  const data=fixture();data.set([255,220,90,255],0);data.set([255,220,90,0],272*4);const before=data.slice();
  recolorHairPixels(data,1,'black');assert.deepEqual(data.slice(0,4),before.slice(0,4));assert.deepEqual(data.slice(272*4,273*4),before.slice(272*4,273*4));
});
