(() => {
    const root = document.getElementById('np-diary-palettes');
    const bridge = globalThis.NotebookAndroid;
    const icon = () => '';
    const all = 'Wszystkie';
    const uncategorized = 'Bez kategorii';
    const defaultCategories = [
      { name: 'Przemyślenia', color: '#194caf' }, { name: 'Zadania', color: '#9a3810' },
      { name: 'Rzeczy domowe', color: '#246047' }, { name: 'Zakupy', color: '#785512' },
      { name: 'Pomysły', color: '#7130a1' },
    ];
    const palettes=[
['Leśny','#f4f6ed','#183d33','#506957','#dce7da','#fffefa','#135641','#fff','#ba974f'],
['Kawiarnia','#f4e3d1','#492e25','#75533d','#e3c5a6','#fff6eb','#884826','#fff','#c37c3c'],
['Północ','#111a30','#edf2ff','#b3c2de','#334665','#1d2c49','#b7d1fc','#12223d','#8faad9'],
['Lawenda','#f4eefc','#40245d','#6c5283','#e4d7f4','#fffaff','#723b9b','#fff','#b78ac9'],
['Biblioteka','#39271f','#ffe9bd','#e0c49c','#694935','#493327','#edc67f','#37201a','#e0ae51'],
['Ocean','#e3f5f7','#113c56','#346578','#bde3e9','#f8ffff','#006777','#fff','#42aeae']];
    const options = names => names.map(name => `<option>${name}</option>`).join('');
    const normalize = value => value.toLocaleLowerCase('pl').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ł', 'l');
    const quotes = [
      'Zapisz następny krok, zanim zamkniesz temat.',
      'Dwie minuty na start to już start.',
      'Odpoczynek jest częścią pracy.',
      'Zostaw sobie dziś odrobinę miejsca na niespodzianki.',
      'Wybierz jedną rzecz, którą da się skończyć.',
      'Pusta kartka przyjmie też niedoskonałe zdanie.',
      'Przenieś termin, jeśli zmieniły się warunki.',
      'Odpowiedz krótko. Szczegóły możesz dopisać.',
      'Połóż potrzebną rzecz tam, gdzie jej użyjesz.',
      'Trudne zadanie może zacząć się od otwarcia pliku.',
      'Zacznij od tego, co odblokuje następny krok.',
      'Poproś o konkretną pomoc, zanim zabraknie Ci sił.',
      'Niejasne zadanie zamień w pytanie.',
      'Zapisz decyzję razem z powodem.',
      'Sprawdź, ile czasu naprawdę zabiera ten krok.',
      'Skróć listę do tego, co możesz dziś ruszyć.',
      'Zrób przerwę, zanim zaczniesz powtarzać ten sam błąd.',
      'Na koniec dnia zapisz, gdzie skończyłeś.',
      'Odłóż telefon na czas jednej konkretnej czynności.',
      'Przygotuj potrzebne rzeczy przed rozpoczęciem.',
      'Rzeczy do zrobienia zapisuj czasownikami.',
      'Pytanie zadane dziś może oszczędzić jutro godzinę.',
      'Zostaw bufor pomiędzy wymagającymi sprawami.',
      'Sprawdź, czy termin wynika z potrzeby, czy z przyzwyczajenia.',
      'Pierwszą próbę zaplanuj tak, żeby dało się ją łatwo poprawić.',
      'Jeśli coś działa, zapisz, w jakich warunkach.',
      'Zmiana zdania po nowych informacjach ma sens.',
      'Przy długim zadaniu ustal moment na sprawdzenie postępu.',
      'Dobrze postawione pytanie porządkuje pół rozmowy.',
      'Daj ważnej sprawie konkretną godzinę.',
      'Zacznij rozmowę od tego, czego potrzebujesz.',
      'Rzecz odłożoną o tydzień możesz ocenić od nowa.',
      'Dziś wystarczy robocza wersja.',
      'Zapisz fakt, zanim dopiszesz do niego interpretację.',
      'Jedna zamknięta sprawa zwalnia miejsce w głowie.',
      'Jeśli ciągle odkładasz ten krok, zmniejsz go o połowę.',
      'Spróbuj wykonać trudny krok w porze, gdy masz najwięcej energii.',
      'Wyjaśnij skrót, zanim zapomnisz, co znaczył.',
      'Przed zgodą sprawdź, co już masz w kalendarzu.',
      'W razie wątpliwości zacznij od wersji odwracalnej.',
      'Wybierz najprostszy sposób sprawdzenia pomysłu.',
      'Zakończ rozmowę ustaleniem, kto robi następny krok.',
      'Notatka ma być czytelna jutro. Jedno zdanie często wystarczy.',
      'Zacznij od uprzątnięcia miejsca na jedną rzecz.',
      'Dopisz do celu, po czym poznasz, że wystarczy.',
      'Jeśli uwaga odpływa, zapisz myśl i wróć do czynności.',
      'Sprawy, na które czekasz, zapisz w jednym miejscu.',
      'Przed kolejną próbą zmień jedną rzecz.',
      'Zapisz pomysł bez obietnicy, że go zrealizujesz.',
      'Powrót po przerwie też jest krokiem do przodu.',
    ];
    const clock = new Intl.DateTimeFormat('sv-SE', { dateStyle: 'short', timeStyle: 'short' });
    const localNow = () => clock.format(new Date()).replace(' ', 'T');
    function tomorrow() {
      const date = new Date(`${localNow().slice(0, 10)}T00:00:00Z`);
      date.setUTCDate(date.getUTCDate() + 1);
      return `${date.toISOString().slice(0, 10)}T09:00`;
    }
    const displayReminder = stamp => {
      const [date, time] = stamp.split('T');
      return `${date.split('-').reverse().join('.')} o ${time}`;
    };
    const search = `<label class="np-search">${icon('search')}<input type="search" aria-label="Szukaj w notatkach" placeholder="Szukaj w notatkach…" autocomplete="off"></label>`;
    const hands = ['Atrament Beta','Caveat','Kalam','Patrick Hand','Dancing Script','Marck Script','Mali'];
    const papers = ['Las','Zamek','Morze','Linie','Kratka','Len'];
    const editor = `<form class="np-compose">
      <div class="np-front">
        <div class="np-prompt">Co chodzi Ci po głowie?</div>
        <div class="np-page"><div class="np-editable np-rich" contenteditable="true" role="textbox" aria-label="Treść notatki" aria-multiline="true" data-placeholder="Zacznij pisać…"></div></div>
        <select name="category" aria-label="Kategoria notatki"></select>
      </div>
      <div class="np-panels">
        <button type="button" class="np-secondary" aria-controls="np-look" aria-expanded="false">◉ Wygląd</button>
        <button type="button" class="np-secondary" aria-controls="np-format" aria-expanded="false">Aa · Formatowanie</button>
      </div>
      <div id="np-look" hidden>
      <div class="np-typography">
        <label class="np-choice np-choice-mode"><span><b aria-hidden="true">▤</b>Kartka</span><select name="mode" aria-label="Tryb notatki"><option value="">Żółte karteczki</option><option value="paper">Kartka papieru</option></select></label>
        <label class="np-choice np-choice-ink"><span><b aria-hidden="true">●</b>Atrament</span><select name="ink" aria-label="Atrament" hidden><option value="">Czarny</option><option value="blue">Granatowy</option><option value="green">Zielony</option></select></label>
      </div>
      <div class="np-papers" role="group" aria-label="Rodzaj papieru"></div>
      <div class="np-typography" role="group" aria-label="Czcionka i rozmiar">
        <label class="np-choice np-choice-font"><span><b aria-hidden="true">Aa</b>Czcionka</span><select name="font" aria-label="Czcionka">${options([...hands,'Bezszeryfowa', 'Szeryfowa', 'Monospace'])}</select></label>
        <label class="np-choice np-choice-size"><span><b aria-hidden="true">↕</b>Rozmiar</span><select name="size" aria-label="Rozmiar tekstu">${options(['16 px', '18 px', '20 px','22 px','24 px','25 px','26 px','28 px'])}</select></label>
      </div>
      </div>
      <div id="np-format" hidden>
      <div class="np-tools" role="group" aria-label="Formatowanie notatki">
        <button type="button" class="np-secondary" data-command="bold"><b>B</b> Pogrub</button>
        <button type="button" class="np-secondary" data-command="paste">▣ Wklej</button>
        <button type="button" class="np-secondary" data-command="table">▦ Tabela</button>
        <button type="button" class="np-secondary" data-command="link" aria-expanded="false">↗ Link</button>
        <button type="button" class="np-secondary" data-command="insertOrderedList" aria-label="Lista numerowana">1. Numerowanie</button>
        <button type="button" class="np-secondary" data-command="insertUnorderedList" aria-label="Lista punktowana">• Punktory</button>
      </div>
      <div class="np-link-fields" hidden>
        <input name="linkUrl" type="text" inputmode="url" aria-label="Adres linku" placeholder="https://…">
        <button type="button" class="np-secondary" data-command="insertLink">Wstaw link</button>
      </div>
      <label class="np-editor-label">Tytuł (opcjonalnie)<input name="title" type="text" maxlength="120" autocomplete="off"></label>
      </div>
      <p class="np-editor-status" role="status"></p>
      <button type="submit" class="np-save">Zapisz notatkę</button>
    </form>`;
    const reminderControls = `<div class="np-reminder">
      <p data-reminder-status role="status" hidden></p>
      <button type="button" class="np-secondary" data-action="notify-settings" hidden>Włącz powiadomienia</button>
      <button type="button" class="np-secondary" data-action="exact-settings" hidden>Włącz przypomnienia o dokładnej godzinie</button>
      <div class="np-actions">
        <button type="button" class="np-secondary" data-action="tomorrow">Przypomnij jutro</button>
        <button type="button" class="np-secondary" data-action="reminder-fields" aria-expanded="false">Wybierz termin</button>
        <button type="button" class="np-secondary" data-action="remove-reminder" hidden>Usuń przypomnienie</button>
      </div>
      <form class="np-reminder-form" hidden>
        <label>Dzień <input type="date" name="day" required></label>
        <label>Godzina <input type="time" name="hour" required></label>
        <button class="np-save" type="submit">Ustaw przypomnienie</button>
      </form>
    </div>`;
    const back = `<button type="button" class="np-secondary" data-action="back">${icon('arrow-left')}Wróć</button>`;

    function loadState() {
      try {
        return JSON.parse(bridge ? bridge.load() : localStorage.getItem('notebook') || '{}');
      } catch { return {}; }
    }

    root.querySelectorAll('.np-phone').forEach(phone => {
      const state = loadState();
      let tourSeen=state.tourSeen===true;
      let notes = Array.isArray(state.notes) ? state.notes : [];
      const categories = Array.isArray(state.categories) ? state.categories : defaultCategories.map(category => ({ ...category }));
      let nextId = Math.max(Number(state.nextId) || 1, ...notes.map(note => note.id + 1));
      const drafts = state.drafts && typeof state.drafts === 'object' ? state.drafts : {};
      let editingId = null;
      let pinned = state.pinned || 0;
      let theme=palettes[state.palette]?Number(state.palette):state.palette==='plum'?3:0;
      let selectedCategory = all;
      let activeNote = null;
      let savedNote = null;
      let activeNoteId = null;
      let quoteIndex = -1;
      let showQuote = state.showQuote !== false;
      let todo=state.tasks?.todo || (state.sequence?.pending || []).map(id=>notes.find(n=>n.id===id)).filter(Boolean).map(n=>({text:n.title||n.text||'Zadanie'}));
      let done=state.tasks?.done||[], started=state.tasks?.started||false;
      const books=state.books||[];
      let scratch={todo,done,started},activeBook=books.find(x=>x.id===state.activeBook&&!x.vault)||scratch;
      ({todo,done,started}=activeBook);
      let sequence=null,showWaiting=false;
      let previousSequence = null;

      const longDate = new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'long', weekday: 'long' });
      const quoteBox = `<figure class="np-quote" data-quote-box><blockquote data-quote aria-live="polite"></blockquote><button type="button" class="np-shuffle" data-action="quote">Losuj cytat</button></figure>`;
      const masthead = `<div class="np-calendar"><div><h1>Notatnik</h1><p data-today-label>${longDate.format(new Date())}</p></div>${quoteBox}<button type="button" class="np-secondary" data-action="settings">Ustawienia</button></div>`;

      phone.innerHTML = `
        <section class="np-home" data-view="home">
          <header class="np-cards-top">
            ${masthead}
            <nav class="np-tabs"><button type="button" class="np-secondary" data-action="write" aria-pressed="true">Napisz</button><button type="button" class="np-secondary" data-action="saved">Zapisane</button>
            <button type="button" class="np-secondary" data-action="sequence-open">Moja lista</button></nav><section class="taskbox" hidden></section>
          </header>
          <div class="np-entry"></div>
          <div class="np-new-dock"><button type="button" class="np-secondary np-draft-button" data-action="resume-draft" hidden><span>Dokończ notatkę</span><span class="np-draft-preview"></span></button></div>
          <p class="np-app-status" data-app-status role="status" hidden></p>
          <div class="np-after" hidden><span data-feedback role="status" aria-live="polite"></span>${reminderControls}</div>
          <div class="np-notes">
            <div class="np-list-head np-notes-head">
              <h2 data-list-heading aria-live="polite">Ostatnie notatki</h2>
              <div class="np-zoom"><button type="button" class="np-secondary" aria-label="Oddal">−</button><button type="button" class="np-secondary" aria-label="Przybliż">+</button></div>
              <div class="np-note-options">
                <button type="button" class="np-secondary np-notes-menu-toggle" data-action="notes-menu" aria-label="Opcje notatek" aria-expanded="false" aria-controls="np-notes-options">⋯</button>
                <div class="np-notes-menu" id="np-notes-options" role="group" aria-label="Opcje notatek" hidden>
                  <button type="button" class="np-secondary" data-action="search" aria-controls="np-note-search">Szukaj</button>
                  <button type="button" class="np-secondary" data-action="layout">Widok listy</button>
                </div>
              </div>
            </div>
            <div class="np-chips" role="group" aria-label="Filtruj zapisane notatki"></div>
            <button type="button" class="np-secondary np-pinned-button" data-action="pinned" hidden></button>
            <div class="np-search-panel" id="np-note-search" hidden>${search}<button type="button" class="np-secondary" data-action="search-close" aria-label="Zamknij wyszukiwanie">Zamknij</button></div>
            <ul class="np-list" aria-label="Notatki"></ul>
            <p class="np-empty" hidden>Brak pasujących notatek.</p>
          </div>
        </section>
        <section class="np-inner" data-view="write" hidden><header class="np-inner-head">${back}<h1 data-editor-heading>Nowa notatka</h1></header>${editor}</section>
        <section class="np-inner" data-view="detail" hidden>
          <header class="np-inner-head">${back}<h1>Notatka</h1><button type="button" class="np-secondary" data-step="-1" aria-label="Poprzednia notatka">←</button><button type="button" class="np-secondary" data-step="1" aria-label="Następna notatka">→</button></header>
          <div class="np-detail-head"><div class="np-detail-category"></div><button type="button" class="np-secondary" data-action="edit">Edytuj</button></div>
          <div class="np-detail-title"></div>
          <div class="np-page"><div class="np-detail-text np-rich"></div></div>
          <div class="np-actions np-note-actions">
            <button type="button" class="np-secondary" data-action="pin">Przypnij</button>
            <button type="button" class="np-secondary" data-action="delete">Usuń</button>
          </div>
          ${reminderControls}
        </section>
        <section class="np-inner" data-view="settings" hidden>
          <header class="np-inner-head">${back}<h1>Ustawienia</h1></header>
          <label class="np-category"><span>Motyw aplikacji</span><select data-palette-picker></select></label>
          <label class="np-quote-setting"><input type="checkbox" data-quote-toggle>Pokaż cytat na ekranie głównym</label>
          <button type="button" class="np-secondary" data-tour>▷  Powtórz samouczek</button>
          <h2>Kategorie</h2>
          <ul class="np-queue" data-category-settings></ul>
          <form class="np-category-form">
            <label class="np-editor-label">Nazwa kategorii<input name="categoryName" required maxlength="30" type="text" autocomplete="off"></label>
            <label>Kolor <input name="categoryColor" type="color" value="#366d78"></label>
            <button type="submit" class="np-save">Dodaj kategorię</button>
            <p data-category-error role="status"></p>
          </form>
          <div class="np-actions np-settings-actions">
            <button type="button" class="np-secondary" data-action="widget">Dodaj widżet</button>
            <button type="button" class="np-secondary" data-action="notify-settings" hidden>Włącz powiadomienia</button>
            <button type="button" class="np-secondary" data-action="exact-settings" hidden>Dokładna godzina powiadomień</button>
          </div>
        </section>
        <section class="np-inner" data-view="sequence" hidden>
          <header class="np-inner-head"><button type="button" class="np-secondary" data-action="sequence-pause">Wróć do listy</button><h1>Po kolei</h1></header>
          
          <p data-sequence-progress role="status" aria-live="polite"></p>
          <section class="np-current" data-current-task>
            <span>Teraz</span>
            <h2 data-current-title></h2>
            <p data-current-body></p>
            <label class="np-done"><input type="checkbox" data-complete>Zrobione</label>
          </section>
          <div data-waiting><div class="np-list-head"><h2>Następne</h2><button type="button" class="np-secondary" data-action="sequence-reveal" aria-expanded="false" aria-controls="np-waiting-list">Pokaż wszystkie zadania</button></div><ol class="np-queue" id="np-waiting-list" data-waiting-list></ol></div>
          <div class="np-actions np-sequence-actions">
            <button type="button" class="np-secondary" data-action="sequence-skip">Pomiń na razie</button>
            <button type="button" class="np-secondary" data-action="sequence-undo" hidden>Cofnij</button>
            <button type="button" class="np-save" data-action="sequence-new" hidden>Moja lista</button>
          </div>
        </section>`;

      const form = phone.querySelector('.np-compose');
      const standalone = form.parentElement;
      const entry = phone.querySelector('.np-entry');
      const toggles = form.querySelectorAll('.np-panels button');
      function panel(id) {
        toggles.forEach(toggle=>{
          const target=toggle.getAttribute('aria-controls');
          toggle.setAttribute('aria-expanded',String(target===id));
          form.querySelector('#'+target).hidden=target!==id;
        });
      }
      toggles.forEach(toggle=>toggle.onclick=()=>panel(toggle.getAttribute('aria-expanded')==='true'?'':toggle.getAttribute('aria-controls')));
      const body = form.querySelector('[contenteditable]');
      const titleInput = form.elements.namedItem('title');
      const editorHeading = phone.querySelector('[data-editor-heading]');
      const editorStatus = form.querySelector('.np-editor-status');
      const quote = phone.querySelector('[data-quote]');
      const quotePanel = phone.querySelector('[data-quote-box]');
      const quoteToggle = phone.querySelector('[data-quote-toggle]');
      const noteCategory = form.elements.namedItem('category');
      const filterGroup = phone.querySelector('.np-chips');
      const palettePicker = phone.querySelector('[data-palette-picker]');
      const categorySettings = phone.querySelector('[data-category-settings]');
      const categoryForm = phone.querySelector('.np-category-form');
      const categoryError = categoryForm.querySelector('[data-category-error]');
      const draftButton = phone.querySelector('[data-action="resume-draft"]');
      const draftPreview = draftButton.querySelector('.np-draft-preview');
      const pinnedButton = phone.querySelector('[data-action="pinned"]');
      const appStatus = phone.querySelector('[data-app-status]');
      const input = phone.querySelector('input[type="search"]');
      const searchPanel = phone.querySelector('#np-note-search');
      const searchButton = phone.querySelector('[data-action="search"]');
      const menuButton = phone.querySelector('[data-action="notes-menu"]');
      const menu = phone.querySelector('#np-notes-options');
      const list = phone.querySelector('.np-list');
      const listHeading = phone.querySelector('[data-list-heading]');
      const empty = phone.querySelector('.np-empty');
      const feedback = phone.querySelector('.np-after');
      const status = feedback.querySelector('[data-feedback]');
      const feedbackReminder = feedback.querySelector('.np-reminder');
      const detail = phone.querySelector('[data-view="detail"]');
      const detailReminder = detail.querySelector('.np-reminder');
      const views = [...phone.querySelectorAll('[data-view]')];
      const writeButton = phone.querySelector('[data-action="write"]');
      const detailCategory = detail.querySelector('.np-detail-category');
      const detailTitle = detail.querySelector('.np-detail-title');
      const detailText = detail.querySelector('.np-detail-text');
      const detailBack = detail.querySelector('[data-action="back"]');
      const sequenceOpen = phone.querySelector('[data-action="sequence-open"]');
      
      const sequenceSkip = phone.querySelector('[data-action="sequence-skip"]');
      const sequenceReveal = phone.querySelector('[data-action="sequence-reveal"]');
      const sequenceUndo = phone.querySelector('[data-action="sequence-undo"]');
      const sequenceNew = phone.querySelector('[data-action="sequence-new"]');
      
      const waiting = phone.querySelector('[data-waiting]');
      const waitingList = phone.querySelector('[data-waiting-list]');
      const currentTask = phone.querySelector('[data-current-task]');
      const currentTitle = phone.querySelector('[data-current-title]');
      const currentBody = phone.querySelector('[data-current-body]');
      const progress = phone.querySelector('[data-sequence-progress]');
      const complete = phone.querySelector('[data-complete]');
      const fonts = { Bezszeryfowa: 'inherit', Szeryfowa: 'Georgia, serif', Monospace: 'monospace' };
      for (const name of hands) fonts[name] = '"' + name + '", sans-serif';
      let columns = [1,2,3].includes(state.columns) ? state.columns : 2;
      let board = state.board !== false;
      let filtered = [];
      let paper = '';
      const {mode, ink} = form.elements;
      const picker = form.querySelector('.np-papers');
      // Preserve the stored format for decorated sheets in older notebooks.
      const appearance = () => ({ mode:mode.value && paper ? 'beta' : mode.value, ink:ink.value, paper });
      papers.forEach((name,i)=>{
        const button = document.createElement('button');
        button.type = 'button';
        const preview = document.createElement('canvas');
        preview.setAttribute('aria-hidden','true');
        PaperArt.paint(preview,i,true);
        button.append(preview,name);
        button.onclick = () => { mode.value='paper'; paper=name; updatePage(); queueDraftSave(); };
        picker.append(button);
      });

      function decorate(element, value) {
        const wrap = element.parentElement;
        const beta = value.mode === 'beta';
        const id = beta ? Math.max(0,papers.indexOf(value.paper)) : 3;
        wrap.dataset.page = beta ? 'beta' : value.mode === 'paper' ? 'paper' : '';
        wrap.dataset.stock = String(id);
        wrap.style.setProperty('--sheet',PaperArt.bases[id]);
        wrap.style.setProperty('--pen',value.ink==='blue'?'#153976':value.ink==='green'?'#134d38':'#241f20');
        let art = wrap.querySelector('canvas');
        if (!beta) { art?.remove(); return; }
        if (!art) {
          art = document.createElement('canvas');
          art.setAttribute('aria-hidden','true');
          wrap.prepend(art);
        }
        if (art.dataset.stock !== String(id)) {
          PaperArt.paint(art,id,false);
          art.dataset.stock = String(id);
        }
      }

      function updatePage() {
        picker.hidden = !mode.value;
        ink.hidden = false;
        ink.parentElement.style.setProperty('--swatch', ink.value==='blue'?'#153976':ink.value==='green'?'#134d38':'#241f20');
        form.classList.toggle('np-yellow',!mode.value);
        Array.from(picker.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(mode.value && (paper || papers[3])===papers[i])));
        decorate(body,appearance());
      }

      const zoom = phone.querySelector('.np-zoom');
      const layout = phone.querySelector('[data-action="layout"]');
      function setGrid() {
        list.dataset.cols = board ? String(columns) : '';
        list.style.setProperty('--count',columns);
        layout.textContent = board ? 'Widok listy' : 'Karteczki';
        zoom.hidden = !board;
        zoom.children[0].disabled = columns===3;
        zoom.children[1].disabled = columns===1;
      }
      function resizeGrid(delta, anchor) {
        const before = anchor?.getBoundingClientRect().top;
        columns = Math.max(1,Math.min(3,columns+delta));
        setGrid();
        if (anchor) window.scrollBy(0,anchor.getBoundingClientRect().top-before);
        persist();
      }
      zoom.children[0].onclick = ()=>resizeGrid(1);
      zoom.children[1].onclick = ()=>resizeGrid(-1);
      layout.onclick = ()=>{board=!board; setNotesMenu(false); setGrid(); persist();};
      setGrid();
      let distance = 0, anchor;
      const gap = ([a,b])=>Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
      list.addEventListener('touchstart',event=>{
        if (!board || event.touches.length!==2) return;
        distance = gap(event.touches);
        anchor = event.target.closest('li');
      },{passive:true});
      list.addEventListener('touchmove',event=>{
        if (!distance || event.touches.length!==2) return;
        event.preventDefault();
        const now = gap(event.touches);
        if (Math.abs(now-distance)>42) {
          resizeGrid(now>distance?-1:1,anchor);
          distance=now;
        }
      },{passive:false});
      list.ontouchend=list.ontouchcancel=()=>{distance=0;};
      const arrows = detail.querySelectorAll('[data-step]');
      function step(delta) {
        const index=filtered.indexOf(activeNote);
        if(index>=0 && filtered[index+delta]) { openDetail(filtered[index+delta]); window.scrollTo(0,0); }
      }
      arrows.forEach(b=>b.onclick=()=>step(Number(b.dataset.step)));
      let swipe;
      detail.ontouchstart=e=>{swipe=e.touches.length===1 && !e.target.closest('button,input,a,select') ? e.touches[0]:null;};
      detail.ontouchend=e=>{
        if(!swipe) return;
        const end=e.changedTouches[0], dx=end.clientX-swipe.clientX;
        if(Math.abs(dx)>65 && Math.abs(end.clientY-swipe.clientY)<38 && !String(window.getSelection())) step(dx<0?1:-1);
        swipe=null;
      };
      const linkFields = form.querySelector('.np-link-fields');
      const linkToggle = form.querySelector('[data-command="link"]');
      const linkInput = form.elements.namedItem('linkUrl');
      let editorSelection = null;
      let currentView = 'home';
      let draftTimer, touring=false;

      function showStatus(message) {
        appStatus.hidden = !message;
        appStatus.textContent = message;
      }

      function persist() {
        Object.assign(activeBook,{todo,done,started});
        const json = JSON.stringify({
          notes, categories, nextId, drafts, pinned, board, columns, palette:theme, showQuote, tourSeen,
          tasks:scratch,books,activeBook:activeBook.id,
        });
        try {
          if (bridge) {
            if (!bridge.save(json)) throw new Error('Zapis do pamięci nie powiódł się');
          } else {
            localStorage.setItem('notebook', json);
          }
          return true;
        } catch {
          const message = 'Nie udało się zapisać danych. Spróbuj ponownie.';
          showStatus(message);
          if (currentView === 'write') editorStatus.textContent = message;
          return false;
        }
      }

      function applyCategoryColor(element, name) {
        const color = categories.find(item => item.name === name)?.color;
        if (typeof color === 'string' && /^#[a-f\d]{6}$/i.test(color)) element.style.setProperty('--chosen-color', color);
      }

      function refreshCategories() {
        const previous = noteCategory.value || uncategorized;
        noteCategory.replaceChildren(...[uncategorized, ...categories.map(category => category.name)].map(name => new Option(name, name)));
        noteCategory.value = previous;
        const filters = [all, ...categories.map(category => category.name)];
        filterGroup.replaceChildren(...filters.map(name => {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'np-chip';
          button.dataset.category = name;
          button.textContent = name;
          button.setAttribute('aria-pressed', String(name === selectedCategory));
          applyCategoryColor(button, name);
          return button;
        }));
      }

      function refreshSettings() {
        palettePicker.value=String(theme);
        categorySettings.replaceChildren(...categories.map(category => {
          const row = document.createElement('li');
          row.className = 'np-settings-category';
          row.dataset.category = category.name;
          applyCategoryColor(row, category.name);
          const title = document.createElement('label');
          const color = document.createElement('input');
          color.type = 'color';
          color.value = category.color;
          color.setAttribute('aria-label', `Kolor kategorii ${category.name}`);
          color.addEventListener('change', () => {
            category.color = color.value;
            applyCategoryColor(row, category.name);
            refreshCategories();
            renderList();
            persist();
          });
          title.append(category.name, color);
          row.append(title);
          return row;
        }));
      }

      // The new draft is already on the home screen. Offer unfinished edits separately.
      const newestDraft = () => Object.keys(drafts).filter(k=>k!=='new').sort((a, b) => drafts[b].touched - drafts[a].touched)[0];

      function refreshPersonal() {
        const draft = drafts[newestDraft()];
        draftButton.hidden = !draft;
        if (draft) draftPreview.textContent = draft.title?.trim() || (draft.text || '').trim().split('\n')[0] || 'Szkic notatki';
        const note = notes.find(item => item.id === pinned);
        pinnedButton.hidden = !note;
        pinnedButton.textContent = note ? `Przypięta · ${noteName(note)}` : '';
        
      }

      function refreshSystemStatus() {
        const canNotify = bridge?.canNotify() ?? false;
        const canSchedule = bridge?.canScheduleExactly() ?? false;
        phone.querySelectorAll('[data-action="notify-settings"]').forEach(button => { button.hidden = !bridge || canNotify; });
        phone.querySelectorAll('[data-action="exact-settings"]').forEach(button => { button.hidden = !bridge || canSchedule; });
        phone.querySelector('[data-today-label]').textContent = longDate.format(new Date());
      }

      function shuffleQuote() {
        const offset = 1 + Math.floor(Math.random() * (quotes.length - 1));
        quoteIndex = quoteIndex < 0 ? Math.floor(Math.random() * quotes.length) : (quoteIndex + offset) % quotes.length;
        quote.textContent = `„${quotes[quoteIndex]}”`;
      }

      function refreshQuote() {
        quotePanel.hidden = !showQuote;
        quoteToggle.checked = showQuote;
        if (showQuote && quoteIndex < 0) shuffleQuote();
      }

      function setNotesMenu(open, restoreFocus = false) {
        menu.hidden = !open;
        menuButton.setAttribute('aria-expanded', String(open));
        if (open) searchButton.focus({ preventScroll: true });
        else if (restoreFocus) menuButton.focus({ preventScroll: true });
      }

      function setSearchOpen(open, restoreFocus = false) {
        searchPanel.hidden = !open;
        if (open) {
          switchTab('saved');input.focus();
        } else {
          if (input.value) {
            input.value = '';
            renderList();
          }
          if (restoreFocus) menuButton.focus({ preventScroll: true });
        }
      }

      function applyTypography(element, font, size) {
        element.style.fontFamily = fonts[font] ?? 'inherit';
        element.style.fontSize = size.replace(' ', '');
      }

      function restoreSelection() {
        body.focus({ preventScroll: true });
        const selection = document.getSelection();
        if (editorSelection && body.contains(editorSelection.commonAncestorContainer)) {
          selection.removeAllRanges();
          selection.addRange(editorSelection);
        }
        return selection;
      }

      function safeUrl(value) {
        try {
          const raw = value.trim();
          if (!raw) return '';
          const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(raw) ? raw : `https://${raw}`);
          return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
        } catch { return ''; }
      }

      function renderRich(node, output) {
        const tags = ['B', 'STRONG', 'DIV', 'P', 'BR', 'UL', 'OL', 'LI', 'TABLE', 'TBODY', 'TR', 'TD', 'A'];
        for (const child of node.childNodes) {
          if (child.nodeType === Node.TEXT_NODE) {
            output.append(document.createTextNode(child.textContent));
          } else if (child.nodeType === Node.ELEMENT_NODE) {
            const href = child.tagName === 'A' && safeUrl(child.getAttribute('href') || '');
            if (tags.includes(child.tagName) && (child.tagName !== 'A' || href)) {
              const element = document.createElement(child.tagName);
              if (href) { element.href = href; element.target = '_blank'; element.rel = 'noopener noreferrer'; }
              renderRich(child, element);
              output.append(element);
            } else {
              renderRich(child, output);
            }
          }
        }
      }

      function show(name) {
        const changed = currentView !== name;
        if (changed && currentView==='home' && name!=='write' && draftTimer) captureDraft();
        currentView = name;
        views.forEach(view => { view.hidden = view.dataset.view !== name; });
        if(name==='home' && form.parentElement!==entry) loadEditor(null);
        if (changed) window.scrollTo(0, 0);
      }

      const noteName = note => note.title || note.text.split('\n')[0] || (note.html?.includes('<table') ? 'Tabela' : 'Notatka');

      function readRich(html, output) {
        const template = document.createElement('template');
        template.innerHTML = html || '';
        output.replaceChildren();
        renderRich(template.content, output);
      }

      function serializedBody() {
        const content = document.createElement('div');
        renderRich(body, content);
        return content.innerHTML;
      }

      function captureDraft() {
        if(touring)return;
        if(privateEdit)return;
        if (currentView !== 'write' && currentView !== 'home') return;
        clearTimeout(draftTimer);
        draftTimer=null;
        const key = editingId ?? 'new';
        const value = {
          ...appearance(),
          title: titleInput.value, text: form.offsetWidth?body.innerText.trim():drafts[key]?.text||body.textContent.trim(), html: serializedBody(),
          font: form.elements.font.value, size: form.elements.size.value, category: noteCategory.value,
        };
        const note = notes.find(item => item.id === editingId);
        const changed = note ? Object.keys(value).some(field => {
          if (field === 'text') return (note.text || '').trim() !== value.text;
          if (field === 'html' && !note.html) {
            const plain = document.createElement('div');
            plain.textContent = note.text || '';
            return plain.innerHTML !== value.html;
          }
          return (note[field] || '') !== value[field];
        }) : Boolean(value.title.trim() || value.text || body.querySelector('table'));
        if (changed) drafts[key] = { ...value, touched: Date.now() };
        else delete drafts[key];
        refreshPersonal();
        persist();
      }

      function openEditor(note, incomingText = '') {
        if (currentView === 'write' || currentView === 'home') captureDraft();
        if (note) {
          loadEditor(note);
          show('write');
        } else {
          show('home');
          if(incomingText) loadEditor(null,incomingText);
        }
        if(!note)switchTab('write');body.focus({preventScroll:true});
        body.scrollIntoView({block:'nearest'});
        if (incomingText) captureDraft();
      }

      function loadEditor(note, incomingText = '', example=false) {
        (note ? standalone : entry).append(form);
        editingId = note?.id ?? null;
        const value = example?note:(drafts[editingId ?? 'new'] || note);
        form.reset();
        titleInput.value = value?.title ?? '';
        readRich(value?.html, body);
        if (value?.text && !value.html) body.textContent = value.text;
        if (incomingText) body.append(document.createTextNode(`${body.textContent ? '\n\n' : ''}${incomingText}`));
        noteCategory.value = value?.category || uncategorized;
        form.elements.font.value = value?.font || (value?'Bezszeryfowa':'Atrament Beta');
        form.elements.size.value = value?.size || (value?'16 px':'25 px');
        mode.value = value?.mode ? 'paper' : '';
        ink.value = value?.ink || '';
        paper = value?.mode === 'beta' ? value.paper || papers[0] : '';
        updatePage();
        applyTypography(body, form.elements.font.value, form.elements.size.value);
        editorHeading.textContent = note ? 'Edytuj notatkę' : 'Nowa notatka';
        editorStatus.textContent = '';
        editorSelection = null;
        linkFields.hidden = true;
        linkToggle.setAttribute('aria-expanded', 'false');
        panel('');
        const titleLabel=titleInput.parentElement;
        if(titleInput.value) form.prepend(titleLabel);
        else form.querySelector('#np-format').append(titleLabel);
        form.querySelector('.np-save').textContent=note?'Zapisz zmiany':'Zapisz notatkę';
        form.querySelector('.np-prompt').textContent=note?'Edytuj notatkę':'Co chodzi Ci po głowie?';
      }

      function openDetail(note) {
        if(note.vault){askPin(note);return;}
        if (currentView === 'write') captureDraft();
        scale=1;detailText.style.lineHeight='';detailTitle.style.fontSize='';activeNote = note;
        activeNoteId = String(note.id);
        detailCategory.textContent = note.category;
        detailTitle.textContent = note.title;
        readRich(note.html, detailText);
        if (!note.html) detailText.textContent = note.text;
        phone.querySelector('[data-action="pin"]').textContent = note.id === pinned ? 'Odepnij' : 'Przypnij';
        applyTypography(detailText, note.font, note.size ?? '16 px');
        decorate(detailText,note);
        const index=filtered.indexOf(note);
        arrows[0].disabled=index<=0;
        arrows[1].disabled=index<0 || index===filtered.length-1;
        toggleReminderForm(detailReminder, false);
        updateReminder(detailReminder, note);
        show('detail');
        detailBack.focus({ preventScroll: true });
      }

      const section=phone.querySelector('.taskbox'),savedTab=phone.querySelector('[data-action=saved]');
      let tab='write';
      function switchTab(name){
        if(tab==='write' && draftTimer)captureDraft();
        tab=name;
        if(name!=='saved')setSearchOpen(false);
        for(const [b,key] of [[writeButton,'write'],[savedTab,'saved'],[sequenceOpen,'tasks']])
          b.setAttribute('aria-pressed',String(name===key));
        entry.hidden=name!=='write';
        draftButton.parentElement.hidden=name!=='write';
        section.hidden=name!=='tasks';
        phone.querySelector('.np-notes').hidden=name!=='saved';
        feedback.hidden=name!=='saved'||!savedNote;
        if(name==='tasks')library();
        window.scrollTo(0,0);
      }
      palettes.forEach((p,i)=>palettePicker.add(new Option(p[0],String(i))));
      function paintTheme(){
        const p=palettes[theme];
        phone.dataset.palette=String(theme);
        phone.style.colorScheme=[2,4].includes(theme)?'dark':'light';
        ['paper','ink','quiet','line','field','accent','on-accent','gold'].forEach((key,i)=>phone.style.setProperty('--'+key,p[i+1]));
        phone.style.setProperty('--tint',p[4]);
        document.body.style.background=p[1];
      }
      const el=(tag,text,cls)=>{const x=document.createElement(tag);x.textContent=text;if(cls)x.className=cls;return x};
      function button(label,fn){const b=el('button',label);b.type='button';b.onclick=fn;return b}
      function useBook(book){
        activeBook=book;
        ({todo,done,started}=book);
        sequence=previousSequence=null;showWaiting=false;
        phone.querySelector('[data-current-title]').textContent='';
        phone.querySelector('[data-current-body]').textContent='';
        waitingList.replaceChildren();
      }
      function changeBook(book,replacement){
        const i=books.indexOf(book),old=activeBook;
        if(i<0)return false;
        books.splice(i,1,...(replacement?[replacement]:[]));
        if(old===book)useBook(scratch);
        if(!persist()){
          books.splice(i,replacement?1:0,book);useBook(old);return false;
        }
        dialog.close();library();return true;
      }
      function allLists(){
        if(!persist())return;
        if(currentView==='sequence'){goHome();switchTab('tasks')}
        library();window.scrollTo(0,0);
      }
      function library(){
        if(scratch.todo.length||scratch.done.length||scratch.name?.trim()){
          const prev=scratch;
          const promoted={...prev,id:'list-'+crypto.randomUUID(),name:prev.name?.trim()||(prev.todo[0]||prev.done[0])?.text.slice(0,48)||'Bez nazwy'};
          books.unshift(promoted);
          scratch={todo:[],done:[],started:false};
          if(activeBook===prev)activeBook=promoted;
          if(!persist()){
            books.shift();scratch=prev;if(activeBook===promoted)activeBook=prev;
            listView();return;
          }
        }
        section.classList.add('shelf-view');
        section.replaceChildren();
        const head=el('div','','status');
        head.append(el('h2','Moja lista'),el('small','Zapisane ('+books.length+')'));
        const open=book=>{useBook(book);persist();listView();window.scrollTo(0,0)};
        const fresh=button(scratch.todo.length||scratch.done.length?'Wróć do szkicu':'+ Nowa lista',()=>open(scratch));
        fresh.className='np-save';section.append(head);
        if(!books.length)section.append(el('p','Tu pojawią się zapisane listy.'));
        for(const book of books){
          const box=el('div','','bookrow');
          if(book.vault){
            const unlock=button('🔒  Prywatna lista · Otwórz',()=>askPin(book,true));
            unlock.className='lockedbook';box.append(unlock);
          }else{
            const title=button(book.name||'Bez nazwy',()=>open(book));title.className='bookname';
            const meter=el('div','','taskmeter'),bar=el('div','');
            bar.style.width=100*book.done.length/Math.max(1,book.todo.length+book.done.length)+'%';meter.append(bar);
            const more=button('⋯',()=>{tools.hidden=!tools.hidden;more.setAttribute('aria-expanded',String(!tools.hidden))});
            more.className='bookmore';more.setAttribute('aria-label','Opcje listy');
            const tools=el('div','','rowops');
            tools.append(button('Edytuj',()=>open(book)),button('Ukryj',()=>askPin(book,true)),
              button('Usuń',()=>{if(confirm('Usunąć listę „'+book.name+'” ze wszystkimi zadaniami?'))changeBook(book,null)}));
            tools.hidden=true;
            box.append(title,more,el('small',book.done.length+' z '+(book.todo.length+book.done.length)+' gotowe'),meter,tools);
            box.onclick=e=>{if(!e.target.closest('button,.rowops'))open(book)};
          }
          section.append(box);
        }
        section.append(fresh);
      }
      function dragTask(handle,line,group,commit){
        handle.classList.add('task-grip');
        handle.replaceChildren(el('span','⋯'));
        handle.oncontextmenu=e=>e.preventDefault();
        let press=null,block=false;
        handle.addEventListener('click',e=>{
          if(block&&e.detail){e.preventDefault();e.stopImmediatePropagation()}
        },true);
        function slide(d){
          const offset=d.y-d.start+d.top-group.getBoundingClientRect().top;
          const dy=Math.max(-d.base.top,Math.min(d.end-d.base.bottom,offset));
          const edge=(dy<0?d.base.top:d.base.bottom)+dy;
          let to=d.from;
          d.rects.forEach((rect,i)=>{
            if(i<d.from&&dy<0&&edge<rect.middle)to=Math.min(i,to);
            if(i>d.from&&dy>0&&edge>rect.middle)to=Math.max(i,to);
          });
          d.to=to;
          d.nodes.forEach((n,i)=>{
            const shift=i===d.from?dy:i>d.from&&i<=to?-d.base.height:i<d.from&&i>=to?d.base.height:0;
            n.style.transform='translateY('+shift+'px)'+(i===d.from?' scale(1.015)':'');
          });
        }
        function scroll(d){
          if(d!==press)return;
          if(!line.isConnected||document.hidden||group.closest('dialog:not([open])')){end();return}
          const host=group.closest('dialog')||document.scrollingElement;
          const rect=host===document.scrollingElement?{top:0,bottom:innerHeight}:host.getBoundingClientRect();
          const speed=d.y<rect.top+48?-7:d.y>rect.bottom-48?7:0;
          if(speed){host.scrollTop+=speed;slide(d)}
          d.frame=requestAnimationFrame(()=>scroll(d));
        }
        handle.onpointerdown=e=>{
          if(!e.isPrimary||e.button!==0||press)return;
          block=false;
          const d=press={id:e.pointerId,start:e.clientY,y:e.clientY};
          handle.setPointerCapture(e.pointerId);
          d.timer=setTimeout(()=>{
            if(press!==d||!line.isConnected||document.hidden)return;
            block=true;
            const ops=group.closest('.taskbox')?.querySelector('.rowops');
            if(ops)ops.hidden=true;
            d.nodes=[...group.children];d.from=d.nodes.indexOf(line);
            d.top=group.getBoundingClientRect().top;
            d.rects=d.nodes.map(n=>{
              const r=n.getBoundingClientRect(),top=r.top-d.top;
              return {top,bottom:top+r.height,middle:top+r.height/2,height:r.height}
            });
            d.base=d.rects[d.from];d.end=d.rects.at(-1).bottom;
            group.classList.add('moving');line.classList.add('lifted');
            slide(d);scroll(d);bridge?.taskHaptic?.();
          },400);
        };
        handle.onpointermove=e=>{
          if(press?.id!==e.pointerId)return;
          press.y=e.clientY;
          if(press.nodes)slide(press);
        };
        function end(e){
          const d=press;
          if(!d||(e&&d.id!==e.pointerId))return;
          press=null;clearTimeout(d.timer);
          if(!d.nodes)return;
          cancelAnimationFrame(d.frame);
          const drop=e?.type==='pointerup'&&line.isConnected;
          if(drop){d.y=e.clientY;slide(d)}
          d.nodes.forEach(n=>n.style.transform='');
          group.classList.remove('moving');line.classList.remove('lifted');
          if(drop&&d.to!==d.from)commit(d.from,d.to);
        }
        handle.onpointerup=handle.onpointercancel=handle.onlostpointercapture=end;
      }
      function listView(priv=null){
        if(priv?.type)priv=null;
        const status=el('div','','status'),amount=el('span',''),pad=el('div','','pad');
        const meter=el('div','','taskmeter'),bar=el('div','');
        meter.append(bar);
        if(!priv)section.classList.remove('shelf-view');
        const title=el('input','','booktitle');
        title.placeholder='Nazwa listy';title.maxLength=80;title.value=activeBook.name||'';
        title.setAttribute('aria-label','Nazwa listy');
        title.oninput=()=>{activeBook.name=title.value;persist()};
        title.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();field.focus()}};
        const shelf=button('←  Powrót',allLists);
        shelf.className='bookshelf';
        status.append(shelf,amount);
        const saveList=button('Zapisz listę',allLists);
        saveList.className='np-save book-save';
        const field=el('textarea',''),mirror=el('div','','taskmirror'),ops=el('div','','rowops');
        field.setAttribute('aria-label','Zadania, każde w osobnym wierszu');
        field.placeholder='Wpisz lub wklej listę…';
        field.rows=1;
        field.enterKeyHint='enter';
        function syncPublic(pending,completed,save){
          todo=pending;done=completed;
          if(save)persist();
        }
        const source=priv?.book||activeBook;
        let rows=[...source.todo.map(t=>({text:t.text,part:t.part})),...source.done.map(t=>({text:t.text,checked:true}))];
        if(source.order?.length===rows.length&&source.order.filter(Boolean).length===source.done.length){
          let pending=0,complete=source.todo.length;
          rows=source.order.map(checked=>rows[checked?complete++:pending++]);
        }
        const start=button((priv?.book||activeBook).started?'Kontynuuj skupienie':'◎　Po kolei',()=>{
          if(priv){priv.book.started=true;priv.update();priv.focus();return}
          if(!todo.length)return;
          started=true;showWaiting=false;previousSequence=null;
          sequence={pending:todo,done:done.length};renderSequence();persist();show('sequence');
        });
        start.className='np-save';
        pad.append(mirror,field);
        const sheet=el('div','','task-paper'),focusPanel=el('div','','focus-panel');
        if(priv){
          shelf.remove();
          saveList.textContent='Zapisz zmiany';
          saveList.onclick=priv.save;

          sheet.append(status,meter,pad,ops,saveList);
        }else sheet.append(status,title,meter,pad,ops);
        (priv?.container||section).replaceChildren(sheet,focusPanel);
        const focusLabel=el('div','','focus-caption');
        focusLabel.append(el('b','Tryb skupienia'),el('small','ADHD friendly'));
        focusPanel.append(focusLabel,start,el('p','Zobaczysz jedno zadanie. Pozostałe będą rozmyte. Dotknij „Zrobione”, aby odsłonić następne.','focus-info'));
        function menu(i){
          if(!ops.hidden&&ops.index===i){ops.hidden=true;return}
          ops.index=i;ops.hidden=false;
          function move(delta){
            const item=rows.splice(i,1)[0];
            if(delta)rows.splice(i+delta,0,item);
            render(true,true);
          }
          const up=button('↑ Wyżej',()=>move(-1)),down=button('↓ Niżej',()=>move(1));
          up.disabled=!i;down.disabled=!rows[i+1]?.text.trim();
          ops.replaceChildren(up,down,button('Usuń',()=>move(0)),button('×',()=>ops.hidden=true));
          ops.scrollIntoView({block:'nearest'});
        }
        function render(write,save){
          ops.hidden=true;
          if(write)field.value=rows.map(r=>r.text).join('\n');
          const todo=[],done=[];
          mirror.replaceChildren();
          rows.forEach((r,i)=>{
            const line=el('div','','taskline'),text=r.text.trim();
            const measure=el('span',r.text||' ','measure');
            measure.setAttribute('aria-hidden','true');
            line.append(measure);
            if(text){
              (r.checked?done:todo).push({text,part:r.checked?undefined:r.part});
              const label=el('label',''),c=el('input','');
              c.type='checkbox';c.checked=!!r.checked;c.setAttribute('aria-label',text);
              c.onchange=()=>{r.checked=c.checked;render(false,true)};
              label.append(c);
              const more=button('⋯',()=>menu(i));
              more.setAttribute('aria-label','Opcje zadania '+text);
              dragTask(more,line,mirror,(from,to)=>{
                rows.splice(to,0,rows.splice(from,1)[0]);
                render(true,true);
              });
              line.append(label,more);
              if(r.checked)line.classList.add('finished');
            }
            mirror.append(line);
          });
          source.order=rows.filter(r=>r.text.trim()).map(r=>!!r.checked);
          const total=todo.length+done.length;
          amount.textContent=done.length+' z '+total+' gotowe';
          bar.style.width=100*done.length/Math.max(1,total)+'%';
          start.disabled=!todo.length;saveList.disabled=!total&&activeBook===scratch;
          if(priv){
            Object.assign(priv.book,{todo,done});
            saveList.disabled=false;
            if(save)priv.update();
          }else syncPublic(todo,done,save);
        }
        // Map taps below wrapped text to the corresponding blank line.
        pad.addEventListener('click',e=>{
          if(e.target.closest('button,label,input')||!e.detail)return;
          const gap=e.clientY-mirror.getBoundingClientRect().bottom;
          if(gap<0)return;
          const extra=Math.floor(gap/48)+1;
          field.focus();
          field.setRangeText(String.fromCharCode(10).repeat(extra),field.value.length,field.value.length,'end');
          field.dispatchEvent(new Event('input',{bubbles:true}));
        });
        field.oninput=()=>{
          const values=field.value.split('\n');
          let first=0,last=0;
          while(first<values.length&&values[first]===rows[first]?.text)first++;
          while(last<Math.min(rows.length,values.length)-first&&values[values.length-1-last]===rows[rows.length-1-last].text)last++;
          rows=values.map((text,i)=>{
            if(i<first)return rows[i];
            if(i>=values.length-last)return rows[i+rows.length-values.length];
            return {text,checked:!!text.trim()&&values.length===rows.length&&rows[i]?.checked};
          });
          render(false,true);
        };
        render(true,false);
      }

      let pinch, scale=1;
      detail.addEventListener('touchstart',e=>{
        if(e.touches.length===2){swipe=null;pinch={gap:gap(e.touches),scale};e.preventDefault()}
      },{passive:false});
      detail.addEventListener('touchmove',e=>{
        if(!pinch||e.touches.length!==2)return;
        e.preventDefault();
        scale=Math.min(3,Math.max(.7,pinch.scale*gap(e.touches)/Math.max(1,pinch.gap)));
        const px=parseFloat(activeNote.size)||16;
        detailText.style.fontSize=px*scale+'px';
        detailText.style.lineHeight=activeNote.mode?Math.max(34,Math.ceil(px*scale*1.25/34)*34)+'px':'1.45';
        detailTitle.style.fontSize=25*scale+'px';
      },{passive:false});
      detail.addEventListener('touchend',()=>pinch=null);
      const dialog=el('dialog','','private-menu');
      phone.append(dialog);
      let pressTimer, blockUntil=0, nonce=0;
      const cancelPress=()=>clearTimeout(pressTimer);
      function showMenu(note){
        if(!note||dialog.open)return;
        blockUntil=Date.now()+650;
        if(note.vault){askPin(note);return}
        dialog.replaceChildren(el('h2','Opcje notatki'),
          button('Edytuj',()=>{dialog.close();openEditor(note)}),
          button('Ukryj',()=>askPin(note)),
          button('Usuń',()=>{dialog.close();deleteNote(note)}),
          button('Anuluj',()=>dialog.close()));
        dialog.showModal();
      }
      const targetNote=e=>notes.find(n=>n.id===Number(e.target.closest('[data-note]')?.dataset.note));
      list.addEventListener('touchstart',e=>{
        cancelPress();
        if(e.touches.length!==1){blockUntil=Date.now()+500;return}
        const note=targetNote(e);pressTimer=setTimeout(()=>showMenu(note),550);
      },{passive:true});
      for(const type of ['touchend','touchmove','touchcancel'])list.addEventListener(type,cancelPress,{passive:true});
      list.oncontextmenu=e=>{e.preventDefault();cancelPress();showMenu(targetNote(e))};
      list.addEventListener('click',e=>{if(Date.now()<blockUntil||dialog.open)e.stopImmediatePropagation()},true);
      let privateEdit=null;
      function clearPrivate(){
        if(privateEdit){
          const wasNote=!privateEdit.book;
          privateEdit=null;
          if(wasNote){linkInput.value='';loadEditor(null)}
        }
        dialog.classList.remove('vault-editor');
        nonce++;dialog.replaceChildren();bridge?.privateView?.(false);
      }
      dialog.onclose=()=>{if(!dialog.open)clearPrivate()};
      document.addEventListener('visibilitychange',()=>{if(document.hidden&&dialog.open){dialog.close();clearPrivate()}});
      const encode=bytes=>{let s='';for(const b of bytes)s+=String.fromCharCode(b);return btoa(s)};
      const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
      async function noteKey(pin,salt){
        const secret=bridge.pinMaterial(salt+'|'+pin);
        if(!secret)throw Error('Keystore');
        const raw=await crypto.subtle.importKey('raw',decode(secret),'PBKDF2',false,['deriveKey']);
        return crypto.subtle.deriveKey({name:'PBKDF2',salt:decode(salt),hash:'SHA-256',iterations:600000},raw,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
      }
      function replacePrivate(note,next,draft){
        const index=notes.indexOf(note),oldDraft=drafts[note.id],oldPin=pinned;
        if(index<0)return false;
        notes[index]=next;
        if(draft)drafts[note.id]=draft;else delete drafts[note.id];
        if(pinned===note.id)pinned=0;
        if(!persist()){
          notes[index]=note;pinned=oldPin;
          if(oldDraft)drafts[note.id]=oldDraft;else delete drafts[note.id];
          return false;
        }
        if(savedNote===note)savedNote=null;
        if(activeNote===note){activeNote=null;detailTitle.textContent='';detailText.replaceChildren()}
        bridge.cancelPreview(note.id);
        updateFeedback();refreshPersonal();setSearchOpen(false);selectCategory(all);
        dialog.close();return true;
      }
      function editLocked(item,data,key,token,msg){
        const book=data.book;
        const container=el('div','','taskbox');
        const name=el('input','');
        const close=button('Zamknij',()=>dialog.close());
        const unpin=button('Usuń PIN',()=>{
          if(!confirm('Usunąć PIN i pokazać treść bez kodu?'))return;
          if(book)changeBook(item,book);
          else replacePrivate(item,{...data.note,reminder:item.reminder},data.draft);
        });
        let revision=0;
        const session={book,container,update:()=>store(false),save:()=>store(true),focus};
        function focus(){
          const task=book.todo[0];
          if(!task){listView(session);return}
          const card=el('section','','np-current');
          const finish=button(task.part?'✓ Pierwszy krok zrobiony':'✓ Zrobione',()=>{if(task.part){delete task.part;session.update();focus();return}delete book.order;book.done.push(book.todo.shift());book.started=!!book.todo.length;session.update();focus()});
          finish.className='np-done';
          card.append(el('span','Teraz'),el('h2',task.part||task.text),finish);
          const rest=el('div','','private-waiting');
          rest.setAttribute('aria-hidden','true');
          book.todo.slice(1,4).forEach(t=>rest.append(el('p',t.text)));
          container.classList.remove('break-mode');container.replaceChildren(card,rest,button('Wróć do listy',()=>listView(session)));
          focusExtras(card,task,focus,session.update);
        }
        async function store(exit){
          if(privateEdit!==session)return;
          const version=++revision,old=item.vault;
          if(book){
            if(name.value.trim())book.name=name.value.trim();
            else if(exit){msg.textContent='Wpisz nazwę listy.';name.focus();return}
          }else{
            const value={...appearance(),title:titleInput.value,text:body.innerText.trim(),html:serializedBody(),
              font:form.elements.font.value,size:form.elements.size.value,category:noteCategory.value};
            Object.assign(data.note,data.draft,value,{updated:Date.now()});
            delete data.draft;
          }
          try{
            const iv=crypto.getRandomValues(new Uint8Array(12));
            const params={name:'AES-GCM',iv,additionalData:new TextEncoder().encode(String(item.id))};
            const bytes=await crypto.subtle.encrypt(params,key,new TextEncoder().encode(JSON.stringify(data)));
            if(revision!==version||item.vault!==old||!(book?books:notes).includes(item))return;
            item.vault={salt:old.salt,iv:encode(iv),data:encode(new Uint8Array(bytes))};
            if(!persist()){item.vault=old;throw Error('save')}
            if(token===nonce&&dialog.open){
              msg.textContent='Zapisano z PIN-em';
              if(exit)dialog.close();
            }
          }catch(e){if(token===nonce)msg.textContent='Błąd zapisu. Spróbuj ponownie.'}
        }
        dialog.classList.add('vault-editor');
        msg.setAttribute('role','status');
        if(!book){
          if(draftTimer)captureDraft();
          loadEditor({...data.note,...data.draft});
          dialog.replaceChildren(el('h2','Prywatna notatka'),msg,form,close,unpin);
          form.querySelector('.np-save').textContent='Zapisz z PIN-em';
        }else{
          name.value=book.name;name.maxLength=80;name.setAttribute('aria-label','Nazwa listy');
          name.oninput=session.update;
          const leave=button('←  Powrót',()=>store(true));
          leave.className='bookshelf';
          dialog.replaceChildren(leave,el('h2','Prywatna lista'),name,msg,container,close,unpin,
            button('Usuń listę',()=>{if(confirm('Usunąć prywatną listę?'))changeBook(item,null)}));
          listView(session);
        }
        privateEdit=session;
        dialog.scrollTop=0;
      }
      function askPin(note,isBook=false){
        const locked=!!note.vault,token=++nonce;
        bridge.privateView(true);
        const field=label=>{
          const x=el('input','');x.type='password';x.inputMode='numeric';x.autocomplete='off';x.maxLength=12;
          x.placeholder=label;x.setAttribute('aria-label',label);return x
        };
        const a=field('PIN'),b=field('Powtórz PIN'),msg=el('p',''),cancel=button('Anuluj',()=>dialog.close());
        const submit=button(locked?'Otwórz':isBook?'Ukryj listę':'Ukryj notatkę',async()=>{
          if(!/^[0-9]{4,12}$/.test(a.value)){msg.textContent='Wpisz od 4 do 12 cyfr.';return}
          if(!locked&&a.value!==b.value){msg.textContent='Kody różnią się. Powtórz PIN.';b.value='';b.focus();return}
          const pin=a.value;a.value=b.value='';msg.textContent='';submit.disabled=true;
          try{
            const salt=locked?note.vault.salt:encode(crypto.getRandomValues(new Uint8Array(16)));
            const key=await noteKey(pin,salt);
            const iv=locked?decode(note.vault.iv):crypto.getRandomValues(new Uint8Array(12));
            const params={name:'AES-GCM',iv,additionalData:new TextEncoder().encode(String(note.id))};
            if(!locked){
              const payload=JSON.stringify(isBook?{book:note}:{note,draft:drafts[note.id]});
              const encrypted=await crypto.subtle.encrypt(params,key,new TextEncoder().encode(payload));
              if(token!==nonce||!dialog.open)return;
              if(isBook){
                if(!changeBook(note,{id:note.id,vault:{salt,iv:encode(iv),data:encode(new Uint8Array(encrypted))}}))msg.textContent='Błąd zapisu.';
                return;
              }
              if(!replacePrivate(note,{id:note.id,reminder:note.reminder,title:'Prywatna notatka',text:'',category:uncategorized,vault:{salt,iv:encode(iv),data:encode(new Uint8Array(encrypted))}}))msg.textContent='Błąd zapisu.';
            }else{
              const bytes=await crypto.subtle.decrypt(params,key,decode(note.vault.data));
              if(token!==nonce||!dialog.open)return;
              const data=JSON.parse(new TextDecoder().decode(bytes));
              msg.textContent='';
              editLocked(note,data,key,token,msg);
            }
          }catch(error){msg.textContent=locked?'Nie udało się otworzyć. Sprawdź PIN.':'Nie udało się ustawić PIN-u.'}
          finally{submit.disabled=false}
        });
        dialog.replaceChildren(el('h2',locked?'Wpisz PIN':isBook?'Ustaw PIN do listy':'Ustaw PIN do notatki'),a);
        if(!locked)dialog.append(b,el('small',isBook?'4–12 cyfr. Bez PIN-u nie odzyskasz listy.':'4–12 cyfr. Bez PIN-u nie odzyskasz treści. Przypomnienia będą anonimowe.'));
        dialog.append(msg,submit,cancel);
        a.onkeydown=e=>{if(e.key==='Enter')locked?submit.click():b.focus()};
        b.onkeydown=e=>{if(e.key==='Enter')submit.click()};
        if(!dialog.open)dialog.showModal();a.focus();
      }

      function focusExtras(card,task,redraw,save){
        const parent=card.parentElement;
        card.querySelector('.step-tools')?.remove();
        parent.querySelector('.pause-tools')?.remove();
        if(!task)return;
        const tools=el('div','','step-tools'),pause=el('div','','pause-tools');
        const mini=button('Za duże? Wybierz pierwszy krok',()=>{
          const input=el('input','');input.placeholder='Jaka jest pierwsza czynność?';input.maxLength=240;
          input.setAttribute('aria-label','Pierwszy krok');
          function accept(){
            if(!input.value.trim()){input.focus();return}
            task.part=input.value.trim();save();redraw()
          }
          input.onkeydown=e=>{if(e.key==='Enter')accept()};
          tools.replaceChildren(input,button('Skup się na tym kroku',accept),button('Anuluj',redraw));input.focus()
        });
        if(!task.part)tools.append(mini);
        card.append(tools);
        pause.append(button('Zrób przerwę',()=>{
          pause.classList.add('paused');
          parent.classList.add('break-mode');
          pause.replaceChildren(el('h2','Wracasz do zadania?'),el('p','„'+(task.part||task.text)+'” czeka na Ciebie.'),
            button('Kontynuuj skupienie',()=>{parent.classList.remove('break-mode');redraw()}),
            button('Pokaż listę',()=>{parent.classList.remove('break-mode');if(parent===section||parent.classList.contains('taskbox'))parent.querySelector(':scope > button:last-of-type').click();else phone.querySelector('[data-action=sequence-pause]').click()}));
        }));
        card.after(pause);
      }

      function renderSequence() {
        currentTask.parentElement.classList.remove('break-mode');
        const next = sequence.pending[0];
        focusExtras(currentTask,next,renderSequence,persist);
        complete.parentElement.lastChild.textContent=next?.part?'Pierwszy krok zrobiony':'Zrobione';
        const total = sequence.done + sequence.pending.length;
        progress.textContent = next ? `Zrobione ${sequence.done} z ${total}` : `Lista ukończona. Zrobione ${total} z ${total}.`;
        currentTask.hidden = !next;
        waiting.hidden = sequence.pending.length < 2;
        sequenceSkip.hidden = waiting.hidden;
        sequenceUndo.hidden = !previousSequence;
        sequenceNew.hidden = Boolean(next);
        complete.checked = false;
        sequenceReveal.textContent = showWaiting ? 'Rozmyj kolejne' : 'Pokaż wszystkie zadania';
        sequenceReveal.setAttribute('aria-expanded', String(showWaiting));
        if (next) {
          currentTitle.textContent = next.part||noteName(next);
          currentBody.textContent = next.title ? next.text : next.text.split('\n').slice(1).join('\n');
        }
        waitingList.replaceChildren(...sequence.pending.slice(1).map(note => {
          const item = document.createElement('li');
          item.className = 'np-order-row np-waiting';
          const checkbox = document.createElement('input');
          checkbox.type = 'checkbox';
          checkbox.disabled = true;
          checkbox.setAttribute('aria-label', 'Zadanie oczekujące');
          const title = document.createElement('span');
          if (!showWaiting) {
            title.className = 'np-veiled-title';
            title.setAttribute('aria-hidden', 'true');
          }
          title.textContent = noteName(note);
          const state = document.createElement('small');
          state.textContent = 'Czeka';
          state.setAttribute('aria-hidden', 'true');
          item.append(checkbox, title, state);
          return item;
        }));
      }

      function advanceSequence(skip) {
        if(!skip&&sequence.pending[0]?.part){delete sequence.pending[0].part;persist();renderSequence();return}
        delete activeBook.order;
        previousSequence = { pending: [...sequence.pending], done: sequence.done, completed:[...done] };
        const task = sequence.pending.shift();
        if (skip) sequence.pending.push(task);
        else { done.push(task); sequence.done += 1; } showWaiting=false;started=todo.length>0;
        renderSequence();
        persist();
        (sequence.pending.length ? complete : sequenceNew).focus({ preventScroll: true });
      }

      complete.addEventListener('change', () => advanceSequence(false));

      const stockImages = new Map();
      function renderList() {
        const query = normalize(input.value.trim());
        const shown = notes.filter(note => {
          if(note.vault)return !query&&selectedCategory===all;const matchesCategory = selectedCategory === all || note.category === selectedCategory;
          return matchesCategory && (!query || normalize(`${note.title} ${note.text}`).includes(query));
        });
        const heading = 'Zapisane notatki · '+shown.length;
        listHeading.textContent = query ? `Wyniki · ${selectedCategory}` : heading;
        empty.textContent = query ? 'Brak pasujących notatek.' : selectedCategory === all
          ? 'Tu pojawią się Twoje karteczki.'
          : 'W tej kategorii nie ma jeszcze notatek.';
        filtered = shown;
        empty.hidden = shown.length > 0;
        list.replaceChildren(...shown.map(note => {
          const item = document.createElement('li');
          const button = document.createElement('button');
          button.className = 'np-note';
          button.type = 'button';
          button.dataset.note = String(note.id);
          if(note.vault){
            button.classList.add('locked');
            button.innerHTML='<span aria-hidden="true">••••••••••<br>•••••••</span><strong>🔒 PIN</strong>';
            item.append(button);return item;
          }
          button.dataset.category = note.category;
          if (note.mode === 'paper' || note.mode === 'beta') {
            const stock = note.mode==='paper'?3:Math.max(0,papers.indexOf(note.paper));
            if (!stockImages.has(stock)) {
              const image = document.createElement('canvas');
              PaperArt.paint(image,stock,true);
              stockImages.set(stock,image);
            }
            const image = stockImages.get(stock);
            const preview = document.createElement('canvas');
            preview.width=image.width;
            preview.height=image.height;
            preview.getContext('2d').drawImage(image,0,0);
            preview.setAttribute('aria-hidden','true');
            button.dataset.stock=String(stock);
            button.style.setProperty('--sheet',PaperArt.bases[stock]);
            button.append(preview);
          }
          button.style.setProperty('--pen',note.ink==='green'?'#134d38':note.ink==='blue'?'#153976':'#392e18');
          if (hands.includes(note.font)) button.style.setProperty('--writing',fonts[note.font]);
          applyCategoryColor(button, note.category);
          const untitled = !note.title && Boolean(note.text);
          button.toggleAttribute('data-untitled', untitled);
          if (!untitled) {
            const title = document.createElement('span');
            title.className = 'np-note-title';
            title.textContent = noteName(note);
            button.append(title);
          }
          if (note.text) {
            const excerpt = document.createElement('span');
            excerpt.className = 'np-note-excerpt';
            excerpt.textContent = note.text;
            button.append(excerpt);
          }
          const meta = document.createElement('span');
          meta.className = 'np-note-meta';
          const category = document.createElement('strong');
          category.textContent = note.category;
          const date = note.updated ? new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'short' }).format(note.updated) : '';
          const suffix = note.reminder ? displayReminder(note.reminder) : date;
          meta.append(category);
          if (suffix) meta.append(` · ${suffix}`);
          button.append(meta);
          item.append(button);
          return item;
        }));
      }

      function selectCategory(category) {
        selectedCategory = category;
        filterGroup.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.category === category)));
        const searchLabel = category === all ? 'Szukaj w notatkach' : `Szukaj w kategorii ${category}`;
        input.setAttribute('aria-label', searchLabel);
        input.placeholder = `${searchLabel}…`;
        renderList();
      }

      function updateReminder(panel, note) {
        const message = panel.querySelector('[data-reminder-status]');
        message.hidden = !note.reminder;
        message.textContent = note.reminder ? `Przypomnienie · ${displayReminder(note.reminder)}` : '';
        panel.querySelector('[data-action="remove-reminder"]').hidden = !note.reminder;
        panel.querySelector('[data-action="reminder-fields"]').textContent = note.reminder ? 'Zmień termin' : 'Wybierz termin';
        refreshSystemStatus();
      }

      function updateFeedback() {
        feedback.hidden = !savedNote;
        if (savedNote) {
          status.textContent = 'Zapisano notatkę';
          updateReminder(feedbackReminder, savedNote);
        }
      }

      function toggleReminderForm(panel, open) {
        const fields = panel.querySelector('form');
        fields.hidden = !open;
        panel.querySelector('[data-action="reminder-fields"]').setAttribute('aria-expanded', String(open));
      }

      function changeReminder(panel, note, stamp) {
        const previous = note.reminder;
        note.reminder = stamp;
        if (!persist()) {
          note.reminder = previous;
          const message = panel.querySelector('[data-reminder-status]');
          message.hidden = false;
          message.textContent = 'Nie udało się zapisać przypomnienia.';
          return;
        }
        toggleReminderForm(panel, false);
        updateReminder(panel, note);
        updateFeedback();
        renderList();
        if (stamp) bridge?.requestNotificationsIfNeeded();
      }

      for (const panel of [feedbackReminder, detailReminder]) {
        const fields = panel.querySelector('form');
        const day = fields.elements.day;
        const hour = fields.elements.hour;
        const clearError = () => hour.setCustomValidity('');
        fields.addEventListener('input', clearError);
        fields.addEventListener('change', clearError);
        fields.addEventListener('submit', event => {
          event.preventDefault();
          const note = panel === detailReminder ? activeNote : savedNote;
          const stamp = `${day.value}T${hour.value}`;
          if (stamp <= localNow()) {
            hour.setCustomValidity('Wybierz przyszły termin.');
            hour.reportValidity();
            return;
          }
          changeReminder(panel, note, stamp);
          panel.querySelector('[data-action="reminder-fields"]').focus();
        });
      }

      input.addEventListener('input', renderList);
      input.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
          event.preventDefault();
          setSearchOpen(false, true);
        }
      });
      quoteToggle.addEventListener('change', () => {
        const previous = showQuote;
        showQuote = quoteToggle.checked;
        if (!persist()) showQuote = previous;
        refreshQuote();
      });
      filterGroup.addEventListener('click', event => {
        const button = event.target.closest('.np-chip');
        if (button) selectCategory(button.dataset.category);
      });
      palettePicker.addEventListener('change', () => {
        theme=Number(palettePicker.value);paintTheme();
        persist();
      });
      categoryForm.addEventListener('submit', event => {
        event.preventDefault();
        const name = categoryForm.elements.categoryName.value.trim();
        const color = categoryForm.elements.categoryColor.value;
        if (!name || [all, uncategorized, ...categories.map(category => category.name)].some(label => normalize(label) === normalize(name))) {
          categoryError.textContent = 'Wpisz nową, niepowtarzającą się nazwę.';
          return;
        }
        categories.push({ name, color });
        if (!persist()) {
          categories.pop();
          categoryError.textContent = 'Nie udało się zapisać kategorii.';
          return;
        }
        refreshCategories();
        refreshSettings();
        categoryForm.reset();
        categoryError.textContent = `Dodano kategorię „${name}”.`;
      });
      document.addEventListener('selectionchange', () => {
        const selection = document.getSelection();
        if (selection.rangeCount && body.contains(selection.anchorNode) && body.contains(selection.focusNode)) {
          editorSelection = selection.getRangeAt(0).cloneRange();
        }
      });
      function queueDraftSave() {
        if(touring)return;
        if(privateEdit){privateEdit.update();return}
        clearTimeout(draftTimer);
        draftTimer = setTimeout(captureDraft, 180);
      }
      form.addEventListener('input', queueDraftSave);
      body.addEventListener('input', () => { editorStatus.textContent = ''; });
      body.addEventListener('paste', event => {
        event.preventDefault();
        document.execCommand('insertText', false, event.clipboardData?.getData('text/plain') ?? '');
      });
      body.addEventListener('drop', event => { event.preventDefault(); });
      form.addEventListener('change', event => {
        if(event.target===mode) {
          if(mode.value) {
            if(!hands.includes(form.elements.font.value)) form.elements.font.value='Caveat';
            if(parseInt(form.elements.size.value)<22) form.elements.size.value='26 px';
            if(!paper) paper=papers[3];
          }
          updatePage();
        }
        if(event.target===ink) updatePage();
        applyTypography(body, form.elements.font.value, form.elements.size.value);
        queueDraftSave();
      });
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') captureDraft();
      });
      linkInput.addEventListener('keydown', event => {
        if (event.key === 'Enter') {
          event.preventDefault();
          form.querySelector('[data-command="insertLink"]').click();
        }
      });
      form.addEventListener('pointerdown', event => {
        if (event.target.closest('button[data-command]')) event.preventDefault();
      });
      form.addEventListener('click', async event => {
        const command = event.target.closest('[data-command]')?.dataset.command;
        if (!command) return;
        if (command === 'link') {
          linkFields.hidden = !linkFields.hidden;
          linkToggle.setAttribute('aria-expanded', String(!linkFields.hidden));
          if (!linkFields.hidden) linkInput.focus();
          return;
        }
        if (command === 'paste') {
          try {
            const text = bridge ? bridge.clipboard() : await navigator.clipboard.readText();
            restoreSelection();
            if (text) document.execCommand('insertText', false, text);
            else editorStatus.textContent = 'Schowek nie zawiera tekstu.';
          } catch {
            restoreSelection();
            editorStatus.textContent = 'Wklej skrótem Ctrl+V lub z menu klawiatury.';
          }
          return;
        }
        if (command === 'insertLink') {
          const href = safeUrl(linkInput.value);
          if (!href) { editorStatus.textContent = 'Podaj poprawny adres strony.'; linkInput.focus(); return; }
          const selection = restoreSelection();
          const link = document.createElement('a');
          link.href = href;
          link.textContent = selection.toString() || href;
          document.execCommand('insertHTML', false, link.outerHTML);
          linkFields.hidden = true;
          linkToggle.setAttribute('aria-expanded', 'false');
          linkInput.value = '';
          return;
        }
        restoreSelection();
        if (command === 'table') {
          document.execCommand('insertHTML', false, '<table><tbody><tr><td><br></td><td><br></td></tr><tr><td><br></td><td><br></td></tr></tbody></table><div><br></div>');
        } else {
          document.execCommand(command, false);
        }
      });
      form.addEventListener('submit', event => {
        event.preventDefault();
        if(touring)return;
        if(privateEdit){privateEdit.save();return}
        const text = body.innerText.trim();
        const title = titleInput.value.trim();
        if (!text && !title && !body.querySelector('table')) {
          editorStatus.textContent = 'Wpisz tytuł lub treść notatki.';
          body.focus();
          return;
        }
        const existing = notes.find(note => note.id === editingId);
        const note = existing || { id: nextId++, reminder: '' };
        const before = { ...note };
        const key = editingId ?? 'new';
        const savedDraft = drafts[key];
        Object.assign(note, { ...appearance(), title, text, html: serializedBody(), font: form.elements.font.value, size: form.elements.size.value, category: noteCategory.value, updated: Date.now() });
        if (!existing) notes.unshift(note);
        delete drafts[key];
        if (!persist()) {
          if (!existing) notes.shift();
          else Object.assign(note, before);
          if (savedDraft) drafts[key] = savedDraft;
          return;
        }
        savedNote = note;
        clearTimeout(draftTimer);
        draftTimer=null;
        editingId = null;
        form.reset();
        body.replaceChildren();
        editorSelection = null;
        linkFields.hidden = true;
        linkToggle.setAttribute('aria-expanded', 'false');
        applyTypography(body, 'Bezszeryfowa', '16 px');
        setSearchOpen(false);
        const nextCategory = selectedCategory === savedNote.category ? selectedCategory : all;
        selectCategory(nextCategory);
        toggleReminderForm(feedbackReminder, false);
        updateFeedback();
        refreshPersonal();
        loadEditor(null);
        show('home');
        body.blur();
        switchTab('saved');feedback.scrollIntoView({block:'nearest'});
        feedbackReminder.querySelector('button').focus({ preventScroll: true });
      });

      function goHome() {
        refreshPersonal();
        show('home');
      }

      function goBack() {
        if(tour.open){endTour();return true}
        if(dialog.open){if(privateEdit?.book)privateEdit.save();else dialog.close();return true}
        if(currentView==='home'&&tab==='tasks'&&section.querySelector('.bookshelf')){allLists();return true}
        if(currentView==='sequence'){goHome();listView();window.scrollTo(0,0);return true}
        if(currentView==='home'&&tab!=='write'&&menu.hidden&&searchPanel.hidden){switchTab('write');return true}
        if (currentView==='home' && form.querySelector('.np-panels [aria-expanded=true]') && menu.hidden && searchPanel.hidden) {
          panel('');return true;
        }
        if (currentView === 'home') {
          if (!menu.hidden) {
            setNotesMenu(false, true);
            return true;
          }
          if (searchPanel.hidden) { if(draftTimer)captureDraft();return false; }
          setSearchOpen(false, true);
          return true;
        }
        const wasWriting = currentView === 'write';
        if (wasWriting) {
          captureDraft();
          const note = notes.find(item => item.id === editingId);
          if (note) {
            show('home');
            openDetail(note);
            return true;
          }
        }
        const id = currentView === 'detail' ? activeNoteId : null;
        goHome();
        const fallback = writeButton.disabled ? menuButton : writeButton;
        const returnButton = wasWriting && !draftButton.hidden ? draftButton : fallback;
        const opener = id ? list.querySelector(`[data-note="${id}"]`) : returnButton;
        opener?.focus({ preventScroll: true });
        if (id) opener?.scrollIntoView({block:'nearest'});
        return true;
      }

      function deleteNote(note) {
        if (!window.confirm(`Usunąć notatkę „${noteName(note)}”?`)) return;
        const oldNotes = notes;
        
        const oldPinned = pinned;
        const oldDraft = drafts[note.id];
        notes = notes.filter(item => item.id !== note.id);
        if (pinned === note.id) pinned = 0;
        
        delete drafts[note.id];
        if (!persist()) {
          notes = oldNotes;
          
          pinned = oldPinned;
          if (oldDraft) drafts[note.id] = oldDraft;
          return;
        }
        
        if (savedNote === note) savedNote = null;
        previousSequence = null;
        updateFeedback();
        renderList();
        goHome();
        showStatus('Usunięto notatkę.');
      }

      phone.addEventListener('keydown', event => {
        if (!menu.hidden && event.key === 'Escape') {
          event.preventDefault();
          setNotesMenu(false, true);
        }
      });

      phone.addEventListener('click', event => {
        if (!menu.hidden && !event.target.closest('.np-note-options')) setNotesMenu(false);
        const link = event.target.closest('.np-detail-text a');
        if (link && bridge) {
          event.preventDefault();
          bridge.openLink(link.href);
          return;
        }
        const button = event.target.closest('button');
        if (!button) return;
        if (button.dataset.note) {
          const note = notes.find(item => item.id === Number(button.dataset.note));
          if (note) openDetail(note);
        } else if (button.dataset.action === 'write') {
          openEditor();
        } else if (button.dataset.action === 'back') {
          goBack();
        } else if (button.dataset.action === 'quote') {
          shuffleQuote();
        } else if (button === menuButton) {
          setNotesMenu(menu.hidden);
        } else if (button === searchButton) {
          setNotesMenu(false);
          setSearchOpen(true);
        } else if (button.dataset.action === 'search-close') {
          setSearchOpen(false, true);
        } else if (button.dataset.action === 'settings') {
          refreshSettings();
          refreshSystemStatus();
          show('settings');
        } else if (button.dataset.action === 'resume-draft') {
          const newest = newestDraft();
          openEditor(notes.find(item => item.id === Number(newest)));
        } else if (button.dataset.action === 'pinned') {
          const note = notes.find(item => item.id === pinned);
          if (note) openDetail(note);
        } else if (button.dataset.action === 'edit' && activeNote) {
          openEditor(activeNote);
        } else if (button.dataset.action === 'pin' && activeNote) {
          const previous = pinned;
          pinned = pinned === activeNote.id ? 0 : activeNote.id;
          if (!persist()) pinned = previous;
          button.textContent = pinned === activeNote.id ? 'Odepnij' : 'Przypnij';
          refreshPersonal();
        } else if (button.dataset.action === 'delete' && activeNote) {
          deleteNote(activeNote);
        } else if (button.dataset.action === 'widget') {
          bridge?.addWidget();
        } else if (button.dataset.action === 'notify-settings') {
          bridge?.requestNotifications();
        } else if (button.dataset.action === 'exact-settings') {
          bridge?.requestExact();
        } else if(button===sequenceOpen) switchTab('tasks');
        else if(button===savedTab) {switchTab('saved');
        } else if (button === sequenceReveal) {
          showWaiting = !showWaiting;
          renderSequence();
          persist();
        } else if (button === sequenceSkip && sequence.pending.length > 1) {
          advanceSequence(true);
        } else if (button === sequenceUndo && previousSequence) {
          sequence = previousSequence;todo=sequence.pending;done=sequence.completed;started=true;
          previousSequence = null;
          renderSequence();
          persist();
          complete.focus({ preventScroll: true });
        } else if (button === sequenceNew) {
          goHome();switchTab('tasks');

        } else if (button.dataset.action === 'sequence-pause') {
          goHome();listView();window.scrollTo(0,0);
        } else if (button.closest('.np-reminder')) {
          const panel = button.closest('.np-reminder');
          const note = panel === detailReminder ? activeNote : savedNote;
          if (!note) return;
          if (button.dataset.action === 'tomorrow') {
            changeReminder(panel, note, tomorrow());
          } else if (button.dataset.action === 'remove-reminder') {
            changeReminder(panel, note, '');
            panel.querySelector('[data-action="reminder-fields"]').focus();
          } else if (button.dataset.action === 'reminder-fields') {
            const fields = panel.querySelector('form');
            if (fields.hidden) {
              const [date, time] = (note.reminder || tomorrow()).split('T');
              fields.elements.day.min = localNow().slice(0, 10);
              fields.elements.day.value = date;
              fields.elements.hour.value = time;
              fields.elements.hour.setCustomValidity('');
              toggleReminderForm(panel, true);
              fields.elements.day.focus();
            } else {
              toggleReminderForm(panel, false);
            }
          }
        }
      });

      window.notebookIntent = (action, value) => {
        if(tour.open)endTour(false);
        window.closePrivateNote();
        setNotesMenu(false);
        if (action === 'write' || action === 'share') {
          openEditor(null, action === 'share' ? value : '');
        } else if (action === 'search') {
          if (currentView === 'write') captureDraft();
          if (selectedCategory !== all) selectCategory(all);
          goHome();
          setSearchOpen(true);
        } else if (action === 'note') {
          const note = notes.find(item => item.id === Number(value));
          if (note) openDetail(note);
          else goHome();
        }
      };
      window.closePrivateNote=()=>{if(dialog.open){dialog.close();clearPrivate()}};
      window.notebookBack = goBack;
      window.notebookSystemChanged = dark => {
        document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
        refreshSystemStatus();
      };
      const tour=el('dialog','','np-tour');
      tour.setAttribute('aria-label','Pierwsze kroki w Notatniku');
      phone.append(tour);
      function endTour(mark=true){
        if(!touring)return;
        tour.close();
        loadEditor(null);
        tour.replaceChildren();
        touring=false;
        if(mark&&!tourSeen){tourSeen=true;if(!persist())tourSeen=false}
      }
      tour.oncancel=e=>{e.preventDefault();endTour()};
      function startTour(){
        if(draftTimer)captureDraft();
        touring=true;
        const top=el('header',''),counter=el('small',''),skip=button('Pomiń',()=>endTour());
        top.append(el('b','Notatnik'),counter,skip);
        const title=el('h2',''),hint=el('p',''),area=el('div','','demo-area'),actions=el('div','','demo-actions');
        hint.setAttribute('aria-live','polite');
        tour.replaceChildren(top,title,hint,area,actions);
        const main=(text,fn)=>{const b=button(text,fn);b.className='demo-main';return b};
        function step(i,t,h){
          tour.dataset.stepIndex=i;
          counter.textContent=i?i+' / 4':'';
          skip.textContent=i?'Pomiń':'Zamknij';
          title.textContent=t;hint.textContent=h;
          area.replaceChildren();actions.replaceChildren();tour.scrollTop=0;
        }
        let name='',rows=[];
        const task=text=>({text,done:false});
        const items=()=>rows.filter(r=>r.text.trim());
        function reset(){
          loadEditor({id:null,title:'',text:'',font:'Atrament Beta',size:'25 px',category:uncategorized},'',true);
          editorHeading.textContent='Nowa notatka';
          form.querySelector('.np-prompt').textContent='Co chodzi Ci po głowie?';
          name='';rows=[task('Kupić mleko')];first();
        }
        function first(){
          step(1,'Co chodzi Ci po głowie?','Zacznij od jednego zdania. Kategorię możesz wybrać później.');
          area.append(form);panel('');
          function next(){
            if(!body.textContent.trim()&&!body.querySelector('table'))body.textContent='W sobotę spacer nad morzem i kawa z widokiem.';
            styleStep();
          }
          actions.append(el('small','To ćwiczenie. Na końcu możesz zapisać notatkę.'),
            main('Wypróbuj przybornik →',next),button('Użyj przykładu',()=>{body.replaceChildren();next()}));
        }
        function styleStep(){
          step(2,'Nadaj myśli swój styl','Zmień papier i pismo w „Wyglądzie”. W „Formatowaniu” wypróbuj pogrubienie, tabelę lub listę.');
          area.append(form);panel('');
          actions.append(el('small','W „Zapisane” przytrzymaj notatkę, żeby ukryć ją za PIN-em.'),
            main('Wypróbuj listę zadań →',list),button('← Wróć do pisania',first));
        }
        function list(){
          step(3,'Każdy wiersz to zadanie','Dotknij pustego wiersza lub naciśnij Enter po zadaniu.');
          const sheet=el('div','','demo-sheet'),group=el('div','','demo-rows'),label=el('label','','demo-name');
          const input=el('input','');input.value=name;input.maxLength=80;input.placeholder='Np. Zakupy na weekend';
          input.oninput=()=>name=input.value;
          input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();group.querySelector('.task-text').focus()}};
          label.append(el('b','Nazwa Twojej listy'),input,el('small','Wpisz własną nazwę. Zadania dodaj poniżej.'));
          sheet.append(label,group);area.append(sheet);
          const go=main('▷  Wypróbuj „Po kolei”',focus);
          const tip=el('small',''),ops=el('div','','rowops');
          const sample=button('Użyj przykładowej listy',()=>{rows=['Posprzątać mieszkanie','Kupić mleko','Odebrać paczkę'].map(task);list()});
          actions.append(ops,tip,go,sample,button('← Notatka',styleStep));
          function update(){
            const all=items(),ready=all.length>=2;
            go.hidden=!ready||all.every(r=>r.done);ops.hidden=true;
            tip.textContent=ready?'Przytrzymaj ⋯ i przeciągnij zadanie w górę lub w dół.':'↵ Enter lub dotknięcie pustej linii';
            const first=rows.findIndex(r=>!r.text.trim());
            [...group.children].forEach((line,i)=>{
              const empty=!rows[i].text.trim();
              const check=line.querySelector('input'),grip=line.querySelector('button');
              check.hidden=grip.hidden=empty;
              check.checked=rows[i].done;
              check.setAttribute('aria-label','Zrobione — '+rows[i].text);
              grip.setAttribute('aria-label','Opcje zadania '+rows[i].text);
              line.querySelector('.plus').textContent=empty&&i===first?'＋':'';
              line.querySelector('.task-text').placeholder=i===first?'Dotknij i dopisz…':'';
              line.classList.toggle('point',!ready&&i===first);
            });
          }
          function move(a,b){rows.splice(b,0,rows.splice(a,1)[0]);list()}
          function add(r,i){
            const line=el('div','','tour-line'),check=el('input',''),f=el('input','','task-text');
            const left=el('div','','tour-check'),plus=el('span','','plus');
            check.type='checkbox';check.onchange=()=>{r.done=check.checked;update()};
            left.append(check,plus);left.onclick=e=>{if(e.target!==check)check.hidden?f.focus():check.click()};
            f.value=r.text;f.enterKeyHint='next';f.autocomplete='off';f.setAttribute('aria-label','Zadanie '+(i+1));
            const hand=el('span','☝','demo-hand');hand.setAttribute('aria-hidden','true');
            const grip=button('⋯',()=>{
              if(!ops.hidden&&ops.index===i){ops.hidden=true;return}
              ops.replaceChildren();ops.index=i;ops.hidden=false;
              const ids=rows.map((x,j)=>x.text.trim()?j:-1).filter(j=>j>=0);
              for(const d of [-1,1]){
                const dest=ids[ids.indexOf(i)+d];
                if(dest!==undefined)ops.append(button(d<0?'↑ Wyżej':'↓ Niżej',()=>move(i,dest)));
              }
              ops.append(button('Usuń',()=>{rows.splice(i,1);list()}));
              ops.scrollIntoView({block:'nearest'});
            });
            dragTask(grip,line,group,move);
            line.append(left,f,hand,grip);group.append(line);
            function extra(){const row=task('');rows.push(row);add(row,rows.length-1)}
            f.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){
              e.preventDefault();if(!line.nextElementSibling)extra();update();line.nextElementSibling.querySelector('.task-text').focus();
            }};
            f.oninput=()=>{r.text=f.value;if(!r.text.trim())r.done=false;
              if(i===rows.length-1&&r.text.trim())extra();update()};
            f.onpaste=e=>{
              const parts=e.clipboardData?.getData('text/plain')?.split(String.fromCharCode(10));
              if(parts?.length>1){e.preventDefault();rows.splice(i,1,...parts.map(t=>task(t.trim())));list()}
            };
          }
          while(rows.length<4||rows.at(-1).text.trim())rows.push(task(''));
          rows.forEach(add);update();
        }
        function focus(){
          const [current,...rest]=items().filter(r=>!r.done);
          if(!current){finish();return}
          step(4,'Po kolei','Za dużo rzeczy naraz? Skup się na jednej. Pozostałe zadania są rozmyte. Dotknij „Zrobione”, żeby odsłonić następne.');
          title.append(el('span','ADHD friendly','tour-tag'));
          if(name.trim())area.append(el('b',name,'tour-context'));
          const card=el('div','','demo-focus'),fog=el('div','','demo-blur');
          card.append(el('strong',current.part||current.text));
          if(current.part)card.append(main('✓ Pierwszy krok zrobiony',()=>{delete current.part;focus()}));
          else{
            const mini=button('Za duże? Wybierz pierwszy krok',()=>{
              mini.remove();
              const f=el('input','');f.placeholder='Jaka jest pierwsza czynność?';f.setAttribute('aria-label','Pierwszy krok');
              const accept=()=>{if(f.value.trim()){current.part=f.value.trim();focus()}else f.focus()};
              f.onkeydown=e=>{if(e.key==='Enter')accept()};
              card.append(f,main('Skup się na tym kroku',accept));f.focus();
            });
            card.append(main('✓  Zrobione',()=>{current.done=true;focus()}),mini);
          }
          fog.setAttribute('aria-hidden','true');
          rest.slice(0,3).forEach(t=>fog.append(el('div','☐  '+t.text)));
          area.append(card,fog);
          function endButton(){const b=main('Zakończ samouczek',finish);b.classList.add('tour-finish');return b}
          actions.append(endButton(),button('Zrób przerwę',()=>{
            step(4,'Wracasz do zadania?','„'+(current.part||current.text)+'” czeka na Ciebie.');
            actions.append(main('Kontynuuj skupienie',focus),endButton(),button('Pokaż listę',list));
          }),button('Pokaż całą listę',list));
        }
        function finish(){
          step(0,'Gotowe!','Możesz zachować notatkę. Zadania z pokazu nie zostaną zapisane.');
          area.append(form);panel('');
          actions.append(main('Zapisz notatkę',()=>{
            const text=body.innerText.trim(),title=titleInput.value.trim();
            if(!text&&!title&&!body.querySelector('table')){body.focus();return}
            notes.unshift({...appearance(),id:nextId++,title,text,html:serializedBody(),category:noteCategory.value,
              font:form.elements.font.value,size:form.elements.size.value,updated:Date.now(),reminder:''});
            const seen=tourSeen;tourSeen=true;
            if(!persist()){notes.shift();nextId--;tourSeen=seen;hint.textContent='Nie udało się zapisać. Spróbuj ponownie.';return}
            endTour();goHome();setSearchOpen(false);selectCategory(all);switchTab('saved');renderList();
          }),button('Zakończ bez zapisu',()=>endTour()),button('Powtórz pokaz',reset));
        }
        reset();tour.showModal();
      }
      phone.querySelector('[data-tour]').onclick=startTour;
      refreshCategories();paintTheme();switchTab('write');
      loadEditor(null);
      refreshPersonal();
      refreshQuote();
      renderList();
      refreshSystemStatus();
      if(!tourSeen)startTour();
    });
  })();
