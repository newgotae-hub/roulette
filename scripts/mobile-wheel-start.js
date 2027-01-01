'use strict';

const {asset, esc}=require('./event-page');

// Home only. Leave the shared copy intact for the wheels generated from this page.
const hints={
  ko:'엑셀·카톡 명단 붙여넣기 또는 한 줄에 한 명씩 입력',
  en:'Paste names from Excel or a chat, one per line.',
  ja:'Excelやチャットの名簿を1行に1人ずつ貼り付け',
  'zh-cn':'从 Excel 或聊天中粘贴名单，每行一个名字。',
  'zh-tw':'從 Excel 或聊天中貼上名單，每行一個名字。',
  es:'Pega nombres de Excel o del chat, uno por línea.',
  fr:'Collez les noms depuis Excel ou une discussion, un par ligne.',
  de:'Namen aus Excel oder einem Chat einfügen, je ein Name pro Zeile.',
  'pt-br':'Cole os nomes do Excel ou de uma conversa, um por linha.',
  hi:'Excel या चैट से नाम पेस्ट करें, हर लाइन में एक नाम।',
  ar:'الصق الأسماء من Excel أو من محادثة، كل اسم في سطر.',
  ru:'Вставьте имена из Excel или чата, по одному в строке.',
  id:'Tempel nama dari Excel atau chat, satu nama per baris.',
  tr:'Excel’den veya sohbetten adları her satıra bir ad gelecek şekilde yapıştırın.',
  it:'Incolla i nomi da Excel o da una chat, uno per riga.',
  vi:'Dán tên từ Excel hoặc tin nhắn, mỗi dòng một tên.',
  th:'วางรายชื่อจาก Excel หรือแชต บรรทัดละหนึ่งชื่อ',
  nl:'Plak namen uit Excel of een chat, één per regel.'
};

function add(page,lang,wrap){
  const hint=hints[lang];
  if(!hint||!page.includes('</head>')||!page.includes('</body>'))throw Error('Missing mobile wheel template: '+lang);
  const css='<link rel="stylesheet" media="screen and (max-width:630px)" href="'+asset('/assets/css/mobile-wheel-start.css')+'">';
  const script='<script defer src="'+asset('/assets/js/mobile-wheel-start.js')+'" data-hint="'+esc(hint)+'"></script>';
  return page.replace('</head>',()=>wrap('mobilequickcss',css)+'</head>')
    .replace('</body>',()=>wrap('mobilequick',script)+'</body>');
}

module.exports={add};
