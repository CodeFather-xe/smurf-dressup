// Native vector details share the painted head's registration grid (887 x 887).
// Facial hair follows the nose and lips; hairstyles are intentionally absent.
const p=(d,fill,stroke='',width=3)=>`<path d="${d}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"`:''}/>`;
export const PORTRAIT_ACCESSORIES=['acc_beard_short','acc_beard_full','acc_goatee','acc_moustache_classic','acc_moustache_curled','acc_moustache_fine'];
export function portraitSvg(id,{female=false,legacy=false}={}) {
  if(!PORTRAIT_ACCESSORIES.includes(id))return null;
  const defs=`<defs><linearGradient id="beard-fiber" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#76563f"/><stop offset=".5" stop-color="#4e3b2f"/><stop offset="1" stop-color="#2b2928"/></linearGradient><linearGradient id="moustache-fiber" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#614938"/><stop offset=".55" stop-color="#44362d"/><stop offset="1" stop-color="#2f2a27"/></linearGradient></defs>`;
  const beard='url(#beard-fiber)',moustache='url(#moustache-fiber)';let art='';
  if(id==='acc_moustache_classic'){
    art=p('M454 699 C436 689 419 691 405 701 Q388 712 366 710 Q382 728 407 725 Q437 723 454 711 Q471 723 501 725 Q526 728 542 710 Q520 712 503 701 C489 691 472 689 454 699 Z',moustache,'#43362c',1.3)
      +p('M407 705 Q426 699 441 702 M467 702 Q483 699 501 705 M393 715 Q413 716 428 709 M480 709 Q497 716 515 715','none','#94735a',1.6);
  }else if(id==='acc_moustache_curled'){
    art=p('M454 700 Q431 688 410 700 C390 712 376 718 364 710 Q356 705 359 699 Q362 694 368 699 Q367 690 360 691 C345 694 348 711 361 719 Q383 736 415 721 Q438 713 454 711 Q470 713 493 721 Q525 736 547 719 C560 711 563 694 548 691 Q541 690 540 699 Q546 694 549 699 Q552 705 544 710 C532 718 518 712 498 700 Q477 688 454 700 Z',moustache,'#43362c',1.3)
      +p('M372 718 Q393 725 418 707 Q434 700 442 703 M466 703 Q474 700 490 707 Q515 725 536 718','none','#94735a',1.6);
  }else if(id==='acc_moustache_fine'){
    art=p('M454 701 Q435 696 417 702 L389 713 Q419 710 436 709 L454 712 L472 709 Q489 710 519 713 L491 702 Q473 696 454 701 Z',moustache,'#43362c',1);
  }else if(id==='acc_goatee'){
    art=p('M419 779 Q454 797 491 779 L486 827 Q455 855 423 827 Z',beard,'#3b3028',3)+p('M447 804 L448 832 M464 804 L465 832','none','#967b5a',3);
  }else if(id==='acc_beard_short'){
    // Ear lobes end near y=720 on the painted male head.
    art=p('M242 724 L250 730 L255 725 L262 731 L269 726 L277 731 Q295 744 345 772 Q398 805 455 800 Q512 805 565 772 Q615 744 633 731 L641 726 L648 731 L655 725 L660 730 L668 724 Q670 765 630 804 Q574 849 516 851 Q455 875 394 851 Q333 849 280 804 Q240 765 242 704 Z',beard,'#3b3028',3)
      +p('M253 732 Q262 773 287 797 M657 732 Q648 773 623 797 M307 814 l12 10 M590 814 l-12 10 M356 839 l10 6 M546 839 l-10 6 M425 853 l2 6 M451 856 v6 M480 853 l-2 6','none','#9f805b',2.3);
  }else if(id==='acc_beard_full'){
    art=p('M242 724 L250 730 L255 725 L262 731 L269 726 L277 731 Q295 744 345 772 Q398 805 455 800 Q512 805 565 772 Q615 744 633 731 L641 726 L648 731 L655 725 L660 730 L668 724 Q688 762 654 810 L640 835 Q604 876 550 882 L530 899 L505 892 L480 909 L455 900 L430 909 L405 892 L380 899 L360 882 Q306 876 270 835 L256 810 Q222 762 242 704 Z',beard,'#3b3028',3)
      +p('M253 732 Q248 777 274 811 M657 732 Q662 777 636 811 M293 832 l14 16 M332 849 l14 19 M374 858 l12 23 M414 865 l6 25 M455 869 v23 M496 865 l-6 25 M536 858 l-12 23 M578 849 l-14 19 M617 832 l-14 16','none','#957b59',2.8);
  }
  // Female cheeks are narrower under the original bob; keep the roots on the jaw.
  if(female&&!legacy&&['acc_beard_short','acc_beard_full'].includes(id))art=`<g transform="translate(455 0) scale(.78 1) translate(-455 0)">${art}</g>`;
  const head=legacy?{x:252,y:119,s:.63}:{x:female?237.4:230.6,y:106,s:.68};
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">${defs}<g transform="translate(${head.x} ${head.y}) scale(${head.s})"><g transform="translate(${!legacy&&female?-10:0} ${!legacy&&female?-13:0})">${art}</g></g></svg>`;
}
