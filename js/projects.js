/* ============================================================
   Данные проектов (33 работы Behance)
   key совпадает с card.<key>.title в i18n.js
   ============================================================ */
const PROJECTS = {
  bulterier: {
    id: '146240443', cover: 'assets/works/bulterier.jpg', kind: 'feature',
    video: 'assets/works/bulterier-trailer.mp4',
    stills: ['assets/works/bulterier-still1.jpg', 'assets/works/bulterier-still2.jpg',
             'assets/works/bulterier-still3.jpg', 'assets/works/bulterier-still4.jpg'],
    desc: 'Режиссёр монтажа фильма «Бультерьер». Полный цикл монтажа: финальная сборка, трейлеры и дополнительный контент. Художественный фильм.',
  },
  translator: {
    id: '160795075', cover: 'assets/works/perevodchik.png', kind: 'feature',
    desc: 'Мини-сериал (2013). История о том, как обыкновенный негероический человек становится героем. Преподаватель химии Андрей Петрович Стариков — по прозвищу «Чарли Чаплин» — живёт с женой и матерью в старом доме-колодце, в котором, как в ковчеге, собрался пёстрый интернационал: украинцы, русские, евреи, татары и армяне. Но приход немцев резко меняет их жизнь. Чтобы спасти своих близких, Чарли вынужден служить переводчиком в фашистском штабе.',
  },
  pakistan: {
    id: '240020623', cover: 'assets/works/pakistan.jpg', kind: 'doc',
    desc: 'Полвека назад СССР помогал Пакистану технологиями и ресурсами. Сейчас происходит перезагрузка давних дружеских отношений. Советский Союз предоставил оборудование и обучил рабочих для металлургического завода в Карачи; сейчас обсуждается восстановление предприятия — и снова при поддержке Москвы. В 2005 году, когда в Пакистане произошло землетрясение силой 7,6 балла, одними из первых на помощь пришли спасатели российского МЧС. Сегодня Пакистан только начинает осваивать свои богатейшие природные ресурсы и вновь обращается за технологической и интеллектуальной помощью к Москве.',
  },
  abhazia: {
    id: '257968953', cover: 'assets/works/abhazia.png', kind: 'doc',
    desc: 'Документальный фильм рассказывает о том, чем живёт современная Абхазия, и о людях, которые с любовью сохраняют идентичность и культуру своей страны.',
  },
  maliy: {
    id: '257970287', cover: 'assets/works/maliy.png', kind: 'doc',
    desc: 'Фильм о том, как Африканский корпус Минобороны России помогает сохранить конституционный порядок в Мали. Это западноафриканское государство живёт в условиях кровопролитной войны с 2012 года. Власти Мали отказались от «поддержки» Франции и обратились к России. В 2025 году в страну прибыли подразделения Африканского корпуса: вместе с местной армией FAMA они ведут разведывательно-поисковую деятельность, преследуют противника в пустынях, саваннах и лесах, разминируют дороги.',
  },
  krasnoarmejsk: {
    id: '251660133', cover: 'assets/works/krasnoarmejsk.png', kind: 'doc',
    desc: 'Свидетельства мирных жителей Красноармейска о преступлениях ВСУ, о жизни в оккупации и о долгожданном освобождении. А также рассказы бойцов, которые эвакуировали людей из зоны боевых действий. В конце 2025 года российские войска освободили Красноармейск. Во время ожесточённых боёв мирные жители месяцами сидели в подвалах среди руин, ожидая спасения.',
  },
  kostroma: {
    id: '251659891', cover: 'assets/works/kostroma.png', kind: 'doc',
    desc: '«Кострома». Русская формула танца — документальный фильм о костромской хореографической школе и её учениках.',
  },
  izplena: {
    id: '240020345', cover: 'assets/works/izplena.jpg', kind: 'doc',
    desc: '«Из плена» — документальный фильм о людях, прошедших через плен и сумевших вернуться к мирной жизни.',
  },
  tsiskaridze: {
    id: '236196109', cover: 'assets/works/p2_3.png', kind: 'doc',
    desc: '«Николай Цискаридзе. Автопортрет к юбилею» — документальный фильм-интервью к юбилею знаменитого артиста балета.',
  },
  russia: {
    id: '178797905', cover: 'assets/works/p2_9.png', kind: 'series',
    desc: 'Документальный сериал для ИРИ и PREMIER.ONE. Полный цикл монтажа: художественный и технический монтаж фильма, финальная сборка, трейлеры и дополнительный контент, реализация музыкального видеоконтента, цветокоррекция. 4 месяца съёмок о 39 героях в 17 регионах России. «Россия. Ближнее будущее» — это документальный сериал о новых героях и людях, которые успешно создают будущее России уже сегодня.',
  },
  russia2062: {
    id: '158255499', cover: 'assets/works/p2_12.png', kind: 'doc',
    desc: '«РОССИЯ 2062» — документальный фильм-исследование о возможном будущем страны через призму науки, технологий и культуры.',
  },
  serial: {
    id: '160794113', cover: 'assets/works/p2_8.png', kind: 'series',
    desc: 'Сериал. Художественный телевизионный проект: монтаж серий, цветокоррекция, работа со звуком.',
  },
  mariupol: {
    id: '171065519', cover: 'assets/works/p2_2.jpg', kind: 'doc',
    desc: '«Мариуполь. Возвращение домой» — документальный фильм о жителях Мариуполя, вернувшихся в родной город после войны.',
  },
  mnogo: {
    id: '160793673', cover: 'assets/works/p3_1.png', kind: 'compilation',
    desc: '«Много проектов» — подборка работ режиссёра монтажа: короткая форма, эксперименты, нереализованные идеи.',
  },
  charli: {
    id: '160795249', cover: 'assets/works/p3_2.png', kind: 'series',
    desc: 'Сериал «ЧАРЛИ» — художественный телевизионный проект.',
  },
  igrok: {
    id: '146202753', cover: 'assets/works/p3_3.png', kind: 'feature',
    desc: 'Фильм «Игрок» — художественный полнометражный фильм. Режиссёр монтажа.',
  },
  doronina: {
    id: '178798723', cover: 'assets/works/p3_4.png', kind: 'doc',
    desc: '«Татьяна Доронина. Одиночество королевы» — документальный фильм о легенде русского театра и кино.',
  },
  tutti: {
    id: '171063145', cover: 'assets/works/p3_5.jpg', kind: 'doc',
    desc: '«Наследники куклы тутти» — документальный фильм.',
  },
  gonorom: {
    id: '146241469', cover: 'assets/works/p3_9.png', kind: 'doc',
    desc: 'Документальный фильм «Звезда с гонором» — рассказ о яркой личности и её пути.',
  },
  posle: {
    id: '251659549', cover: 'assets/works/p4_1.png', kind: 'doc',
    desc: '«После новостей. Новое искусство войны» — документальный проект о медиа и визуальной культуре военного времени.',
  },
  mezhdunami: {
    id: '146355795', cover: 'assets/works/p4_2.png', kind: 'feature',
    desc: 'Режиссёр монтажа фильма «меЖДУНами» (2019). Художественный полнометражный фильм.',
  },
  voice: {
    id: '12038569', cover: 'assets/works/p2_4.jpg', kind: 'tv',
    desc: '«Голос» — телевизионный проект. Монтаж, цветокоррекция, работа с живым звуком.',
  },
  antifake: {
    id: '178798241', cover: 'assets/works/p2_6.jpg', kind: 'tv',
    desc: '«АнтиФейк» — телевизионный проект о медиаграмотности и проверке фактов.',
  },
  redstar: {
    id: '171066131', cover: 'assets/works/p2_5.jpg', kind: 'tv',
    desc: 'REDSTARMUSIC «Красная Звезда» — музыкальный телевизионный проект.',
  },
  remont: {
    id: '75310457', cover: 'assets/works/p2_7.png', kind: 'tv',
    desc: '«Идеальный Ремонт» — Первый канал. Телевизионный проект: монтаж сюжетов и пакетов.',
  },
  fabrika: {
    id: '171066381', cover: 'assets/works/p3_6.jpg', kind: 'tv',
    desc: '«Фабрика Звезд», 5 сезон — телевизионный музыкальный проект.',
  },
  piero: {
    id: '251660549', cover: 'assets/works/piero.png', kind: 'ai',
    desc: '«Пьеро» AI — проект на стыке искусственного интеллекта и кино: генерация изображений, анимация, монтаж.',
  },
  neva: {
    id: '146357627', cover: 'assets/works/p2_10.png', kind: 'ad',
    desc: 'NEVA TOWERS — рекламный ролик для жилого комплекса.',
  },
  oriflame: {
    id: '146202283', cover: 'assets/works/p2_11.png', kind: 'ad',
    desc: 'Oriflame Cosmetics — рекламная кампания.',
  },
  evelina: {
    id: '75311049', cover: 'assets/works/p2_1.png', kind: 'ad',
    desc: 'Evelina Khromtchenko — рекламный проект.',
  },
  moscowbrookes: {
    id: '87025237', cover: 'assets/works/p3_7.png', kind: 'ad',
    desc: 'MoscowBrookes — рекламный проект.',
  },
  dadobro: {
    id: '146324781', cover: 'assets/works/p3_8.jpg', kind: 'ad',
    desc: 'DaDobro — рекламный проект.',
  },
  velo: {
    id: '218307969', cover: 'assets/works/p4_3.png', kind: 'ad',
    video: 'assets/works/bulterier-trailer.mp4',
    desc: 'Социальная реклама велодорожек. Режиссёр монтажа + motion-дизайн. MAD KITCHEN PRODUCTION. Ролик 1:43.',
  },
};

/* ============================================================
   Модалка проекта
   ============================================================ */
const PROJECT_KIND = {
  feature: 'proj.feature',
  doc: 'proj.doc',
  series: 'proj.series',
  tv: 'proj.tv',
  ad: 'proj.ad',
  ai: 'proj.ai',
  compilation: 'proj.compilation',
};

function projectKind(kind) {
  const d = window.I18N[currentLang] || window.I18N.en;
  return d[PROJECT_KIND[kind]] || kind;
}

function openProject(key) {
  const p = PROJECTS[key];
  if (!p) return;
  const modal = document.getElementById('projModal');
  if (!modal) return;

  const cover = modal.querySelector('.projmodal__cover');
  const video = modal.querySelector('.projmodal__video');
  const shots = modal.querySelector('.projmodal__shots');
  const fallback = modal.querySelector('.projmodal__fallback');
  const fallbackTitle = modal.querySelector('.projmodal__fb-title');
  const title = modal.querySelector('.projmodal__title');
  const tag = modal.querySelector('.projmodal__tag');
  const meta = modal.querySelector('.projmodal__meta');
  const desc = modal.querySelector('.projmodal__desc');
  const link = modal.querySelector('.projmodal__link');

  const lang = window.I18N[currentLang] || window.I18N.en;
  const titleText = lang[`card.${key}.title`] || key;
  title.textContent = titleText;
  cover.alt = titleText;
  cover.style.display = '';
  if (fallback && fallbackTitle) {
    fallbackTitle.textContent = titleText;
    fallback.classList.remove('is-on');
  }
  cover.onerror = () => {
    cover.style.display = 'none';
    if (fallback) fallback.classList.add('is-on');
  };
  cover.src = p.cover;
  tag.textContent = projectKind(p.kind);
  meta.textContent = 'Юхин Дмитрий · ' + (lang[`card.${key}.tag`] || '');
  desc.textContent = p.desc || '';

  if (p.video) {
    video.src = p.video;
    video.style.display = '';
  } else {
    video.removeAttribute('src');
    video.style.display = 'none';
  }

  shots.innerHTML = '';
  (p.stills || []).forEach(src => {
    const img = document.createElement('img');
    img.src = src;
    img.alt = 'Кадр из проекта';
    img.loading = 'lazy';
    shots.appendChild(img);
  });

  link.href = `https://www.behance.net/gallery/${p.id}`;
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeProject() {
  const modal = document.getElementById('projModal');
  if (!modal) return;
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  const video = modal.querySelector('.projmodal__video');
  if (video) { video.pause(); video.removeAttribute('src'); }
  document.body.style.overflow = '';
}
