'use strict';

const {asset, esc}=require('./event-page');

// Home only. Leave the shared copy intact for the wheels generated from this page.
const hints={
  "ko": "이름이나 메뉴를 한 줄에 하나씩 입력하세요.",
  "en": "One name or dish per line.",
  "ja": "名前や料理名を1行に1つずつ入力",
  "zh-cn": "每行输入一个名字或一道菜名。",
  "zh-tw": "每行輸入一個名字或一道菜名。",
  "es": "Un nombre o plato por línea.",
  "fr": "Un nom ou un plat par ligne.",
  "de": "Ein Name oder Gericht pro Zeile.",
  "pt-br": "Um nome ou prato por linha.",
  "hi": "हर लाइन में एक नाम या एक व्यंजन लिखें।",
  "ar": "اكتب اسمًا أو طبقًا واحدًا في كل سطر.",
  "ru": "По одному имени или блюду в строке.",
  "id": "Satu nama atau menu per baris.",
  "tr": "Her satıra bir isim veya yemek yazın.",
  "it": "Un nome o un piatto per riga.",
  "vi": "Mỗi dòng một tên hoặc một món ăn.",
  "th": "ใส่ชื่อหรือเมนูอาหารบรรทัดละหนึ่งรายการ",
  "nl": "Eén naam of gerecht per regel."
};

function add(page,lang,wrap){
  const hint=hints[lang];
  if(!hint||!page.includes('</head>')||!page.includes('</body>'))throw Error('Missing mobile wheel template: '+lang);
  const css='<link rel="stylesheet" media="screen" href="'+asset('/assets/css/mobile-wheel-start.css')+'">';
  const script='<script defer src="'+asset('/assets/js/mobile-wheel-start.js')+'" data-hint="'+esc(hint)+'"></script>';
  return page.replace('</head>',()=>wrap('mobilequickcss',css)+'</head>')
    .replace('</body>',()=>wrap('mobilequick',script)+'</body>');
}

module.exports={add};
