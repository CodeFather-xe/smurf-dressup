import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_STATE } from '../config/assets-config.js';
import { accessorySelected, selectedAccessories, toggleAccessory, orderedAccessories } from '../src/accessory-selection.js';

test('Previous single-accessory selections and empty defaults remain compatible',()=>{
  assert.deepEqual(selectedAccessories('acc_beard'),['acc_beard']);
  for(const value of [undefined,null,'acc_none','unknown',DEFAULT_STATE.accessories])assert.deepEqual(selectedAccessories(value),[]);
  assert(accessorySelected([], 'acc_none'));
});
test('Several independent accessories can be added and individually removed without mutating a snapshot',()=>{
  const original=Object.freeze(['acc_glasses','acc_watch']);
  const added=toggleAccessory(original,'acc_beard_short');
  assert.deepEqual(added,['acc_glasses','acc_watch','acc_beard_short']);
  assert.deepEqual(toggleAccessory(added,'acc_watch'),['acc_glasses','acc_beard_short']);
  assert.deepEqual(original,['acc_glasses','acc_watch']);
  assert.deepEqual(toggleAccessory(added,'acc_none'),[]);
});
test('Replacing glasses preserves accessories in other locations',()=>{
  assert.deepEqual(toggleAccessory(['acc_glasses','acc_watch','acc_beard_short'],'acc_sunglasses'),['acc_watch','acc_beard_short','acc_sunglasses']);
});
test('Only one object is held in the right hand and only one neck pendant is worn',()=>{
  assert.deepEqual(toggleAccessory(['acc_watch','acc_coffee'],'acc_notebook'),['acc_watch','acc_notebook']);
  assert.deepEqual(toggleAccessory(['acc_camera','acc_backpack'],'acc_lanyard'),['acc_backpack','acc_lanyard']);
});
test('A beard and moustache can coexist while another beard replaces the first one',()=>{
  assert.deepEqual(toggleAccessory(['acc_beard','acc_moustache_curled','acc_glasses'],'acc_goatee'),['acc_moustache_curled','acc_glasses','acc_goatee']);
});
test('Compositing order is independent of the order in which compatible accessories were chosen',()=>{
  const ids=['acc_glasses','acc_beard_full','acc_backpack','acc_coffee','acc_watch','acc_moustache_fine'];
  assert.deepEqual(orderedAccessories(ids),orderedAccessories([...ids].reverse()));
  assert(orderedAccessories(ids).indexOf('acc_beard_full')<orderedAccessories(ids).indexOf('acc_moustache_fine'));
});
test('Malformed duplicate and conflicting persisted selections resolve to the most recent valid piece',()=>{
  assert.deepEqual(selectedAccessories(['unknown','acc_glasses','acc_watch','acc_glasses','acc_sunglasses',null]),['acc_watch','acc_sunglasses']);
});
