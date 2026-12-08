import {extraAccessory} from './wardrobe-art.js';
import { HAIR_COLORS } from '../config/assets-config.js';
import {portraitSvg} from './portrait-details.js';
// Every layer shares the same 1080 × 1350 registration grid.
const outline = '#214B60';
const wrap = body => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350" width="1080" height="1350"><g stroke="${outline}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
const path = (d,fill,extra='')=>`<path d="${d}" fill="${fill}" ${extra}/>`;
const shoes = (color='#FFFEF6') => path('M402 1038 C377 1033 335 1049 328 1083 C311 1125 360 1146 426 1136 L498 1127 Q516 1107 499 1076 L485 1039 Z',color)+path('M582 1040 L660 1041 C677 1064 734 1073 739 1102 Q739 1136 685 1137 L584 1128 Q564 1116 582 1040 Z',color);
const pants = color => path('M391 865 Q537 895 682 865 L677 1048 Q626 1070 579 1048 L551 955 Q541 940 531 957 L495 1049 Q447 1070 393 1048 Z',color);
const shirt = color => path('M421 665 Q454 649 478 650 Q540 685 602 650 Q630 653 661 670 L710 766 L663 798 L639 764 L662 917 Q540 942 412 917 L435 765 L410 801 L361 773 Z',color);
const collar = color=>path('M478 650 Q539 699 602 650 L586 698 Q538 728 493 696 Z',color);
export function svgContent(id, eyeColor='#258AC4') {
  // Preserve a complete offline fallback for every expanded catalog entry.
  const newTops={top_denim:'#6489a7',top_cardigan:'#a47795',top_striped:'#3c5871',top_raincoat:'#dfaf48',top_polo:'#4d9292',top_sport:'#4c8bc2',top_pearl:'#e7ddca',top_lilac:'#aa85bd',top_rose:'#cc8e92'};
  if(newTops[id]){
    let art=shirt(newTops[id])+collar(id==='top_raincoat'?'#f3d077':'#e1dccb');
    if(id==='top_striped')art+=path('M438 752 H638 M430 812 H645 M423 873 H653','none','stroke="#efe6d0" stroke-width="24"');
    if(id==='top_denim'||id==='top_raincoat')art+=path('M540 707 V925 M458 779 H503 V831 H455 Z M579 779 H624 V831 H579 Z','none','stroke="#e5d8b8" stroke-width="5"');
    if(id==='top_cardigan')art+=path('M495 686 L540 754 L585 686 M540 754 V925','none','stroke="#dfb6c4" stroke-width="14"')+[780,826,872,913].map(y=>`<circle cx="540" cy="${y}" r="5" fill="#ecd7bc" stroke="none"/>`).join('');
    if(id==='top_polo')art+=path('M489 684 L518 727 L540 702 L565 727 L592 684 M540 705 V756','none','stroke="#daeadb" stroke-width="9"');
    if(id==='top_sport')art+='<text x="540" y="833" text-anchor="middle" font-size="76" font-family="Arial,sans-serif" font-weight="bold" fill="#f6f5e4" stroke="none">07</text>';
    if(id==='top_pearl')art+=path('M490 685 Q510 740 539 709 Q570 740 590 685','#fff9eb','stroke-width="3"')+[754,800,846,893].map(y=>`<circle cx="540" cy="${y}" r="5" fill="#fff9eb" stroke="none"/>`).join('');
    if(id==='top_lilac')art+='<text x="580" y="805" font-size="64" fill="#f9e7db" stroke="none">✿</text>';
    if(id==='top_rose')art+=path('M500 690 L601 876 M420 878 Q540 909 659 878','none','stroke="#f3cdc3" stroke-width="10"')+path('M601 881 Q564 856 567 884 Q571 901 601 890 Q633 864 632 885 Q629 901 601 890 Z','#f3cdc3','stroke-width="2"');
    return art;
  }
  const newBottoms={bottom_cargo:'#82946a',bottom_chinos:'#c9af82',bottom_track:'#3d5775',bottom_black:'#506463'};
  if(newBottoms[id]){
    let art=pants(newBottoms[id])+shoes();
    if(id==='bottom_cargo')art+=path('M408 936 H462 V992 H405 Z M616 936 H670 V992 H617 Z','#a5b38b','stroke-width="4"');
    if(id==='bottom_track')art+=path('M414 914 L411 1037 M430 919 L427 1039 M650 919 L653 1039 M667 914 L670 1037','none','stroke="#dfebdf" stroke-width="5"');
    if(id==='bottom_chinos'||id==='bottom_black')art+=path('M420 921 L461 944 M620 944 L659 921 M541 905 V949','none','stroke="#ddd2b3" stroke-width="4"');
    return art;
  }
  if(id==='bottom_denim_shorts')return svgContent('bottom_shorts',eyeColor).replaceAll('#C5B895','#5d87a8').replaceAll('#E6DABD','#bed0d5');
  if(id==='bottom_pleated'||id==='bottom_tiered'){
    let art=svgContent('bottom_skirt',eyeColor).replaceAll('#EFA4AB',id==='bottom_pleated'?'#b08ac4':'#62aaa1').replaceAll('#D97D91',id==='bottom_pleated'?'#795b93':'#3c7e7e');
    if(id==='bottom_tiered')art+=path('M399 936 Q540 982 682 936 M380 986 Q540 1035 698 986','none','stroke="#b7e0d2" stroke-width="12"');
    return art;
  }
  const extra=extraAccessory(id);if(extra)return (extra.back||'')+extra.front;
  if(id==='baseBody') return `
    ${path('M664 910 C718 873 761 917 727 950 Q695 978 666 950','#2BA6E8')}
    ${path('M411 678 C357 682 344 760 326 815 C310 832 289 853 305 874 Q308 894 326 895 Q335 915 353 906 Q373 914 384 891 L450 772 Z','#2BA6E8')}
    ${path('M654 680 C707 681 726 756 746 816 C770 835 788 854 775 876 Q770 895 751 894 Q738 913 722 903 Q704 908 693 886 L616 775 Z','#2BA6E8')}
    ${path('M451 637 Q539 606 627 640 C655 694 662 747 684 822 C715 941 634 982 539 976 C444 980 365 937 393 826 Z','#2BA6E8')}
    <ellipse cx="540" cy="802" rx="80" ry="103" fill="#60BEF0" stroke="none" opacity=".65"/>
    ${path('M389 408 C343 378 312 415 328 467 Q338 503 378 491','#2BA6E8')}
    ${path('M690 411 C737 376 766 418 750 466 Q741 503 702 490','#2BA6E8')}
    ${path('M350 425 Q329 441 355 463','none','stroke="#1682BE" stroke-width="6"')}
    ${path('M727 425 Q747 445 721 462','none','stroke="#1682BE" stroke-width="6"')}
    ${path('M383 360 C421 313 646 302 692 367 C728 422 725 510 703 565 C679 626 610 657 538 653 C455 655 391 625 370 561 C349 502 352 410 383 360 Z','#2BA6E8')}
    ${path('M395 417 Q390 364 461 354','none','stroke="#87D3F6" stroke-width="12" opacity=".65"')}
    <g transform="translate(540 522) scale(.9) translate(-540 -522)"><ellipse cx="540" cy="522" rx="58" ry="40" fill="#55B9EE"/>
    ${path('M514 508 Q534 491 555 505','none','stroke="#91D7F8" stroke-width="7"')}</g>
    <ellipse cx="411" cy="548" rx="29" ry="15" fill="#51B5EA" stroke="none"/>
    <ellipse cx="665" cy="548" rx="29" ry="15" fill="#51B5EA" stroke="none"/>
    ${path('M325 854 L341 865 M752 855 L739 865','none','stroke-width="5"')}`;
  if(id==='capOverlay') return `
    ${path('M364 367 C345 319 357 269 400 241 C412 189 469 151 526 161 C561 132 622 138 653 166 C709 152 763 190 751 229 C744 253 712 270 680 271 C683 292 694 318 708 346 L707 383 C607 365 473 371 364 389 Z','#FFFEF8')}
    ${path('M400 241 Q421 261 420 287 M680 271 Q646 262 630 240','none','stroke="#D5E1E3" stroke-width="9"')}
    ${path('M364 361 Q536 337 708 354 L708 391 Q535 371 364 399 Z','#F3F7F4')}
    ${path('M386 359 Q515 344 636 353','none','stroke="#FFF" stroke-width="9"')}`;
  if(id==='backHair') return path('M379 353 C322 413 331 502 313 583 C295 662 324 729 302 779 C354 805 412 775 433 734 Q535 786 648 735 C686 792 751 791 777 764 C741 723 775 668 751 590 C737 540 761 423 700 362 Z','#F6CA4D')+path('M350 527 Q359 648 335 741 M723 529 Q703 660 746 744','none','stroke="#D7A43D" stroke-width="9"');
  if(id==='frontHair') return path('M372 374 Q536 335 705 371 L700 418 Q650 435 601 398 Q548 446 444 431 L413 478 Q393 512 365 507 Q381 447 372 374 Z','#FFDC63')+path('M450 391 Q520 418 574 388 M641 384 Q657 409 689 408','none','stroke="#E4B548" stroke-width="6"')+path('M428 419 L418 408 M440 412 L435 399 M647 416 L655 404 M659 425 L673 418','none','stroke-width="6"');
  if(id.startsWith('eyes_')) {
    const i=Number(id.slice(-1));
    const eye=(x,variant=0)=>{
      if(variant===1) return path(`M${x-32} 466 Q${x} 429 ${x+32} 466`,'none','stroke-width="10"');
      let r= i===5?36:32;
      return `<ellipse cx="${x}" cy="455" rx="${r}" ry="${i===1?53:45}" fill="#FFFEF7"/><ellipse cx="${x+7}" cy="461" rx="16" ry="24" fill="${eyeColor}" stroke-width="4"/><ellipse cx="${x+9}" cy="462" rx="8" ry="17" fill="${outline}" stroke="none"/><circle cx="${x+3}" cy="452" r="6" fill="white" stroke="none"/>`;
    };
    return eye(468,i===4?1:0)+eye(612,i===3||i===4?1:0)+(i===2?path('M433 449 L500 449 M577 449 L647 449','none','stroke="#2BA6E8" stroke-width="19"'):'')+path(i===1?'M433 395 Q465 376 494 394 M582 393 Q612 377 640 395':i===5?'M443 391 Q466 378 486 389 M592 388 Q612 377 631 391':'M440 400 Q465 392 487 399 M591 399 Q614 391 638 401','none','stroke-width="7"');
  }
  if(id==='mouth_0') return path('M459 564 Q540 643 621 563 Q541 682 459 564 Z','#FFF9ED')+path('M456 563 L451 574 M622 560 L628 571','none','stroke-width="6"');
  if(id==='mouth_1') return path('M462 566 Q540 593 619 565 Q605 647 540 646 Q478 642 462 566 Z','#613A48')+path('M470 570 Q540 590 611 570 L600 592 Q539 609 481 591 Z','#FFFEF7','stroke-width="4"')+path('M504 633 Q537 607 577 635 Q540 652 504 633','#F28D95','stroke-width="4"');
  if(id==='mouth_2') return path('M471 574 Q540 614 606 573','none','stroke-width="9"')+path('M600 571 L614 567','none','stroke-width="6"');
  if(id==='mouth_3') return '<ellipse cx="540" cy="592" rx="24" ry="30" fill="#613A48"/><ellipse cx="540" cy="608" rx="13" ry="9" fill="#F28D95" stroke="none"/>';
  if(id==='mouth_4') return path('M479 588 Q550 616 611 563','none','stroke-width="9"')+path('M604 558 L621 564','none','stroke-width="6"');
  if(id==='mouth_5') return path('M472 574 Q540 545 607 573 Q582 622 540 620 Q496 623 472 574 Z','#FFFEF7')+path('M480 582 Q541 600 599 582','none','stroke-width="4"');
  if(id==='bottom_white') return pants('#FFFEF6')+shoes()+path('M399 890 Q540 919 676 888','none','stroke="#D3DEDF" stroke-width="7"');
  if(id==='bottom_jeans') return pants('#486E9B')+path('M541 902 L541 955 M413 922 Q450 950 472 925 M607 924 Q640 947 667 920','none','stroke="#91AECA" stroke-width="5"')+shoes('#FAF8ED');
  if(id==='bottom_sweats') return pants('#586E70')+path('M522 911 L516 948 M552 911 L560 946','none','stroke="#FCF5E7" stroke-width="6"')+path('M403 1036 L488 1038 M586 1038 L667 1037','none','stroke="#314B50" stroke-width="18"')+shoes('#F7EAD1');
  if(id==='bottom_skirt') return path('M421 934 L411 1054 L485 1054 L506 934 M573 933 L591 1055 L662 1054 L658 935','#2BA6E8')+shoes('#FEF5EE')+path('M410 866 Q540 903 665 867 L705 988 Q535 1043 371 989 Z','#EFA4AB')+path('M441 904 L421 991 M500 916 L493 1009 M563 917 L571 1008 M626 906 L651 991','none','stroke="#D97D91" stroke-width="6"');
  if(id==='bottom_shorts') return path('M411 943 L402 1055 L486 1055 L510 945 M573 941 L590 1056 L668 1055 L661 941','#2BA6E8')+shoes()+path('M398 870 Q540 905 674 870 L681 986 L574 998 L540 948 L505 997 L390 987 Z','#C5B895')+path('M403 966 L496 977 M586 979 L667 968','none','stroke="#E6DABD" stroke-width="9"');
  if(id==='top_classic') return '';
  if(id==='top_kernel_hoodie'||id==='top_uni_hoodie') {
    const k=id==='top_kernel_hoodie';
    return path('M447 685 Q449 656 475 653 Q540 689 605 653 Q634 655 638 685 L610 714 Q540 741 469 713 Z',k?'#D0C8AF':'#607C65')+shirt(k?'#F6F0DD':'#8DA88C')+collar(k?'#DCD5C0':'#658168')+path('M493 698 L490 754 M583 698 L586 754','none','stroke="#FFFEF6" stroke-width="7"')+path('M474 837 L451 884 Q540 909 629 884 L606 837 Z',k?'#E6DECA':'#7C997B','stroke-width="6"')+(k?'':`<text x="540" y="797" font-family="Georgia,serif" font-size="55" font-weight="bold" fill="#F8F1DE" stroke="none" text-anchor="middle">UNI</text>`);
  }
  if(id==='top_varsity') return shirt('#93494A')+path('M420 666 L370 771 L414 792 L455 696 M659 668 L705 766 L663 791 L626 692','#EFE3CB')+collar('#E9D6B8')+path('M540 708 L540 926','none','stroke="#EAD9BB" stroke-width="13"')+'<text x="597" y="792" font-family="Georgia,serif" font-size="61" font-weight="bold" fill="#EFE3CB" stroke="none">K</text>'+[758,807,856].map(y=>`<circle cx="540" cy="${y}" r="4" fill="#77513D" stroke="none"/>`).join('');
  if(id==='top_tee') return shirt('#E8B566')+collar('#CD9852')+path('M476 785 Q540 746 601 785 M481 804 Q540 766 596 804','none','stroke="#FFF7DF" stroke-width="10"');
  if(id==='top_vest') return path('M423 664 L480 648 Q505 697 523 724 L510 921 L411 915 L437 742 L409 766 L383 719 Z','#B99769')+path('M599 648 L659 671 L694 720 L663 766 L640 745 L661 914 L562 922 L552 724 Z','#B99769')+path('M438 785 L489 785 L489 828 L437 828 Z M591 785 L640 785 L640 828 L590 828 Z','#D4B98F','stroke-width="5"');
  if(id==='acc_none') return '';
  if(id==='acc_glasses'||id==='acc_sunglasses') return `<g fill="${id==='acc_glasses'?'#DFF5FF':'#274652'}" fill-opacity="${id==='acc_glasses'?'.16':'.98'}" stroke="#3B3E3B" stroke-width="12"><rect x="416" y="420" width="101" height="78" rx="27"/><rect x="565" y="420" width="101" height="78" rx="27"/><path d="M517 441 Q540 428 565 441 M416 440 L376 428 M666 440 L707 427" fill="none"/></g>`+path('M435 438 L451 432 M584 438 L602 432','none','stroke="#FFF" stroke-width="5" opacity=".5"');
  if(id==='acc_beard') return path('M402 548 Q425 588 461 566 Q489 544 518 566 Q539 582 561 565 Q591 549 619 571 Q654 592 680 546 C700 632 661 711 613 738 L592 717 L539 758 L489 718 L467 735 C419 702 385 625 402 548 Z','#FFFEF5')+path('M474 578 Q539 623 604 579 Q594 646 540 646 Q488 644 474 578 Z','#5B3F47')+path('M439 637 L459 673 M639 637 L619 676','none','stroke="#D9E1DD" stroke-width="7"');
  if(id==='acc_headphones') return path('M349 470 C327 264 751 262 729 470','none','stroke="#334451" stroke-width="27"')+path('M359 424 C366 326 444 303 540 302 C643 301 708 344 720 424','none','stroke="#E7B969" stroke-width="12"')+'<rect x="324" y="421" width="49" height="115" rx="24" fill="#38586B"/><rect x="707" y="421" width="49" height="115" rx="24" fill="#38586B"/>'+path('M344 449 L344 505 M733 449 L733 505','none','stroke="#E7B969" stroke-width="7"');
  if(id==='acc_coffee') return path('M713 836 L799 836 L784 974 L728 974 Z','#FFF3D7')+path('M706 830 Q755 815 805 830 L806 852 L707 852 Z','#795A42')+path('M726 890 L790 890 L786 937 L730 937 Z','#B58862','stroke-width="4"')+path('M736 802 Q722 784 738 765 M768 805 Q754 784 770 766','none','stroke="#D6C5AC" stroke-width="6"');
  if(id==='acc_notebook') return path('M666 783 L779 762 L810 963 L693 984 Z','#638B78')+path('M690 790 L715 974 M711 811 L759 802 M715 829 L762 820','none','stroke="#F7EAD0" stroke-width="6"')+path('M775 794 L799 942','none','stroke="#E9B95E" stroke-width="12"');
  if(id==='background'||id==='exportFrame') return '';
  throw new Error(`Unknown SVG layer: ${id}`);
}
export function getSvg(id,color,options={}) {
 const portrait=portraitSvg(id,{...options,legacy:true});if(portrait!==null)return portrait;
 let body=svgContent(id,color);
 if(['frontHair','backHair'].includes(id)&&options.hairColor&&options.hairColor!=='blonde'){
  const selected=HAIR_COLORS.find(x=>x.id===options.hairColor);
  if(selected){const rgb=t=>`rgb(${t.join(',')})`;body=body.replaceAll('#F6CA4D',rgb(selected.tones[1])).replaceAll('#FFDC63',rgb(selected.tones[2])).replaceAll('#D7A43D',rgb(selected.tones[0])).replaceAll('#E4B548',rgb(selected.tones[1]));}
 }
 return wrap(body);
}
