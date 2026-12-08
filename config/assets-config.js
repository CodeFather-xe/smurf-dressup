const item = (id, label, category, crop, detail = '') => ({
  id, label, category, imageSrc: null, svgId: id, thumbnailSvgId: id, crop, detail,
});
export const EYE_COLORS = [
  { id: 'blue', label: 'أزرق', value: '#258AC4' },
  { id: 'brown', label: 'بني', value: '#72503D' },
  { id: 'green', label: 'أخضر', value: '#4F9160' },
  { id: 'hazel', label: 'عسلي', value: '#B58A37' },
  { id: 'gray', label: 'رمادي', value: '#81909E' },
];
export const HAIR_COLORS = Object.freeze([
  { id: 'black', label: 'أسود', value: '#29292E', tones: [[12,15,20],[48,48,55],[132,132,141]] },
  { id: 'blonde', label: 'أشقر', value: '#E9BC55', tones: [[120,75,24],[223,173,65],[255,238,176]] },
  { id: 'red', label: 'أحمر', value: '#B34F32', tones: [[66,24,19],[172,67,38],[240,152,103]] },
  { id: 'brown', label: 'بني', value: '#75482D', tones: [[37,23,19],[111,67,40],[190,139,89]] },
]);
export const CATEGORIES = [
  { id: 'character', label: 'الشخصية', icon: 'smile', hint: 'اختر رفيقك في أول مغامرة جامعية' },
  { id: 'eyes', label: 'العيون', icon: 'eye', hint: 'نظرة صغيرة، وشخصية مختلفة' },
  { id: 'mouth', label: 'الفم', icon: 'mouth', hint: 'خلّي ابتسامتك تحكي عنك' },
  { id: 'tops', label: 'الكنزات', icon: 'shirt', hint: 'من أول محاضرة… خلّي إطلالتك مميزة' },
  { id: 'bottoms', label: 'بناطيل وتنانير', icon: 'pants', hint: 'كمّل الإطلالة على ذوقك' },
  { id: 'accessories', label: 'إكسسوارات', icon: 'glasses', hint: 'اجمع عدة قطع، واضغط المحددة لإزالتها. القطع في الموضع نفسه تستبدل بعضها.' },
];
const topCrop = [260, 640, 560, 340];
const faceCrop = [375, 380, 330, 200];
export const CATALOG = {
  character: [item('smurf', 'سنفور', 'character', [220, 140, 640, 1030], 'روح المغامرة'), item('smurfette', 'سنفورة', 'character', [220, 140, 640, 1030], 'حكاية جميلة')],
  eyes: ['وديّة', 'متحمّسة', 'ناعسة', 'غمزة', 'ضاحكة', 'متفاجئة'].map((n,i)=>item(`eyes_${i}`,n,'eyes',faceCrop)),
  mouth: ['ابتسامة', 'ضحكة كبيرة', 'ابتسامة هادئة', 'متفاجئ', 'مشاكس', 'متحمّس'].map((n,i)=>item(`mouth_${i}`,n,'mouth',[425,525,230,130])),
  tops: [
    item('top_classic', 'سنفور كلاسيكي', 'tops',topCrop,'الأصلي دايماً حلو'),
    item('top_kernel_hoodie','هودي كيرنال','tops',topCrop,'من روح الفريق'),
    item('top_uni_hoodie','هودي الجامعة','tops',topCrop,'جاهز لأول محاضرة'),
    item('top_varsity','جاكيت الجامعة','tops',topCrop,'إطلالة البدايات'),
    item('top_tee','تيشيرت يومي','tops',topCrop,'بسيط وعلى ذوقك'),
    item('top_vest','صديري المغامر','tops',topCrop,'لنكتشف شيئاً جديداً'),
    item('top_denim','جاكيت جينز','tops',topCrop,'تفاصيل كلاسيكية'),
    item('top_cardigan','كارديغان ناعم','tops',topCrop,'دفء ولون هادئ'),
    item('top_striped','كنزة مخططة','tops',topCrop,'لمسة بحرية'),
    item('top_raincoat','جاكيت المطر','tops',topCrop,'جاهز لكل طقس'),
    item('top_polo','بولو تركوازي','tops',topCrop,'مرتب وخفيف'),
    item('top_sport','تيشيرت رياضي','tops',topCrop,'طاقة جديدة'),
    item('top_pearl','بلوزة اللؤلؤ','tops',topCrop,'ياقة مستديرة وتفاصيل ناعمة'),
    item('top_lilac','كنزة اللافندر','tops',topCrop,'زهرة صغيرة ولمسة دافئة'),
    item('top_rose','بلوزة وردية بربطة','tops',topCrop,'قصة ملفوفة وربطة جانبية'),
  ],
  bottoms: [
    item('bottom_white','الأبيض الكلاسيكي','bottoms',[290,855,510,330]),
    item('bottom_jeans','جينز أزرق','bottoms',[290,855,510,330]),
    item('bottom_sweats','بنطال مريح','bottoms',[290,855,510,330]),
    item('bottom_skirt','تنورة وردية','bottoms',[290,855,510,330]),
    item('bottom_shorts','شورت صيفي','bottoms',[290,855,510,330]),
    item('bottom_cargo','كارغو المغامر','bottoms',[290,855,510,330]),
    item('bottom_chinos','تشينو رملي','bottoms',[290,855,510,330]),
    item('bottom_track','بنطال رياضي','bottoms',[290,855,510,330]),
    item('bottom_black','جينز داكن','bottoms',[290,855,510,330]),
    item('bottom_denim_shorts','شورت جينز','bottoms',[290,855,510,330]),
    item('bottom_pleated','تنورة لافندر','bottoms',[290,855,510,330]),
    item('bottom_tiered','تنورة تركوازية','bottoms',[290,855,510,330]),
  ],
  accessories: [
    item('acc_none','بدون إكسسوارات','accessories',[300,350,480,400],'إزالة الكل'),
    item('acc_glasses','نظارات مفكّر','accessories',[340,395,400,150]),
    item('acc_beard','لحية بابا سنفور','accessories',[360,510,360,260]),
    item('acc_headphones','سماعات','accessories',[300,330,480,300]),
    item('acc_coffee','قهوة المحاضرة','accessories',[680,790,170,230]),
    item('acc_notebook','دفتر الأحلام','accessories',[640,740,200,260]),
    item('acc_sunglasses','نظارات شمسية','accessories',[340,395,400,150]),
    item('acc_scarf','وشاح دافئ','accessories',[420,650,240,280]),
    item('acc_bowtie','ربطة أنيقة','accessories',[430,660,210,120]),
    item('acc_backpack','حقيبة الجامعة','accessories',[400,610,360,360]),
    item('acc_camera','كاميرا الذكريات','accessories',[450,660,190,300]),
    item('acc_lanyard','بطاقة الفريق','accessories',[470,660,160,300]),
    item('acc_watch','ساعة ذكية','accessories',[310,810,120,130]),
    item('acc_beard_short','لحية قصيرة','accessories',[382,570,315,180]),
    item('acc_beard_full','لحية كثيفة','accessories',[382,570,315,180]),
    item('acc_goatee','سكسوكة','accessories',[450,590,180,115]),
    item('acc_moustache_classic','شارب كلاسيكي','accessories',[435,550,210,95]),
    item('acc_moustache_curled','شارب ملتف','accessories',[435,550,210,95]),
    item('acc_moustache_fine','شارب خفيف','accessories',[435,550,210,95]),
  ],
};
export const FIXED_LAYERS = Object.fromEntries(['background','backHair','baseBody','frontHair','capOverlay','exportFrame'].map(id=>[id,item(id,id,id,[0,0,1080,1350])]));
FIXED_LAYERS.background.imageSrc = 'assets/artwork/forest-clearing.png';
export const DEFAULT_STATE = Object.freeze({character:'smurf',eyes:'eyes_0',eyeColor:'blue',mouth:'mouth_0',hairColor:'blonde',tops:'top_classic',bottoms:'bottom_white',accessories:Object.freeze([])});
export const LAYER_ORDER = Object.freeze(['background','backHair','baseBody','bottoms','tops','eyes','mouth','frontHair','capOverlay','accessories','exportFrame']);
export function getItem(category,id) { return CATALOG[category]?.find(x=>x.id===id) ?? FIXED_LAYERS[category]; }
