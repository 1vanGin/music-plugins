import ChainLinks from './ChainLinks.jsx';

const inserts = [
  {
    title: 'Чистка записи',
    plugins: ['RX 11 Mouth De-click', 'RX 11 De-plosive', 'RX 11 Voice De-noise'],
    text: 'Убери щелчки рта, удары воздуха на «п» и «б» или постоянный шум. Выбери модуль под конкретный дефект. Обработай только проблемные места, пока компрессор не поднял их уровень.',
  },
  {
    title: 'Интонация',
    plugins: ['Topline Vocal Tune', 'Melodyne', 'Auto-Tune Pro'],
    text: 'Для ровного тюна укажи тональность и лад в Topline. Начни с медленной коррекции и ускоряй её до нужного эффекта. Если выбиваются две ноты, поправь их вручную в Melodyne.',
  },
  {
    title: 'Корректирующий EQ',
    plugins: ['Pro-Q 4', 'soothe3'],
    text: 'В Pro-Q 4 убери гул ниже голоса. Если пропала опора низких нот, опусти частоту среза. Если резкость возникает только на отдельных гласных, попробуй динамическую полосу или soothe3.',
    basic: true,
  },
  {
    title: 'Контроль пиков',
    plugins: ['1176 FET Compressor', 'Pro-C 3'],
    text: 'Если отдельные слоги выскакивают из микса, попробуй 1176 в режиме 4:1. Начни с 2–4 дБ подавления на пиках. Теряется чёткость согласных — замедли атаку или ослабь компрессию.',
    basic: true,
  },
  {
    title: 'Выравнивание фраз',
    plugins: ['LA-2A Tube Compressor', 'Unisum'],
    text: 'Если пики под контролем, а концы строк всё ещё тонут, добавь LA-2A после 1176. Попробуй ещё 1–3 дБ плавной компрессии. Для одной тихой фразы хватит автоматизации громкости.',
  },
  {
    title: 'Сибилянты',
    plugins: ['Pro-DS', 'Velvet', 'RX 11 De-ess'],
    text: 'После компрессии послушай «с», «ш» и «ц». Настрой Pro-DS так, чтобы он срабатывал на свисте и сохранял дикцию. Если «с» заставляет компрессор приглушать всё слово, перенеси деэссер перед ним.',
    basic: true,
  },
  {
    title: 'Окраска и воздух',
    plugins: ['Kelvin', 'Saturn 2', 'Maag EQ4'],
    text: 'Тонкому голосу попробуй добавить гармоник в Kelvin или Saturn 2. Для тёмной записи попробуй верхнюю полку Maag EQ4. После подъёма верха снова проверь свистящие и уровень вдохов.',
  },
];

const sends = [
  {
    bus: 'A', title: 'Близкий реверб', hint: 'Куплет',
    plugins: ['Pure Plate Reverb', 'ValhallaPlate', 'Vocal Reverb'],
    text: 'Если сухой голос звучит отдельно от музыки, добавь короткую пластину. Подними посыл до ощущения пространства, затем чуть убавь, чтобы слова остались впереди.',
    start: 'Хвост 0,7–1,2 с, предзадержка 20–40 мс. Если низ мутнеет, поставь Pro-Q 4 после ревера и попробуй срез ниже 150–250 Гц.',
  },
  {
    bus: 'B', title: 'Длинный реверб', hint: 'Припев',
    plugins: ['ValhallaVintageVerb', 'Pro-R 2'],
    text: 'Для глубины открой второй посыл на протяжных нотах или в припеве. Если хвост закрывает следующую строчку, укороти его или приглуши во время пения.',
    start: 'Попробуй зал с хвостом 1,8–2,8 с и предзадержкой 40–70 мс. В плотном куплете этот посыл можно закрыть.',
  },
  {
    bus: 'C', title: 'Дилей на окончаниях', hint: 'Паузы',
    plugins: ['ValhallaDelay', 'Timeless 3', 'EchoBoy Junior'],
    text: 'Автоматизацией подними посыл на последнем слове и сразу закрой. Оставь возврат открытым, чтобы повторы прозвучали в паузе.',
    start: 'Начни с 1/4 или 1/8 с точкой в темпе трека и Feedback 10–25 %. Затемни повторы, если они спорят с лидом.',
  },
  {
    bus: 'D', title: 'Параллельная компрессия', hint: 'Плотность',
    plugins: ['Empirical Labs Distressor', '1176 FET Compressor', 'Pro-C 3'],
    text: 'Если в плотной аранжировке теряются тихие детали, сильно сожми копию лида. Основной вокал продолжает звучать со своей атакой.',
    start: 'На 1176 попробуй 8:1, короткий Release и 8–12 дБ подавления на громких слогах. Подними фейдер AUX с −∞ до нужной плотности. Если вдохи стали слишком заметны, убавь возврат.',
  },
];

const comparisons = [
  ['Тюнинг', 'Topline Vocal Tune', 'Auto-Tune Pro', 'Сохранились ли естественные переходы между нотами и вибрато?'],
  ['Пики', '1176 FET Compressor', 'Pro-C 3', 'Остались ли согласные разборчивыми на громких словах?'],
  ['Деэссинг', 'Pro-DS', 'Velvet', 'Слышны ли окончания слов без резкого свиста и шепелявости?'],
  ['Короткий хвост', 'Pure Plate Reverb', 'Vocal Reverb', 'Сидит ли голос в миксе, оставаясь близким?'],
  ['Эхо', 'ValhallaDelay', 'Timeless 3', 'Успевает ли повтор уступить место следующей строке?'],
  ['Параллель', 'Empirical Labs Distressor', '1176 FET Compressor', 'Читаются ли тихие слоги без лишних вдохов и шума?'],
];

function VocalCard({ item, index }) {
  const { bus, title, plugins, basic, hint, text, start } = item;
  return (
    <li className="vocal-step">
      <span className="vocal-marker">{bus || String(index + 1).padStart(2, '0')}</span>
      <div className="vocal-card" data-basic={basic}>
        <div className="vocal-title">
          <h4>{title}</h4>
          <span>{hint || (basic ? 'Основа' : 'По ситуации')}</span>
        </div>
        <div className="vocal-plugins"><ChainLinks names={plugins} /></div>
        <p>{text}</p>
        {start && <p className="vocal-setting">{start}</p>}
      </div>
    </li>
  );
}

export default function VocalChain({ hidden }) {
  return (
    <section id="vocalChain" role="tabpanel" aria-labelledby="vocalChainTab" tabIndex={0} hidden={hidden}>
      <div className="chain-heading">
        <h2>Вокальная цепочка</h2>
        <nav aria-label="Разделы вокальной цепочки">
          <a href="#vocalSends">К посылам ↓</a>
          <a href="#vocalTable">К таблице A/B ↓</a>
        </nav>
      </div>
      <div className="vocal-start">
        <strong>Старт для чистого лида</strong>
        <div><ChainLinks names={['Pro-Q 4', '1176 FET Compressor', 'Pro-DS']} separator=" → " /></div>
        <span>Добавляй остальные этапы на слух. Названия через «/» — варианты на выбор. Все настройки ниже — отправные точки.</span>
      </div>
      <div className="vocal-layout">
        <section aria-labelledby="insertTitle">
          <h3 id="insertTitle">Инсерты на лиде</h3>
          <p>Сигнал идёт сверху вниз. До плагинов выровняй слишком громкие и тихие слова усилением клипа (Clip Gain).</p>
          <ol className="vocal-routing" role="list">
            {inserts.map((item, index) => <VocalCard item={item} index={index} key={item.title} />)}
          </ol>
          <div className="vocal-bus">
            <strong>Фейдер лида → вокальная шина</strong>
            <p>Подстрой громкость слов в контексте всего микса. Посылы после фейдера будут следовать за этими движениями. Чтобы изменить только количество эффекта, автоматизируй сам посыл.</p>
          </div>
          <aside className="vocal-tip">
            <strong>Дубли и бэки</strong>
            <p>На отдельных дорожках выровняй дубли по лиду в <ChainLinks names={['VocAlign 7']} /> до посылов. Сохрани небольшие расхождения, если они дают ширину. Для глубины отправь бэки в B чуть сильнее лида.</p>
          </aside>
        </section>
        <section id="vocalSends" aria-labelledby="sendTitle" tabIndex={-1}>
          <h3 id="sendTitle">Параллельные посылы</h3>
          <p>После инсертов и фейдера лида создай отдельный посыл (Post Fader) на каждый нужный AUX. Сохрани прямой выход лида. Направь его и возвраты AUX на общую вокальную шину.</p>
          <div className="vocal-bus">
            <strong>Лид → независимые AUX → вокальная шина</strong>
            <p>На AUX оставь только обработанный сигнал (100% Wet, Dry выключен). Начни с закрытых посылов. На D сначала опусти фейдер возврата, затем подай сигнал в компрессор.</p>
          </div>
          <ul className="vocal-routing" role="list">
            {sends.map((item) => <VocalCard item={item} key={item.bus} />)}
          </ul>
          <aside className="vocal-tip">
            <strong>Если реверб или дилей закрывает слова</strong>
            <p>Поставь <ChainLinks names={['Pro-C 3']} /> последним на нужном возврате. На внешний Sidechain подай лид без эффектов посыла. Попробуй 2–4 дБ подавления во время пения и подстрой Release, чтобы хвост возвращался в паузах.</p>
          </aside>
        </section>
      </div>
      <section id="vocalTable" tabIndex={-1} aria-labelledby="vocalCompareTitle">
        <h3 id="vocalCompareTitle">Сравнение A/B</h3>
        <p>Зацикли фразу с тихим началом и громким окончанием. Переключай A и B на одной позиции при равной громкости в миксе.</p>
        <table className="chain-table" aria-labelledby="vocalCompareTitle">
          <thead><tr><th scope="col">Задача</th><th scope="col">A · С чего начать</th><th scope="col">B · Альтернатива</th><th scope="col">Что слушать</th></tr></thead>
          <tbody>
            {comparisons.map(([task, first, second, check]) => (
              <tr key={task}>
                <th scope="row">{task}</th>
                <td><ChainLinks names={[first]} /></td>
                <td><ChainLinks names={[second]} /></td>
                <td>{check}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </section>
  );
}
