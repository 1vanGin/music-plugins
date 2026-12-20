import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { categories, changeCount, currentKey, groupPlugins, isInstrument, matchPlugins, pluginCount, plugins, useLabel, uses } from './catalog.js';
import Icon from './Icon.jsx';
import MasterChain from './MasterChain.jsx';
import VocalChain from './VocalChain.jsx';
import PluginGroups from './PluginGroups.jsx';

const tabs = [
  { mode: 'publishers', id: 'publishersTab', label: 'Издатели' },
  { mode: 'categories', id: 'categoriesTab', label: 'Категории' },
  { mode: 'instruments', id: 'instrumentsTab', label: 'Инструменты' },
  { mode: 'master', id: 'masterChainTab', label: 'Мастер-цепочка', panel: 'masterChain' },
  { mode: 'vocal', id: 'vocalChainTab', label: 'Вокальная цепочка', panel: 'vocalChain' },
  ...(changeCount ? [{ mode: 'changes', id: 'changesTab', label: 'Что нового' }] : []),
];

function replaceHash(hash) {
  // Some browsers restrict the History API on standalone file previews.
  if (location.protocol === 'file:') {
    location.replace(hash || '#');
  } else {
    history.replaceState(history.state, '', hash || location.pathname + location.search);
  }
}

function chainFromHash() {
  if (['#vocalChain', '#vocalSends', '#vocalTable'].includes(location.hash)) return 'vocal';
  if (['#masterChain', '#chainTable'].includes(location.hash)) return 'master';
  return '';
}

const navigationHints = {
  publishers: 'Издатели по алфавиту',
  categories: 'Группы по обработке',
  instruments: 'Синтезаторы и сэмплеры по издателям',
  changes: 'Последнее обновление каталога',
};
const useChoices = [['', 'Все дорожки'], ...Object.keys(uses).map((key) => [key, useLabel(key)])];
const processingCategories = Object.entries(categories).filter(([key]) => key !== 'synth');
const effects = plugins.filter((plugin) => !isInstrument(plugin));
const categoryCounts = Object.fromEntries(useChoices.map(([use]) => {
  const items = effects.filter((plugin) => !use || plugin.uses.includes(use));
  return [use, Object.fromEntries(processingCategories.map(([key]) => [
    key, items.filter((plugin) => plugin.categories.includes(key)).length,
  ]))];
}));
const pluginKeys = new Set(plugins.map(({ key }) => key));
const publisherNames = new Set(plugins.map(({ publisher }) => publisher));
const instrumentPublishers = [...new Set(plugins.filter(isInstrument).map(({ publisher }) => publisher))];
const legacyPublisher = new Map(plugins.map(({ manufacturer, publisher }) => [manufacturer, publisher]));

function linkedPluginKey() {
  if (!location.hash.startsWith('#plugin=')) return '';
  try {
    const key = currentKey(decodeURIComponent(location.hash.slice('#plugin='.length)));
    return pluginKeys.has(key) ? key : '';
  } catch {
    return '';
  }
}

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function readList(key, fallback = []) {
  const saved = read(key, fallback);
  return Array.isArray(saved) ? saved : fallback;
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function initialOpenGroups() {
  const oldGroups = readList('plugin-browser-open-manufacturers');
  const publishers = readList('plugin-browser-open-publishers', oldGroups);
  return {
    publishers: new Set(publishers.map((key) => (
      publisherNames.has(key) ? key : (legacyPublisher.get(key) ?? key)
    ))),
    categories: new Set(readList('plugin-browser-open-categories')),
    instruments: new Set(readList('plugin-browser-open-instruments', instrumentPublishers)),
  };
}

function toggleMember(set, key) {
  const next = new Set(set);
  if (next.has(key)) next.delete(key);
  else next.add(key);
  return next;
}

function Alphabet({ groups, hidden }) {
  if (hidden) return null;

  const letters = new Map();
  groups.forEach(([key], index) => {
    const letter = key.charAt(0).toLocaleUpperCase('ru');
    if (!letters.has(letter)) letters.set(letter, index);
  });

  return (
    <nav id="alphabet" aria-label="Перейти к издателям по первой букве">
      {[...letters].map(([letter, index]) => (
        <a key={letter} href={`#group-${index}`} aria-label={`К издателям на ${letter}`}
          onClick={(event) => {
            const group = document.getElementById(`group-${index}`);
            if (!group) return;
            event.preventDefault();
            group.scrollIntoView({ block: 'start' });
            group.querySelector('summary')?.focus({ preventScroll: true });
          }}
        >{letter}</a>
      ))}
    </nav>
  );
}

export default function App() {
  const [mode, setMode] = useState(() => chainFromHash() || 'publishers');
  const [catalogMode, setCatalogMode] = useState('publishers');
  const [search, setSearch] = useState('');
  const [use, setUse] = useState('');
  const [category, setCategory] = useState('');
  const [exactKey, setExactKey] = useState(linkedPluginKey);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favorites, setFavorites] = useState(() => new Set(readList('vst3-favorites').map(currentKey).filter((key) => pluginKeys.has(key))));
  const [opened, setOpened] = useState(initialOpenGroups);
  const [resultsCollapsed, setResultsCollapsed] = useState(() => new Set());
  const [theme, setTheme] = useState(() => read('mix-atlas-theme', 'dark') === 'light' ? 'light' : 'dark');
  const [status, setStatus] = useState('');
  const searchField = useRef(null);
  const heading = useRef(null);
  const controls = useRef(null);
  const focusOnReturn = useRef(false);
  const favoritesButton = useRef(null);

  const chainPanel = !exactKey && tabs.find((tab) => tab.mode === mode)?.panel;
  const inChain = Boolean(chainPanel);
  const instruments = catalogMode === 'instruments';
  const query = exactKey ? '' : search.trim();
  const showFavorites = favoritesOnly && !exactKey;
  const changesOnly = catalogMode === 'changes' && !query && !showFavorites && !exactKey;
  const showFilters = !instruments && !changesOnly && !query && !showFavorites && !exactKey;
  const activeUse = showFilters ? use : '';
  const activeCategory = showFilters ? category : '';
  const libraryResults = Boolean(query || showFavorites || exactKey || changesOnly);
  const groupMode = libraryResults ? 'library' : catalogMode;
  const matches = useMemo(() => matchPlugins({
    mode: groupMode, query, use: activeUse, category: activeCategory,
    favorites: showFavorites ? favorites : null, exactKey, changesOnly,
  }), [groupMode, query, activeUse, activeCategory, showFavorites, favorites, exactKey, changesOnly]);
  const groups = useMemo(() => groupPlugins(matches, groupMode, activeCategory, changesOnly), [matches, groupMode, activeCategory, changesOnly]);
  const autoOpen = Boolean(libraryResults || activeCategory || activeUse);
  const isOpen = (key) => autoOpen ? !resultsCollapsed.has(key) : opened[catalogMode].has(key);
  const hasOpenGroups = groups.some(([key]) => isOpen(key));
  const showAlphabet = groupMode === 'publishers' && groups.length > 0 && !autoOpen;
  const activeTab = exactKey ? catalogMode : mode;
  const themeAction = theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему';

  function leavePlugin() {
    if (!exactKey) return;
    replaceHash('');
    setExactKey('');
    setMode(catalogMode);
  }

  function selectMode(next) {
    leavePlugin();
    setSearch('');
    setFavoritesOnly(false);
    setMode(next);
    const panel = tabs.find((tab) => tab.mode === next)?.panel;
    if (!panel) setCatalogMode(next);
    if (panel || chainFromHash()) {
      replaceHash(panel ? '#' + panel : '');
    }
    setResultsCollapsed(new Set());
    window.scrollTo(0, 0);
  }

  function chooseUse(value) {
    setUse(value);
    if (category && !categoryCounts[value][category]) setCategory('');
    setResultsCollapsed(new Set());
    window.scrollTo(0, 0);
  }

  function changeSearch(value) {
    leavePlugin();
    setSearch(value);
    setResultsCollapsed(new Set());
    window.scrollTo(0, 0);
  }

  function clearSearch() {
    changeSearch('');
    searchField.current.focus();
  }

  function resetFilters() {
    setUse('');
    setCategory('');
    setFavoritesOnly(false);
    clearSearch();
  }

  function updateOpenGroups(next) {
    setOpened({ ...opened, [catalogMode]: next });
    save(`plugin-browser-open-${catalogMode}`, [...next]);
  }

  function toggleGroup(key) {
    if (autoOpen) setResultsCollapsed(toggleMember(resultsCollapsed, key));
    else updateOpenGroups(toggleMember(opened[catalogMode], key));
  }

  function toggleGroups() {
    const keys = groups.map(([key]) => key);
    if (autoOpen) setResultsCollapsed(new Set(hasOpenGroups ? keys : []));
    else updateOpenGroups(new Set(hasOpenGroups ? [] : keys));
  }

  function toggleFavorite(key) {
    const next = toggleMember(favorites, key);
    setFavorites(next);
    const stored = save('vst3-favorites', [...next]);
    const message = next.has(key) ? 'Добавлено в избранное.' : 'Убрано из избранного.';
    setStatus(stored ? message : `${message} Сохранение доступно только в этой сессии.`);
    if (showFavorites && !next.has(key)) favoritesButton.current.focus({ preventScroll: true });
  }

  function handleTabKeys(event) {
    const index = tabs.findIndex((tab) => tab.mode === activeTab);
    const nextIndex = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (nextIndex === undefined) return;
    event.preventDefault();
    selectMode(tabs[nextIndex].mode);
    document.getElementById(tabs[nextIndex].id).focus();
  }

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    save('mix-atlas-theme', theme);
  }, [theme]);

  useLayoutEffect(() => {
    if (!inChain && focusOnReturn.current) {
      focusOnReturn.current = false;
      searchField.current.focus();
      searchField.current.select();
    }
  }, [inChain]);

  useLayoutEffect(() => {
    if (exactKey) document.getElementById('groups').focus();
  }, [exactKey]);

  useEffect(() => {
    function syncPlugin() {
      const chain = chainFromHash();
      if (chain) setMode(chain);
      setExactKey(linkedPluginKey());
      setResultsCollapsed(new Set());
    }
    window.addEventListener('hashchange', syncPlugin);
    return () => window.removeEventListener('hashchange', syncPlugin);
  }, []);

  useLayoutEffect(() => {
    const sync = () => {
      const height = heading.current.getBoundingClientRect().height + controls.current.getBoundingClientRect().height;
      document.documentElement.style.setProperty('--sticky-offset', `${height}px`);
    };
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(heading.current);
    observer.observe(controls.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    function handleShortcut(event) {
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.key.toLowerCase() !== 'k') return;
      event.preventDefault();
      if (inChain) {
        focusOnReturn.current = true;
        selectMode(catalogMode);
      } else {
        searchField.current.focus();
        searchField.current.select();
      }
    }
    document.addEventListener('keydown', handleShortcut);
    return () => document.removeEventListener('keydown', handleShortcut);
  }, [inChain, catalogMode]);

  return (
    <>
      <a className="skip" href={'#' + (chainPanel || 'groups')}>
        {inChain ? 'К цепочке обработки' : 'К списку плагинов'}
      </a>
      <main className="browser">
        <header className="heading" ref={heading}>
          <div className="identity"><Icon name="library" className="library-mark" /><h1>Плагины</h1><span>{plugins.length}</span></div>
          <div className="library-actions">
            <button id="favoritesOnly" ref={favoritesButton} className="favorite-filter" aria-pressed={showFavorites}
              hidden={inChain} onClick={() => {
                leavePlugin();
                setFavoritesOnly(!showFavorites);
                setResultsCollapsed(new Set());
                window.scrollTo(0, 0);
              }}><Icon name="star" /><span>Избранное</span></button>
            <button id="theme" className="theme-button" aria-label={themeAction} title={themeAction}
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
              <span className="theme-swatch" aria-hidden="true" />
            </button>
          </div>
          <div className="search" hidden={inChain}>
            <span data-icon="search"><Icon name="search" /></span>
            <input id="search" ref={searchField} type="search" value={search}
              placeholder={showFavorites ? 'Поиск в избранном…' : 'Плагин, издатель или задача…'} aria-label={showFavorites ? 'Поиск в избранном' : 'Поиск по всей библиотеке'}
              autoComplete="off" spellCheck={false} onChange={(event) => changeSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Escape' && search) { event.preventDefault(); clearSearch(); }
              }}
            />
            <kbd aria-hidden="true">⌘ K</kbd>
            <button id="clearSearch" className="icon-button" aria-label="Очистить поиск"
              title="Очистить поиск" hidden={!search} onClick={clearSearch}><Icon name="close" /></button>
          </div>
        </header>
        <div className="workspace">
          <div className="browse-controls" ref={controls}>
            <div className="list-heading">
              <div className="tabs" role="tablist" aria-label="Способ навигации" onKeyDown={handleTabKeys}>
                {tabs.map((tab) => (
                  <button key={tab.mode} id={tab.id} role="tab" aria-selected={activeTab === tab.mode}
                    aria-controls={tab.panel || 'groups'} tabIndex={activeTab === tab.mode ? 0 : -1}
                    onClick={() => selectMode(tab.mode)}>{tab.label}
                    {tab.mode === 'changes' && <span className="changes-count">{changeCount}</span>}
                  </button>
                ))}
              </div>
              <span id="resultCount" role="status" aria-live="polite" hidden={inChain}>
                {pluginCount(matches.length)}
              </span>
            </div>
            <div className="catalog-filters" role="group" aria-label="Фильтры обработки" hidden={inChain || !showFilters}>
              <div className="track-options" role="group" aria-label="Подходит для">
                {useChoices.map(([key, label]) => (
                  <button type="button" key={key} aria-pressed={use === key} onClick={() => chooseUse(key)}>
                    {key === 'instruments' ? 'Инстр. дорожки' : label}
                  </button>
                ))}
              </div>
              <label className="track-select">Подходит для
                <select value={use} onChange={(event) => chooseUse(event.target.value)}>
                  {useChoices.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                </select>
              </label>
              <label className="type-select"><span>Тип обработки</span>
                <select value={category} onChange={(event) => {
                  setCategory(event.target.value);
                  setResultsCollapsed(new Set());
                  window.scrollTo(0, 0);
                }}>
                  <option value="">Все типы</option>
                  {processingCategories.map(([key, label]) => (
                    <option key={key} value={key} disabled={!categoryCounts[use][key]}>{label} · {categoryCounts[use][key]}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="list-toolbar" hidden={inChain}>
              <Alphabet groups={groups} hidden={!showAlphabet} />
              <span id="navigationHint" hidden={showAlphabet}>
                {exactKey ? 'Карточка плагина' : showFavorites ? 'Избранное по всей библиотеке'
                  : query ? 'Результаты поиска по библиотеке' : navigationHints[catalogMode]}
              </span>
              <div>
                <button id="reset" className="text-button" hidden={!exactKey && !activeUse && !activeCategory && !showFavorites}
                  onClick={resetFilters}>{exactKey ? 'К каталогу' : 'Сбросить фильтры'}</button>
                <button id="collapse" className="text-button" hidden={!groups.length || Boolean(exactKey)} onClick={toggleGroups}>
                  {hasOpenGroups ? 'Свернуть всё' : 'Развернуть всё'}
                </button>
              </div>
            </div>
          </div>
          <PluginGroups hidden={inChain} mode={groupMode} tab={activeTab} groups={groups} favorites={favorites}
            use={activeUse} category={activeCategory} favoritesEmpty={showFavorites && !query}
            onToggle={toggleGroup} onFavorite={toggleFavorite} isOpen={isOpen} onReset={resetFilters} />
          <MasterChain hidden={chainPanel !== 'masterChain'} />
          <VocalChain hidden={chainPanel !== 'vocalChain'} />
          <footer id="catalogFooter" hidden={inChain}>
            <span>Последние установленные версии</span><a href="#top" id="backToTop">К началу</a>
          </footer>
        </div>
        <div id="status" className="sr-only" role="status">{status}</div>
      </main>
    </>
  );
}
