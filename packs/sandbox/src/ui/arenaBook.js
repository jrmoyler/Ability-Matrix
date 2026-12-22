import { labDock } from './labDock.js';
import './arenaBook.css';
import { ELEMENT_GROUPS } from '../config/elements.js';
import { addEteruFilters, describeEteru } from '../../../../presets/eteru/spellbook.js';

export function installArenaBook(app, api) {
  const launcher = document.createElement('button');
  launcher.className = 'catalyst-launch';
  launcher.type = 'button';
  launcher.textContent = 'Spellbook';
  launcher.setAttribute('aria-haspopup', 'dialog');
  labDock().prepend(launcher);
  let book;
  launcher.onclick = async () => {
    launcher.disabled = true;
    try {
      if (!book) {
        const [catalog, practice] = await Promise.all([import('./arenaCatalog.js'), import('./practiceCatalog.js')]);
        book = createBook({ ...catalog, ...practice }, app, api);
      }
      book.refresh();
      book.showModal();
      book.querySelector('input').focus();
    } catch (error) {
      app.hud.showToast(error.message);
    } finally {
      launcher.disabled = false;
    }
  };
}

function createBook({ arenaEntries, findEntries, playEntry, practiceEntries, creationEntries, selectPractice, castPractice, entryKind }, app, api) {
  const fixed = [...arenaEntries, ...practiceEntries.filter(e => e.kind !== 'foundry' || app.openFoundry)];
  const live = new Set(arenaEntries);
  let entries, results;
  const book = document.createElement('dialog');
  book.className = 'arena-book';
  book.setAttribute('aria-label', 'Spellbook');
  book.innerHTML = `
    <header><strong>Spellbook</strong><output></output><button type="button">Close</button></header>
    <section>
      <input type="search" aria-label="Search spellbook" placeholder="Name, element or #ID">
      <select aria-label="Collection">
        <option value="">All playable</option><option value="ability">Abilities</option>
        <option value="summon">Summons</option><option value="buff">Buffs</option>
        <option value="move">Moves</option><option value="mechanic">Mechanics</option>
        ${app.openFoundry ? '<option value="foundry">Foundry</option>' : ''}
        <option value="creation">My creations</option>
        <option value="reaction">Reactions</option><option value="mutation">Mutations</option><option value="domain">Domains</option>
        <optgroup label="Mechanic family">
          <option value="weave">Weaves</option><option value="stance">Stances</option>
          <option value="counter">Counters</option><option value="worldshape">Worldshaping</option>
          <option value="convergence">Convergence</option>
        </optgroup>
      </select>
    </section>
    <section>
      <select aria-label="Element"><option value="">All elements</option></select>
      <select aria-label="Result range"></select>
    </section>
    <ul></ul>`;
  document.body.append(book);
  book.onkeydown = event => event.stopPropagation();
  book.querySelector('button').onclick = () => book.close();
  const search = book.querySelector('input');
  const [collection, element, page] = book.querySelectorAll('select');
  addEteruFilters(collection, arenaEntries);
  for (const group of ELEMENT_GROUPS) element.append(new Option(group.label, group.id));
  const list = book.querySelector('ul');
  const pageSize = 72;
  const render = () => {
    results = findEntries(search.value, collection.value, entries, element.value);
    book.querySelector('output').textContent = results.length + ' found';
    page.replaceChildren();
    page.hidden = results.length <= pageSize;
    for (let i = 0; i < results.length; i += pageSize) {
      page.append(new Option(`${i + 1}–${Math.min(i + pageSize, results.length)} of ${results.length}`, i));
    }
    showPage();
  };
  const showPage = () => {
    const start = Number(page.value);
    list.replaceChildren();
    list.scrollTop = 0;
    if (!results.length) list.textContent = 'No matches. Try another name or collection.';
    for (const entry of results.slice(start, start + pageSize)) {
      const row = document.createElement('li');
      row.dataset.uid = entry.uid;
      row.style.setProperty('--tone', entry.accent);
      const name = document.createElement('div');
      name.textContent = entry.label;
      name.title = entry.hint || entry.uid;
      const meta = document.createElement('small');
      meta.textContent = entry.pack === 'eteru'
        ? [entry.element, entry.ultimate ? 'Ultimate' : entry.role, entry.cast, 'Eteru #' + entry.id].join(' · ')
        : [entry.element, entry.family || entry.kind, entry.pack].filter(Boolean).join(' · ');
      name.append(meta);
      if (entry.pack === 'eteru') {
        const effect = document.createElement('small');
        effect.textContent = describeEteru(entry) + ' · ' + entry.cooldown + ' s cooldown';
        name.append(effect);
      }
      row.append(name);
      const add = (label, aim, study = false) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.setAttribute('aria-label', label + ' ' + entry.label);
        button.onclick = async () => {
          book.close();
          try {
            if (!live.has(entry)) {
              api.stopAuto();
              if (study) return void await selectPractice(app, entry);
              const result = await castPractice(app, entry);
              app.hud.showToast(result.ok ? (label === 'Deploy' ? 'Deployed · ' : 'Cast · ') + entry.label : result.reason || 'Unable to cast ' + entry.label);
              return;
            }
            const result = await playEntry(api, entry, aim);
            if (result === false || result?.ok === false) app.hud.showToast(result?.reason || 'Unable to cast ' + entry.label);
          } catch (error) {
            app.hud.showToast(error.message);
          }
        };
        row.append(button);
      };
      if (entry.kind === 'ability' || entry.kind === 'mechanic') add('Arm', true);
      const lab = !live.has(entry);
      add(lab ? (entryKind(entry) === 'domain' ? 'Deploy' : 'Cast') : ({ move: 'Play', summon: 'Toggle', buff: 'Toggle' })[entry.kind] || 'Cast', false);
      if (lab) add('Open', false, true);
      list.append(row);
    }
  };
  search.oninput = collection.onchange = element.onchange = render;
  page.onchange = showPage;
  // Saved creations change between visits. Avoid sorting thousands of rows
  // and reading local storage on every search keystroke.
  book.refresh = () => {
    entries = [...fixed, ...creationEntries().filter(e => e.creation !== 'spell' || app.openFoundry)]
      .sort((a, b) => a.label.localeCompare(b.label, 'en'));
    render();
  };
  return book;
}
