/** Painted sprites + independently selectable expressions and fitted clothing.
 * Coordinate spaces are deliberately explicit: head tiles 887², body 1024×1536.
 * All compositing is local Canvas 2D; no WebGL or external image requests.
 */
import { CATALOG, EYE_COLORS, HAIR_COLORS, DEFAULT_STATE } from '../config/assets-config.js';
import {extraGarment, extraAccessory, SHORT_TOPS, BARE_LEG_BOTTOMS, EXTRA_ACCESSORIES, BODY_RIG, SLEEVE_CUFFS} from './wardrobe-art.js';
import { hasAccessory, orderedAccessories } from './accessory-selection.js';
import { PORTRAIT_ACCESSORIES, portraitSvg } from './portrait-details.js';
import { recolorHairPixels } from './hair-colors.js';
import { NOSE_SCALE, softenNose } from './nose-shape.js';
const W=1080,H=1350;
const extraAccessoryImages=new Map();
const portraitImages=new Map();
const BODY=BODY_RIG;
const HEAD={x:230.6,y:106,s:.68};
const garmentCache=new Map();
const makeCanvas=(w=W,h=H)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const path=(ctx,d,fill,stroke=null,width=2)=>{const p=new Path2D(d);if(fill){ctx.fillStyle=fill;ctx.fill(p);}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke(p);}};
const ellipse=(ctx,x,y,rx,ry,fill,stroke=null,width=2)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}};
function gradient(ctx,x0,y0,x1,y1,stops){const g=ctx.createLinearGradient(x0,y0,x1,y1);stops.forEach(([p,c])=>g.addColorStop(p,c));return g;}
async function image(src){const i=new Image();i.src=src;await i.decode();return i;}
// Tight runtime sprite masks exclude the source artwork's diffuse outer glow.
const SKIN=`M445 204 C445 171 574 171 575 204 L575 251 Q576 274 620 282 Q682 289 714 350 C746 413 780 491 830 552 L878 614 Q945 645 980 708 Q1010 767 1003 797 Q1000 820 978 820 Q976 853 953 857 Q934 864 917 842 Q900 872 873 862 Q848 858 836 835 Q818 863 791 850 Q768 837 771 787 Q754 787 742 769 Q731 755 748 726 L770 677 Q782 650 786 632 Q756 600 727 554 L665 432 Q700 556 715 646 Q723 702 692 715 Q511 768 333 714 Q297 697 305 646 Q316 538 364 430 L301 550 Q267 600 236 632 Q243 661 255 686 L279 734 Q286 755 275 769 Q258 792 235 780 L218 760 Q225 831 200 850 Q174 870 150 849 Q134 870 108 858 Q86 872 62 854 Q39 847 39 819 Q20 818 19 793 Q16 741 45 700 Q80 644 143 614 L190 550 Q238 478 277 390 Q305 310 353 291 Q391 279 425 274 Q443 268 445 247 Z`;
const SHOES=`M284 1080 Q246 1088 250 1115 C152 1103 78 1150 60 1212 Q37 1285 85 1331 Q134 1383 245 1370 Q374 1355 453 1310 Q491 1290 492 1242 Q493 1160 459 1121 Q470 1105 450 1085 Z M571 1080 Q544 1097 540 1122 Q514 1150 510 1216 Q502 1287 542 1313 Q620 1361 744 1375 Q862 1386 919 1339 Q970 1300 951 1228 Q934 1153 864 1124 Q815 1104 764 1114 Q770 1090 740 1078 Z`;
const PANTS=`M302 640 Q278 659 286 734 L292 879 Q276 973 275 1068 Q247 1092 251 1119 Q341 1150 463 1121 Q473 1103 451 1077 L478 904 Q512 892 545 904 L560 1075 Q536 1106 540 1124 Q650 1154 764 1118 Q769 1091 741 1068 L733 870 Q744 730 725 659 L714 640 Q715 692 687 712 Q510 773 333 712 Q302 696 302 640 Z`;
const TORSO=`M447 270 Q419 283 379 284 Q328 288 304 329 L251 429 L325 467 L353 419 Q314 561 280 701 Q272 746 270 795 Q512 842 754 795 Q752 746 744 701 Q710 561 672 419 L700 467 L775 429 L722 329 Q697 288 645 284 Q606 282 575 270 Q513 305 447 270 Z`;
const LONGTOP=`M447 267 Q418 279 376 282 Q331 287 304 329 Q268 393 217 449 L142 586 Q179 615 243 630 L344 506 L366 425 Q314 561 280 701 Q272 746 270 795 Q512 842 754 795 Q752 746 744 701 Q710 561 658 425 L680 506 L781 630 Q845 615 882 586 L807 449 Q755 388 722 329 Q695 287 649 282 Q604 279 575 267 Q512 301 447 267 Z`;
const longSleeves=id=>!['top_classic','top_vest'].includes(id)&&!SHORT_TOPS.has(id);
const defs=`<defs>
<linearGradient id="fabric" x1=".1" y1="0" x2=".9" y2="1"><stop stop-color="var(--light)"/><stop offset=".48" stop-color="var(--mid)"/><stop offset="1" stop-color="var(--dark)"/></linearGradient>
<linearGradient id="cream" x2=".8" y2="1"><stop stop-color="#fffef5"/><stop offset=".55" stop-color="#eee8d7"/><stop offset="1" stop-color="#c9c8bb"/></linearGradient>
<linearGradient id="shade" x2="1" y2="0"><stop stop-color="#113946" stop-opacity=".25"/><stop offset=".18" stop-color="#fff" stop-opacity=".1"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset=".86" stop-color="#153b46" stop-opacity=".06"/><stop offset="1" stop-color="#153b46" stop-opacity=".2"/></linearGradient>
<linearGradient id="pink" x2=".9" y2="1"><stop stop-color="#fbb8c0"/><stop offset=".5" stop-color="#df879f"/><stop offset="1" stop-color="#ad587c"/></linearGradient>
</defs>`;
const p=(d,fill,stroke='',sw=3)=>`<path d="${d}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"`:''}/>`;
const folds=`${p('M353 435 Q344 487 357 516 M672 435 Q684 480 669 516 M321 735 Q359 752 385 746 M702 736 Q667 752 641 747','none','#163d4926',6)}`;
function garmentSvg(id){
 let art='',colors=['#fbfaf2','#ece8dc','#c2c7bc'];
 const extra=extraGarment(id,{p,LONGTOP,TORSO,PANTS});
 if(extra){art=extra.art;colors=extra.colors;}else
 if(id.startsWith('top_')){
  if(id==='top_classic')return '';
  if(id==='top_uni_hoodie')colors=['#b9c9a4','#8da285','#617968'];
  if(id==='top_tee')colors=['#f9d499','#e9b363','#c58a42'];
  if(id==='top_varsity')colors=['#b67569','#94504f','#623d42'];
  if(id==='top_vest')colors=['#e6c58b','#c09b60','#967249'];
  const silhouette=id==='top_tee'?TORSO:LONGTOP;
  if(id==='top_vest'){
   art=p('M439 275 Q385 278 353 309 L370 440 L308 779 Q357 802 434 789 L459 321 Z','url(#fabric)','#7e653c',3)+p('M585 275 Q637 278 671 309 L655 440 L718 779 Q663 802 590 789 L565 321 Z','url(#fabric)','#7e653c',3)+p('M439 278 L395 363 L448 402 L467 314 Z','#e5c58c')+p('M585 278 L630 363 L578 402 L558 314 Z','#e5c58c')+p('M348 556 L430 566 L420 666 L337 657 Z','#a98550','#81633d')+p('M595 566 L676 556 L687 657 L605 666 Z','#a98550','#81633d')+p('M348 557 L430 567 L423 594 L343 585 Z','#d7b77c')+p('M595 567 L675 557 L682 585 L601 594 Z','#d7b77c');
  }else{
   art=p(silhouette,'url(#fabric)','#49666a',2)+p(silhouette,'url(#shade)');
   if(id==='top_varsity'){
    art+=p('M376 283 Q331 289 305 330 Q270 393 217 449 L142 586 Q179 615 243 630 L344 506 L366 425 L381 365 Z','url(#cream)')+p('M649 283 Q696 289 721 330 Q755 393 807 449 L882 586 Q845 615 781 630 L680 506 L658 425 L645 365 Z','url(#cream)')+p('M501 303 L524 303 L524 816 L501 816 Z','#f0ddbd')+p('M450 270 Q511 321 575 270 L591 292 Q513 351 434 292 Z','#364e53')+p('M274 767 Q510 813 750 767 L754 795 Q510 842 270 795 Z','#364e53')+p('M358 591 L429 558 M596 558 L668 591','none','#e8cfaa',8)+[390,465,540,615,690,765].map(y=>`<circle cx="513" cy="${y}" r="6" fill="#af8a5f"/>`).join('')+`<text x="590" y="472" font-family="Georgia,serif" font-weight="bold" font-size="81" fill="#f7ead3" stroke="#345e69" stroke-width="2">K</text>`;
   }else if(id==='top_tee'){
    art+=p('M447 269 Q512 307 575 269 L587 287 Q511 339 435 287 Z','#b6803e')+p('M257 417 L326 452 M700 452 L769 417','none','#f7d9a2',11)+p('M434 457 Q511 403 589 457 M454 476 Q513 437 570 476','none','#fff4dd',11);
   }else{
    art+=p('M447 269 Q401 267 387 296 Q398 339 454 353 L477 317 Q511 340 548 317 L570 353 Q627 339 638 296 Q625 268 576 269 Q510 307 447 269 Z','url(#fabric)','#697c782e',4)+p('M477 318 L468 450 M548 318 L557 450','none',id==='top_uni_hoodie'?'#e7e5ce':'#75969c',5)+p('M466 440 L470 458 M555 440 L559 458','none','#315c68',7)+p('M414 608 L612 608 L646 707 Q510 736 380 707 Z','url(#fabric)','#526b6c55',4)+p('M414 610 L394 655 M612 610 L632 655','none','#526b6c75',5);
    if(id==='top_uni_hoodie')art+=`<text x="512" y="525" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="72" letter-spacing="6" fill="#f5efda">UNI</text><path d="M447 546h130" stroke="#e0d6b7" stroke-width="3"/>`;
   }
   if(id!=='top_tee')art+=p(SLEEVE_CUFFS,id==='top_varsity'?'#364e53':'#648389');
   art+=folds;
  }
 }else{
  if(id==='bottom_white')return '';
  if(id==='bottom_jeans')colors=['#83a2bb','#507799','#304f70'];
  if(id==='bottom_sweats')colors=['#b1beb5','#84998c','#587065'];
  if(id==='bottom_shorts')colors=['#e0d0aa','#b9a47b','#8b7959'];
  if(id==='bottom_jeans'||id==='bottom_sweats'){
   art=p(PANTS,'url(#fabric)','#3f5968',2)+p(PANTS,'url(#shade)')+p('M299 710 Q510 779 726 710','none',id==='bottom_jeans'?'#b8b899':'#5e7566',7)+p('M510 756 L510 857 Q507 880 480 889 M329 746 Q337 817 409 821 M695 746 Q687 817 615 821 M320 1028 Q372 1046 437 1027 M588 1027 Q652 1046 708 1028','none','#1b3c4c32',8)+p('M300 1093 Q372 1114 453 1093 M552 1093 Q642 1118 750 1093','none','#c5d1c055',9);
   if(id==='bottom_sweats')art+=p('M503 763 L481 824 M520 765 L543 823','none','#efe9d4',5);
  }else if(id==='bottom_shorts'){
   art=p('M302 640 Q510 766 714 640 Q741 655 733 763 L745 936 Q644 961 551 932 L536 881 Q513 893 489 882 L471 934 Q371 961 275 936 L290 760 Q278 663 302 640 Z','url(#fabric)','#7d755f',3)+p('M295 715 Q510 776 727 715 M304 902 Q384 925 472 901 M553 901 Q639 925 726 902','none','#f1e2bd',7)+p('M510 761 L510 851 M328 743 Q326 802 393 818 M697 743 Q699 802 632 818','none','#8e7d5c',4);
  }else if(id==='bottom_skirt'){
   art=p('M301 660 Q512 756 724 660 L790 1002 Q510 1102 235 1002 Z','url(#pink)','#9c5976',3)+p('M302 674 Q510 770 722 674 L733 718 Q514 812 291 718 Z','#c36f8a')+p('M345 761 L302 994 M431 787 L412 1018 M592 787 L614 1018 M681 762 L725 994','none','#8b466c40',8)+p('M251 997 Q509 1083 774 997','none','#f4b1be',8);
  }
 }
 return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1536" viewBox="0 0 1024 1536" style="--light:${colors[0]};--mid:${colors[1]};--dark:${colors[2]}">${defs}${art}</svg>`;
}
async function garment(id){if(!garmentCache.has(id)){const svg=garmentSvg(id);garmentCache.set(id,svg?(async()=>{const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));try{return await image(url);}finally{URL.revokeObjectURL(url);}})():Promise.resolve(null));}return garmentCache.get(id);}
function eyes(ctx,id,color,female=false){
 const style=Number(id.split('_')[1]);
 const cy=female?573:550,rx=female?53:61,ry=female?66:77;
 const brow=female?'#226a91':'#135f8d';
 const drawOne=(cx,right)=>{
  const shut=style===4||(style===3&&right);
  if(shut){path(ctx,`M${cx-rx} ${cy+10} Q${cx} ${cy-38} ${cx+rx} ${cy+10}`,null,'#175a80',8);if(female)path(ctx,`M${cx+(right?rx:-rx)} ${cy+10} l${right?16:-16} -15`,null,'#204b63',5);return;}
  const white=ctx.createRadialGradient(cx-16,cy-24,5,cx,cy,ry*1.4);white.addColorStop(0,'#fffefa');white.addColorStop(.65,'#f1f6f1');white.addColorStop(1,'#a9d0dc');
  ctx.save();
  if(style===2){ctx.clip(new Path2D(`M${cx-rx-5} ${cy-9} Q${cx} ${cy+14} ${cx+rx+5} ${cy-9} V${cy+ry+8} H${cx-rx-5} Z`));}
  ctx.save();ctx.shadowColor='#13578655';ctx.shadowBlur=6;ctx.shadowOffsetY=4;ellipse(ctx,cx,cy,rx,ry,white,'#267da4',3);ctx.restore();
  ctx.save();ctx.beginPath();ctx.ellipse(cx,cy,rx-2,ry-2,0,0,Math.PI*2);ctx.clip();
  const irisY=cy+(style===2?16:9),irisR=style===5?24:style===1?35:32;
  const iris=ctx.createRadialGradient(cx-9,irisY-8,2,cx,irisY,irisR);iris.addColorStop(0,'#86cfde');iris.addColorStop(.35,color);iris.addColorStop(1,'#173e61');ellipse(ctx,cx,irisY,irisR,irisR*1.12,iris,'#1d4766',3);
  ellipse(ctx,cx,irisY,irisR*.52,irisR*.75,'#101e36');ellipse(ctx,cx-8,irisY-13,7,9,'#fff');ellipse(ctx,cx+10,irisY+13,3,4,'#d7f7ff');

  ctx.restore();ctx.restore();
  if(style===2)path(ctx,`M${cx-rx} ${cy-9} Q${cx} ${cy+14} ${cx+rx} ${cy-9}`,null,'#236b8e',4);
  if(female){path(ctx,`M${cx+(right?rx:-rx)} ${cy-9} q${right?15:-15} -6 ${right?21:-21} -23 M${cx+(right?rx-4:-rx+4)} ${cy-31} q${right?13:-13} -9 ${right?14:-14} -24`,null,'#245168',5);}
 };
 drawOne(female?380:385,false);drawOne(female?520:520,true);
 if(style!==2&&style!==4){const by=cy-ry-17;path(ctx,`M335 ${by+5} Q377 ${by-17} 419 ${by} M482 ${by} Q525 ${by-17} 563 ${by+5}`,null,brow,6);}
}
function mouth(ctx,id,female=false){
 const n=Number(id.split('_')[1]);ctx.save();ctx.translate(female?445:455,female?710:725);if(female)ctx.scale(.84,.84);
 if(n===0){path(ctx,'M-94 -27 Q-5 58 96 -28',null,'#14577d',7);path(ctx,'M-98 -31 Q-101 -20 -95 -14 M91 -31 Q101 -25 101 -15',null,'#26789b',4);path(ctx,'M-34 16 Q2 33 38 13',null,'#74c4e4',5);}
 if(n===1||n===5){const shape=n===1?'M-94 -28 Q0 4 94 -28 Q74 70 0 67 Q-76 65 -94 -28 Z':'M-92 -23 Q0 22 91 -29 Q65 56 0 56 Q-65 54 -92 -23 Z';path(ctx,shape,'#193d59','#165979',5);ctx.save();ctx.clip(new Path2D(shape));path(ctx,'M-99 -34 Q0 3 99 -34 L83 -2 Q0 29 -83 -1 Z','#fffcf1');ellipse(ctx,0,65,53,26,'#e38695');path(ctx,'M-42 54 Q0 43 39 53',null,'#f2b7b6',4);ctx.restore();}
 if(n===2){path(ctx,'M-70 -6 Q-4 32 69 -9',null,'#165b7d',7);path(ctx,'M-22 20 Q5 28 32 15',null,'#76c8e7',4);}
 if(n===3){ellipse(ctx,0,9,33,43,'#204864','#1a6384',5);path(ctx,'M-22 37 Q0 22 25 37','#e08d9a');ellipse(ctx,-10,-15,8,3,'#f5f6ed');}
 if(n===4){path(ctx,'M-85 -10 Q-1 48 91 -27 Q69 36 8 39 Q-47 36 -85 -10 Z','#20435f','#1b5b7c',4);path(ctx,'M11 31 Q39 16 59 31 L61 57 Q41 77 19 57 Z','#e998a6','#a25e79',3);path(ctx,'M39 35 L39 56',null,'#b56980',3);}
 ctx.restore();
}
function accessories(ctx,id,{thumb=false,female=false,layer='front',topId='top_classic'}={}){
 const portrait=portraitImages.get(`${id}:${female}`);
 if(portrait){if(layer==='front')ctx.drawImage(portrait,0,0);return;}
 const extra=extraAccessoryImages.get(id==='acc_watch'&&!thumb&&longSleeves(topId)?'acc_watch:long':id);
 if(extra){if((thumb||layer==='back')&&extra.back)ctx.drawImage(extra.back,0,0);if(thumb||layer==='front')ctx.drawImage(extra.front,0,0);return;}
 if(layer==='back')return;
 if(id==='acc_glasses'||id==='acc_sunglasses'){
  ctx.save();ctx.translate(0,female?16:0);const dark=id==='acc_sunglasses';
  path(ctx,'M535 469 Q539 460 543 469 M416 459 L444 469 M629 469 L663 459',null,dark?'#243742':'#5b4b36',8);
  for(const x of [491,585]){ctx.save();ctx.shadowColor='#174d5a44';ctx.shadowBlur=5;ellipse(ctx,x,480,46,54,dark?gradient(ctx,0,410,0,515,[[0,'#283b52'],[1,'#4d7a8b']]):'#b5f0ee19',dark?'#233d4c':'#8f7956',7);ctx.restore();if(dark)path(ctx,`M${x-23} 454 l28 -8`,null,'#c4e7ed99',6);}
 ctx.restore();}else if(id==='acc_headphones'){
  path(ctx,'M285 536 C235 254 848 254 804 536',null,'#1d465c',26);path(ctx,'M285 536 C244 268 840 268 804 536',null,'#478ca0',10);
  for(const [x,r]of[[285,-.16],[804,.16]]){ctx.save();ctx.translate(x,536);ctx.rotate(r);path(ctx,'M-20 -49 Q-40 -46 -39 -16 L-39 31 Q-35 55 -17 55 L17 55 Q34 51 34 28 L34 -25 Q32 -48 13 -49 Z','#23485c','#173549',3);path(ctx,'M-16 -38 Q-26 -37 -26 -15 L-26 29 Q-23 44 -10 44 L13 44 L13 -38 Z','#67bac5');ctx.restore();}
 }else if(id==='acc_beard'){
  ctx.save();ctx.translate(9,57);
  const white=gradient(ctx,0,530,0,696,[[0,'#fffdf4'],[.5,'#eee7d6'],[1,'#b9c5c4']]);
  path(ctx,'M385 525 Q374 561 388 594 Q391 633 431 650 L422 660 Q468 681 491 672 L515 697 L539 677 L562 689 L580 670 Q627 665 647 635 L642 626 Q676 591 652 526 Q637 555 612 555 Q590 543 572 558 Q544 582 520 566 Q492 584 467 557 Q445 541 421 557 Q402 555 385 525 Z',white,'#b0c3c7',2);
  path(ctx,'M423 583 Q473 637 518 611 Q565 637 616 582',null,'#b6c7c8',5);
  path(ctx,'M425 567 Q468 548 511 570 Q491 594 465 594 Q436 591 425 567 M525 570 Q570 548 614 567 Q600 591 571 594 Q544 594 525 570','#fffdf4');
  for(let i=0;i<10;i++){const x=428+i*20;path(ctx,`M${x} 630 q-6 16 3 27`,null,'#f9f7eb',3);}
 ctx.restore();}else if(id==='acc_coffee'){
  // Palm behind the cup, curled fingers in front. The relaxed hand is omitted.
  ctx.save();ctx.translate(BODY.x,BODY.y);ctx.scale(BODY.sx,BODY.sy);
  const blue=gradient(ctx,790,625,958,811,[[0,'#36b1e3'],[.48,'#269fd7'],[1,'#147eb9']]);
  const highlight=gradient(ctx,842,700,956,805,[[0,'#42b9e9'],[.55,'#2ba7de'],[1,'#1687c4']]);
  if(!thumb)path(ctx,'M786 632 Q814 609 844 611 Q866 617 883 642 L917 683 Q949 692 961 723 Q971 754 956 786 Q937 813 907 812 L851 795 Q811 775 808 737 L805 703 Q779 681 780 658 Z',blue);
  const cup=gradient(ctx,812,665,952,846,[[0,'#fff7df'],[.48,'#eee2c3'],[1,'#d4c6a1']]);
  path(ctx,'M815 664 L951 664 L935 857 Q886 877 833 857 Z',cup,'#9f9779',3);
  path(ctx,'M818 720 L947 720 L942 791 Q886 804 823 790 Z','#95714c');
  ellipse(ctx,884,759,20,23,'#fff2ce');
  path(ctx,'M809 648 Q880 633 958 648 L958 670 Q886 679 810 669 Z','#234b55','#183b43',3);
  path(ctx,'M823 648 Q882 641 944 648',null,'#598181',4);
  if(!thumb){
   path(ctx,'M808 695 Q800 679 813 671 Q829 664 839 680 L859 709 Q867 725 852 733 Q838 740 827 725 Z',highlight,'#1882bb',2);
   path(ctx,'M947 713 Q959 712 961 725 Q961 739 945 742 L902 747 Q884 746 885 734 Q885 722 902 721 Z',highlight,'#1882bb',2);
   path(ctx,'M949 744 Q963 744 961 758 Q959 771 944 773 L909 777 Q894 776 895 764 Q896 751 909 751 Z',highlight,'#1882bb',2);
   path(ctx,'M943 774 Q957 774 952 786 Q947 798 931 800 L916 801 Q902 800 904 789 Q906 779 916 779 Z',highlight,'#1882bb',2);
   path(ctx,'M907 729 L942 724 M915 758 L946 754',null,'#6ac8ea66',3);
  }
  path(ctx,'M861 620 Q844 598 860 575 M900 620 Q882 596 902 573',null,'#e8f4e8b3',5);
  ctx.restore();
 }else if(id==='acc_notebook'){
  ctx.save();ctx.translate(708,918);ctx.rotate(.13);path(ctx,'M-59 -91 L60 -91 L60 94 L-59 94 Z','#28566c','#163e52',4);path(ctx,'M-48 -85 L56 -85 L56 85 L-48 85 Z','#3c8295');path(ctx,'M-50 -90 V94',null,'#c6a661',9);path(ctx,'M-28 -38 L38 -38 M-28 -21 L26 -21 M-28 35 L31 35',null,'#d2e8db',4);for(let y=-65;y<90;y+=25)path(ctx,`M-69 ${y} h24`,null,'#e3d7b4',4);ctx.restore();
 }else if(id==='acc_none'&&thumb){ellipse(ctx,540,540,65,65,null,'#9cab99',6);path(ctx,'M494 586 L586 494',null,'#9cab99',6);}
}
export async function initIllustrated(logo){
 const [heads,body]=await Promise.all([image(new URL('../assets/artwork/smurf-heads.png',import.meta.url).href),image(new URL('../assets/artwork/smurf-body.png',import.meta.url).href)]);
 const headSprites=new Map();
 for(const female of [false,true]){
  const canvas=makeCanvas(887,887),c=canvas.getContext('2d');c.drawImage(heads,female?887:0,0,887,887,0,0,887,887);
  const pixels=c.getImageData(0,0,887,887);softenNose(pixels,{x:female?445:455,y:female?628:639,rx:female?78:100,ry:female?56:69});c.putImageData(pixels,0,0);headSprites.set(female,canvas);
 }
 const femaleHeads=new Map();
 // Tint the original gold fibers after shaping the nose, retaining the hair's shape.
 for(const color of HAIR_COLORS){
  const canvas=makeCanvas(887,887),c=canvas.getContext('2d');c.drawImage(headSprites.get(true),0,0);
  const pixels=c.getImageData(0,0,887,887);recolorHairPixels(pixels.data,887,color.id);c.putImageData(pixels,0,0);femaleHeads.set(color.id,canvas);
 }
 // Use the same reduced nose above expressions and moustache roots.
 function drawNose(ctx,female){
  ctx.save();ctx.beginPath();ctx.ellipse(female?445:455,female?628:639,(female?78:100)*NOSE_SCALE,(female?56:69)*NOSE_SCALE,0,0,Math.PI*2);ctx.clip();ctx.drawImage(headSprites.get(female),0,0);ctx.restore();
 }
 const decoded=new Map();
 const ids=[...CATALOG.tops,...CATALOG.bottoms].map(item=>item.id).filter(id=>!['top_classic','bottom_white'].includes(id));
 await Promise.all([...ids.map(garment),...[...EXTRA_ACCESSORIES,'acc_watch:long'].map(async key=>{const id=key.split(':')[0];const art=extraAccessory(id,{illustrated:true,longSleeves:key.endsWith(':long')});const decode=async svg=>{const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));try{return await image(url);}finally{URL.revokeObjectURL(url);}};extraAccessoryImages.set(key,{crop:art.crop,front:await decode(art.front),back:art.back?await decode(art.back):null});})]);
 await Promise.all([false,true].flatMap(female=>PORTRAIT_ACCESSORIES.map(async id=>{const url=URL.createObjectURL(new Blob([portraitSvg(id,{female})],{type:'image/svg+xml'}));try{portraitImages.set(`${id}:${female}`,await image(url));}finally{URL.revokeObjectURL(url);}})));
 const skin=makeCanvas(1024,1536),shoes=makeCanvas(1024,1536),pants=makeCanvas(1024,1536);
 for(const [canvas,mask]of[[skin,SKIN],[shoes,SHOES],[pants,PANTS]]){const c=canvas.getContext('2d');c.clip(new Path2D(mask));c.drawImage(body,0,0);}
 // Complete arms stay behind the opaque sleeves; the palms sit in front of the
 // shirt hem. The foreground copy starts below the cuff, so there is no wrist cut.
 // Only the coffee accessory changes the relaxed hand to a closed grip.
 const palms=makeCanvas(1024,1536),palmCtx=palms.getContext('2d');palmCtx.clip(new Path2D('M0 674 H300 V930 H0 Z M724 674 H1024 V930 H724 Z'));palmCtx.drawImage(skin,0,0);
 function exposed(ctx,canvas,state){
  ctx.save();
  if(hasAccessory(state,'acc_coffee'))ctx.clip(new Path2D('M0 0 H1024 V1536 H0 Z M726 620 H1024 V930 H726 Z'),'evenodd');
  ctx.drawImage(canvas,0,0);ctx.restore();
 }
 function drawSkin(ctx,state){exposed(ctx,skin,state);}
 function bodyTransform(ctx){ctx.translate(BODY.x,BODY.y);ctx.scale(BODY.sx,BODY.sy);}
 function drawTop(ctx,id){const art=decoded.get(id);if(art)ctx.drawImage(art,0,0);if(id==='top_kernel_hoodie')ctx.drawImage(logo,459,459,106,106);}
 // Resolve promises once, so each frame is synchronous and uses decoded local assets.
 for(const id of ids){const result=await garmentCache.get(id);decoded.set(id,result);}
 function drawBottom(ctx,id){
  if(id==='bottom_white')ctx.drawImage(pants,0,0);
  else{
   if(BARE_LEG_BOTTOMS.has(id)){const blue=gradient(ctx,285,850,735,1150,[[0,'#3facdf'],[.5,'#2599d2'],[1,'#1178b1']]);path(ctx,'M327 837 L483 848 L451 1127 Q367 1145 281 1114 Z M541 848 L692 837 L745 1114 Q659 1150 559 1127 Z',blue);}
   ctx.drawImage(decoded.get(id),0,0);
  }
 }
 function drawHead(ctx,state){
  const female=state.character==='smurfette';
  ctx.save();ctx.translate(female?237.4:HEAD.x,HEAD.y);ctx.scale(HEAD.s,HEAD.s);
  if(female)ctx.drawImage(femaleHeads.get(state.hairColor)||femaleHeads.get('blonde'),0,0);
  else ctx.drawImage(headSprites.get(false),0,0);
  const color=EYE_COLORS.find(c=>c.id===state.eyeColor)?.value||EYE_COLORS[0].value;eyes(ctx,state.eyes,color,female);mouth(ctx,state.mouth,female);
  // Nose is the foreground facial feature; restore its painted shape above the eyes.
  drawNose(ctx,female);ctx.restore();
 }
 function full(state){const out=makeCanvas();const ctx=out.getContext('2d');
  const selected=orderedAccessories(state.accessories);
  for(const id of selected)accessories(ctx,id,{layer:'back',topId:state.tops});
  ctx.save();bodyTransform(ctx);drawBottom(ctx,state.bottoms);ctx.drawImage(shoes,0,0);drawSkin(ctx,state);drawTop(ctx,state.tops);
  if(state.tops!=='top_classic')exposed(ctx,palms,state);
  ctx.restore();drawHead(ctx,state);
  for(const id of selected){
   accessories(ctx,id,{female:state.character==='smurfette',topId:state.tops});
   if(id.startsWith('acc_moustache_')){
    const female=state.character==='smurfette';ctx.save();ctx.translate(female?237.4:HEAD.x,HEAD.y);ctx.scale(HEAD.s,HEAD.s);
    drawNose(ctx,female);ctx.restore();
   }
  }return out;
 }
 function thumb(item,state){
  const out=makeCanvas(280,180),c=out.getContext('2d');let src=makeCanvas(),ctx=src.getContext('2d'),crop;
  if(item.category==='character'){src=full({...DEFAULT_STATE,character:item.id});crop=[235,120,610,1125];}
  else if(item.category==='eyes'||item.category==='mouth'){
   const female=state.character==='smurfette';ctx.save();ctx.translate(female?237.4:HEAD.x,HEAD.y);ctx.scale(HEAD.s,HEAD.s);
   if(item.category==='eyes')eyes(ctx,item.id,EYE_COLORS.find(c=>c.id===state.eyeColor)?.value||EYE_COLORS[0].value,female);else mouth(ctx,item.id,female);ctx.restore();
   crop=item.category==='eyes'?[440,413,199,139]:[458,564,166,94];
  }
  else if(item.category==='tops'){ctx.save();bodyTransform(ctx);if(item.id==='top_classic')ctx.drawImage(skin,0,0);else drawTop(ctx,item.id);ctx.restore();crop=item.id==='top_classic'?[265,663,550,310]:[328,663,421,310];}
  else if(item.category==='bottoms'){ctx.save();bodyTransform(ctx);drawBottom(ctx,item.id);ctx.drawImage(shoes,0,0);ctx.restore();crop=[285,855,510,380];}
  else {accessories(ctx,item.id,{thumb:true,female:state.character==='smurfette'});crop=extraAccessoryImages.get(item.id)?.crop||{acc_none:[455,455,170,170],acc_glasses:[409,420,268,145],acc_sunglasses:[409,420,268,145],acc_headphones:[238,276,610,329],acc_beard:[381,572,298,195],acc_coffee:[692,812,103,169],acc_notebook:[628,808,166,220]}[item.id]||item.crop;}
  const [x,y,w,h]=crop,scale=Math.min(256/w,162/h);c.drawImage(src,x,y,w,h,(280-w*scale)/2,(180-h*scale)/2,w*scale,h*scale);return out;
 }
 return {full,thumb};
}
