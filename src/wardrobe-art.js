// Additional fitted garments use the same body landmarks as the original wardrobe.
export const BODY_RIG = Object.freeze({x:263.5,y:536,sx:.54,sy:.5});
// Sleeves cover the wrist with a curved cuff; the entire arm remains behind them.
export const SLEEVE_CUFFS = 'M142 586 Q179 615 243 630 L255 608 Q195 594 156 564 Z M882 586 Q845 615 781 630 L769 608 Q829 594 868 564 Z';
export const SHORT_TOPS = new Set(['top_tee','top_polo','top_sport','top_pearl']);
export const BARE_LEG_BOTTOMS = new Set(['bottom_shorts','bottom_skirt','bottom_denim_shorts','bottom_pleated','bottom_tiered']);
export const EXTRA_ACCESSORIES = ['acc_scarf','acc_bowtie','acc_backpack','acc_camera','acc_lanyard','acc_watch'];
export function extraGarment(id,{p,LONGTOP,TORSO,PANTS}) {
 const palettes={
  top_denim:['#90adc5','#5e83a3','#355776'],top_cardigan:['#bc91aa','#996d8b','#6c466b'],
  top_striped:['#5a768b','#344f68','#263a50'],top_raincoat:['#f5cc68','#dcaa3d','#ad7a27'],
  top_polo:['#82bbba','#448c8d','#296566'],top_sport:['#84b9e4','#3d82c1','#255b91'],
  top_pearl:['#fff9e8','#e7ddca','#bcb3a3'],top_lilac:['#d1b5db','#aa85bd','#775c91'],
  top_rose:['#eab9b4','#cc8e92','#9f626f'],
  bottom_pleated:['#d6bde2','#b08ac4','#795b93'],bottom_tiered:['#9bd6cb','#62aaa1','#3c7e7e'],
  bottom_cargo:['#a4ad80','#7c8b62','#566640'],bottom_chinos:['#e1cc9e','#c4aa7b','#9c835c'],
  bottom_track:['#637b98','#3b5371','#233b57'],bottom_black:['#82908e','#526463','#354a4b'],
  bottom_denim_shorts:['#89acc6','#5d87a8','#3d617e'],
 };
 const colors=palettes[id];if(!colors)return null;
 const short=SHORT_TOPS.has(id),silhouette=short?TORSO:LONGTOP;
 let art='';
 if(id.startsWith('top_')){
  art=p(silhouette,'url(#fabric)','#3e555b',2)+p(silhouette,'url(#shade)');
  if(id==='top_pearl'){
   art+=p('M447 269 Q512 309 577 269 L603 316 Q577 369 519 332 L512 313 L503 332 Q447 369 421 316 Z','#fffdf3','#b5ab9d',3)
    +p('M504 340 H520 V733 H504 Z','#d3c7b9')
    +[388,467,546,625,704].map(y=>`<circle cx="512" cy="${y}" r="7" fill="#fffdf6" stroke="#b1a295" stroke-width="2"/>`).join('')
    +p('M257 417 L326 452 M700 452 L769 417','none','#c5b4b3',12)
    +p('M281 773 Q511 815 743 773','none','#fff5e2',9);
  }else if(id==='top_lilac'){
   art+=p('M447 269 Q512 307 577 269 L589 294 Q512 345 435 294 Z','#e6d4e7')
    +p('M281 771 Q512 813 743 771','none','#d7c1df',14)
    +p('M589 437 Q575 477 593 517 M588 484 Q554 479 558 460 M586 477 Q613 474 614 454','none','#618b7a',6)
    +[0,72,144,216,288].map(a=>`<ellipse cx="589" cy="416" rx="12" ry="22" transform="rotate(${a} 589 438)" fill="#f9e7db" stroke="#c8a9bf" stroke-width="2"/>`).join('')
    +'<circle cx="589" cy="438" r="12" fill="#e3b461"/>'
    +p('M365 558 L355 667 M658 558 L669 667','none','#dcc6e24d',6);
  }else if(id==='top_rose'){
   art+=p('M448 270 Q472 323 513 355 Q557 323 576 270 L594 285 Q556 355 513 381 Q469 355 429 285 Z','#f3cec4','#b27d85',2)
    +p('M513 381 Q550 531 656 640','none','#efd0c3',9)
    +p('M303 674 Q494 713 718 666 L727 705 Q508 752 295 712 Z','#b97783')
    +p('M627 696 Q579 651 574 688 Q574 715 626 706 Q675 655 687 687 Q695 714 639 707 L670 761 L644 750 L627 712 L607 760 L586 773 Z','#f0b9b5','#a76878',3)
    +'<ellipse cx="632" cy="701" rx="13" ry="11" fill="#cb8d99"/>';
  }else if(id==='top_denim'){
   art+=p('M446 270 L392 332 L453 383 L511 310 L571 383 L634 332 L577 270 Q511 309 446 270 Z','#aec3cf','#456a86',3)
    +p('M502 326 H522 V806 H502 Z','#7598b1')
    +p('M370 432 H468 V536 Q419 564 370 536 Z M557 432 H655 V536 Q607 564 557 536 Z','#7297b2','#b0c3cd',3)
    +p('M370 432 H468 V458 L419 482 L370 458 Z M557 432 H655 V458 L607 482 L557 458 Z','#9eb9ca','#4e7798',3)
    +[385,475,565,655,745].map(y=>`<circle cx="512" cy="${y}" r="7" fill="#d8b878"/>`).join('')
    +p('M285 774 Q511 817 739 774 M361 589 L425 562 M600 562 L664 589','none','#bcc9c7',4);
  }else if(id==='top_cardigan'){
   art+=p('M450 273 L511 400 L574 273 L600 285 L527 430 V809 H499 V430 L425 285 Z','#dfbac7','#825771',3)
    +p('M358 582 L456 598 L449 713 Q402 727 354 706 Z M568 598 L666 582 L670 706 Q625 727 576 713 Z','#bd92ab','#80596f',3)
    +[470,550,630,710,780].map(y=>`<circle cx="512" cy="${y}" r="8" fill="#f1d8c8" stroke="#795569" stroke-width="2"/>`).join('')
    +p('M284 774 Q512 816 740 774','none','#d4abc0',10);
  }else if(id==='top_striped'){
   art+=`<clipPath id="sweater"><path d="${LONGTOP}"/></clipPath><g clip-path="url(#sweater)">`+[370,470,570,670].map(y=>p(`M120 ${y} H901 V${y+37} H120 Z`,'#eee7d2')).join('')+'</g>'
    +p('M447 270 Q512 309 575 270 L589 291 Q512 343 434 291 Z','#d6d4bd')
    +p('M274 767 Q512 813 750 767 L754 795 Q512 842 270 795 Z','#253c53');
  }else if(id==='top_raincoat'){
   art+=p('M445 270 Q392 259 376 305 Q396 366 469 370 L490 312 Q512 329 535 312 L556 370 Q627 367 650 305 Q634 259 577 270 Q512 304 445 270 Z','#f4d177','#a17e35',3)
    +p('M505 321 H520 V809 H505 Z','#796d42')
    +p('M347 548 L458 572 L439 682 L328 656 Z M568 572 L679 548 L699 656 L587 682 Z','#d3a039','#98732c',3)
    +p('M347 548 L458 572 L452 603 L340 579 Z M568 572 L679 548 L686 579 L574 603 Z','#f6d478')
    +p('M279 743 Q511 789 745 743','none','#fff2b5',9)
    +p('M511 410 V442','none','#e9e0c5',8);
  }else if(id==='top_polo'){
   art+=p('M447 269 L408 311 L469 365 L512 311 L557 365 L616 311 L577 269 Q512 307 447 269 Z','#d9eadb','#326d70',3)
    +p('M499 310 H525 V424 H499 Z','#d9eadb')
    +[348,388].map(y=>`<circle cx="512" cy="${y}" r="5" fill="#438387"/>`).join('')
    +p('M568 444 H635 V509 Q602 529 568 509 Z','#70a9aa','#b5d4c9',3)
    +p('M256 416 L325 451 M700 451 L770 416','none','#d1e0cb',12);
  }else if(id==='top_sport'){
   art+=p('M379 284 L440 280 L387 459 L333 445 Z M645 284 L584 280 L638 459 L692 445 Z','#e4f0ee')
    +p('M447 270 Q511 305 575 270 L587 291 Q512 340 435 291 Z','#1f537d')
    +p('M280 701 Q511 746 744 701 L750 745 Q512 790 274 745 Z','#d9eeee')
    +`<text x="512" y="580" text-anchor="middle" font-family="Arial,sans-serif" font-size="131" font-weight="bold" fill="#f3f6e8">07</text>`
    +p('M257 417 L326 452 M700 452 L769 417','none','#c9e4e5',11);
  }
  if(!short)art+=p(SLEEVE_CUFFS,colors[2]);
  art+=p('M349 471 Q338 510 351 542 M676 471 Q688 510 675 542','none','#163d4928',5);
 }else if(id==='bottom_pleated'||id==='bottom_tiered'){
  const skirt='M301 660 Q512 756 724 660 L796 1038 Q510 1139 229 1038 Z';
  art=p(skirt,'url(#fabric)',colors[2],3)+p(skirt,'url(#shade)')
   +p('M301 674 Q510 770 724 674 L733 718 Q514 812 291 718 Z',colors[2]);
  if(id==='bottom_pleated'){
   art+=p('M345 762 L291 1024 M427 790 L398 1055 M512 802 V1070 M597 790 L626 1055 M679 762 L734 1024','none',colors[2]+'88',12)
    +p('M369 775 L335 1038 M452 798 L442 1062 M572 798 L584 1062 M655 775 L690 1038','none',colors[0]+'aa',6)
    +p('M244 1035 Q511 1127 781 1035','none','#ecd7ee',8);
  }else{
   art+=p('M276 813 Q512 899 750 813 L762 872 Q512 963 262 872 Z',colors[0],colors[2],2)
    +p('M245 964 Q510 1055 780 964 L796 1038 Q510 1139 229 1038 Z',colors[1],colors[2],2)
    +p('M271 869 Q512 957 754 869 M240 1035 Q512 1128 785 1035','none','#c6e4d4',8)
    +p('M345 747 L329 801 M679 747 L695 801 M344 922 L335 958 M678 922 L687 958','none','#27646633',6);
  }
 }else if(id==='bottom_denim_shorts'){
  art=p('M302 640 Q510 766 714 640 Q741 655 733 763 L745 936 Q644 961 551 932 L536 881 Q513 893 489 882 L471 934 Q371 961 275 936 L290 760 Q278 663 302 640 Z','url(#fabric)','#365871',3)
   +p('M295 715 Q510 776 727 715 M304 910 Q384 933 472 909 M553 909 Q639 933 726 910','none','#bed0d5',9)
   +p('M510 761 L510 851 M328 743 Q326 802 393 818 M697 743 Q699 802 632 818','none','#c1c4a4',4)
   +p('M346 844 L402 858 M611 854 L673 840','none','#bed0d5',5);
 }else{
  art=p(PANTS,'url(#fabric)','#3f5968',2)+p(PANTS,'url(#shade)')
   +p('M299 710 Q510 779 726 710 M510 756 L510 857 Q507 880 480 889','none','#243e4d55',5)
   +p('M320 1031 Q372 1049 437 1030 M588 1030 Q652 1049 708 1031','none','#19374928',7);
  if(id==='bottom_cargo')art+=p('M301 836 L409 848 L401 958 L292 949 Z M620 848 L726 836 L737 949 L627 958 Z','#8c9b71','#576747',3)
   +p('M301 836 L409 848 L407 877 L299 868 Z M620 848 L726 836 L729 868 L622 877 Z','#b0b88c')
   +p('M302 1095 Q372 1114 453 1095 M552 1095 Q642 1118 750 1095','none','#9ba783',8);
  if(id==='bottom_chinos')art+=p('M330 742 L372 818 M695 742 L652 818 M398 841 L371 1081 M625 841 L655 1081','none','#866f4d55',4)
   +p('M302 1098 Q372 1117 453 1098 M552 1098 Q642 1121 750 1098','none','#e7d6b2',10);
  if(id==='bottom_track')art+=p('M306 745 Q302 939 286 1077 M323 749 Q320 939 303 1081 M708 745 Q723 941 730 1077 M691 749 Q705 941 713 1081','none','#d7e6e3',7)
   +p('M504 762 L483 821 M520 762 L541 821','none','#e8eddd',5);
  if(id==='bottom_black')art+=p('M329 746 Q337 817 409 821 M695 746 Q687 817 615 821 M300 1093 Q372 1114 453 1093 M552 1093 Q642 1118 750 1093','none','#abb7a1',4)
   +p('M345 914 L413 923 M611 920 L674 908','none','#728783',6);
 }
 return {art,colors};
}

export function extraAccessory(id,{illustrated=false,longSleeves=false}={}) {
 const p=(d,fill,stroke='none',sw=3)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
 let front='',back='',crop;
 if(id==='acc_scarf'){
  front=p('M472 668 Q541 696 607 668 L607 700 Q544 730 474 703 Z','#a65558','#733d49')
   +p('M549 704 L594 704 L621 836 L580 851 Z','#be7470','#733d49')
   +p('M580 818 L614 805 M585 834 L617 822','none','#efcab1',5)
   +p('M484 687 Q542 713 597 688','none','#d89589',5)
   +p('M580 850 L584 861 M591 847 L595 858 M603 842 L608 852 M615 838 L620 848','none','#733d49',4);crop=[460,656,180,217];
 }else if(id==='acc_bowtie'){
  front=p('M492 677 Q538 703 586 677 L584 713 Q540 693 493 714 Z','#bc7772','#723f4c')
   +p('M532 685 Q541 680 549 685 L549 707 Q540 713 532 707 Z','#ddaaa0','#723f4c')
   +p('M503 691 L529 697 M552 697 L577 691','none','#e6b9a7',3);crop=[474,659,130,78];
 }else if(id==='acc_backpack'){
  back=p('M484 691 Q491 650 537 655 L653 655 Q698 658 706 707 L718 879 Q705 918 659 920 L517 911 Q477 903 474 870 Z','#347b78','#205b61',4)
   +p('M535 658 Q534 630 571 628 Q610 626 615 657','none','#28545b',13)
   +p('M499 781 L684 782 L691 875 Q593 895 498 867 Z','#4e9790','#205b61',4)
   +p('M513 796 H675','none','#d5c6a0',5)
   +p('M665 796 V817','none','#f0d9aa',6)
   +p('M650 683 Q680 687 681 723','none','#78b5a5',5);
  front=p('M459 676 Q424 727 448 823 M622 676 Q655 733 630 823','none','#224b55',17)
   +p('M459 676 Q424 727 448 823 M622 676 Q655 733 630 823','none','#78b1a5',10)
   +p('M437 782 L454 780 L457 801 L441 803 Z M623 781 L639 784 L635 805 L619 802 Z','#d6c299','#526c64',2);crop=[415,618,320,316];
 }else if(id==='acc_camera'){
  front=p('M476 675 L511 840 M604 675 L568 840','none','#394b56',8)
   +p('M488 825 H513 L521 812 H560 L569 825 H591 Q603 825 603 840 V902 Q603 914 590 914 H487 Q476 914 476 900 V841 Q476 825 488 825 Z','#566c75','#243e4c',4)
   +p('M481 844 H599 V891 H481 Z','#b1c3be')
   +'<circle cx="541" cy="871" r="35" fill="#314c5c" stroke="#e2d3ac" stroke-width="5"/><circle cx="541" cy="871" r="24" fill="#2d708c"/><circle cx="536" cy="865" r="12" fill="#489aac"/><circle cx="530" cy="859" r="6" fill="#d7f4e7"/>'
   +p('M575 833 H590 V844 H575 Z','#f3e4c5');crop=[461,661,159,266];
 }else if(id==='acc_lanyard'){
  front=p('M491 676 L533 802 L548 802 L590 676','none','#2b8998',9)
   +p('M528 799 H552 V813 H528 Z','#d3c29c','#647978',2)
   +p('M502 811 H577 Q582 811 582 818 V903 Q582 911 575 911 H504 Q498 911 498 903 V818 Q498 811 502 811 Z','#fbf2dc','#56766e',3)
   +p('M499 813 H580 V838 H499 Z','#3b8e98')
   +'<circle cx="523" cy="858" r="10" fill="#78b7bf"/>'+p('M509 885 Q510 868 523 869 Q537 869 538 885 Z','#78b7bf')
   +p('M548 851 H569 M548 862 H569 M548 873 H566 M510 898 H568','none','#99a493',3);crop=[479,664,126,259];
 }else if(id==='acc_watch'){
  if(illustrated){
   const {x,y,sx,sy}=BODY_RIG,wx=longSleeves?159:188,wy=longSleeves?677:619;
   // The strap runs across the wrist; its face follows the forearm, below a long cuff.
   front=`<g transform="translate(${x} ${y}) scale(${sx} ${sy})"><g transform="translate(${wx} ${wy}) rotate(32)">`
    +p('M-47 -17 Q0 -24 47 -17 L47 17 Q0 24 -47 17 Z','#295964','#173f4d',3)
    +p('M-46 -11 Q0 -18 46 -11','none','#58909a',3)
    +'<rect x="-29" y="-35" width="58" height="70" rx="14" fill="#d1c7aa" stroke="#3b5860" stroke-width="4"/><rect x="-22" y="-27" width="44" height="54" rx="9" fill="#193b4d"/>'
    +p('M0 -17 V1 L12 9','none','#e0f7e9',4)
    +p('M-12 -22 H5','none','#659ba4',3)
    +'<circle cx="0" cy="1" r="3" fill="#e8f8ed"/><rect x="29" y="-7" width="6" height="15" rx="3" fill="#6f8381"/></g></g>';
   crop=[x+wx*sx-50,y+wy*sy-50,100,100];
  }else{
   front='<g transform="translate(367 871) rotate(28)">'+p('M-15 -40 H15 L16 43 H-16 Z','#35646b','#254c55',2)
   +'<rect x="-21" y="-24" width="42" height="49" rx="11" fill="#c8c9b4" stroke="#435a5c" stroke-width="3"/><rect x="-15" y="-17" width="30" height="35" rx="6" fill="#264957"/>'
   +p('M0 -10 V1 L9 7','none','#dbedd7',3)+'<circle cx="0" cy="1" r="2" fill="#dbedd7"/></g>';crop=[323,821,89,101];
  }
 }else return null;
 const wrap=s=>`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">${s}</svg>`;
 return {front:wrap(front),back:back?wrap(back):null,crop};
}
