import { CATALOG } from '../config/assets-config.js';

const groups = {
  acc_glasses:'eyewear',acc_sunglasses:'eyewear',
  acc_beard:'beard',acc_beard_short:'beard',acc_beard_full:'beard',acc_goatee:'beard',
  acc_moustache_classic:'moustache',acc_moustache_curled:'moustache',acc_moustache_fine:'moustache',
  acc_coffee:'right-hand',acc_notebook:'right-hand',
  acc_scarf:'neckwear',acc_bowtie:'neckwear',acc_camera:'pendant',acc_lanyard:'pendant',
};
const known = new Set(CATALOG.accessories.map(item=>item.id));

/** Accepts the previous single-ID state as well as the new immutable array. */
export function selectedAccessories(value) {
  const result=[];
  for(const id of Array.isArray(value)?value:[value]) {
    if(id==='acc_none'||!known.has(id)||result.includes(id))continue;
    const group=groups[id];
    if(group){const previous=result.findIndex(other=>groups[other]===group);if(previous>=0)result.splice(previous,1);}
    result.push(id);
  }
  return result;
}
export function toggleAccessory(value,id) {
  if(id==='acc_none')return [];
  const selected=selectedAccessories(value);
  if(selected.includes(id))return selected.filter(other=>other!==id);
  return selectedAccessories([...selected,id]);
}
export function accessorySelected(value,id) {
  const selected=selectedAccessories(value);
  return id==='acc_none'?selected.length===0:selected.includes(id);
}
export function hasAccessory(state,id){return accessorySelected(state.accessories,id);}
export function orderedAccessories(value) {
  const order={acc_backpack:0,acc_scarf:10,acc_bowtie:10,acc_camera:12,acc_lanyard:12,acc_beard:20,acc_beard_short:20,acc_beard_full:20,acc_goatee:20,acc_moustache_classic:21,acc_moustache_curled:21,acc_moustache_fine:21,acc_glasses:30,acc_sunglasses:30,acc_headphones:32,acc_watch:40,acc_notebook:45,acc_coffee:45};
  return selectedAccessories(value).sort((a,b)=>(order[a]??25)-(order[b]??25)||a.localeCompare(b));
}
