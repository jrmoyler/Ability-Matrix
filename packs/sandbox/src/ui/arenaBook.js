import { labDock } from './labDock.js';
import './arenaBook.css';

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
  // Saved creations change while the arena runs; read them on every render.
  const all = () => [...fixed, ...creationEntries().filter(e => e.creation !== 'spell' || app.openFoundry)]
    .sort((a, b) => a.label.localeCompare(b.label, 'en'));
  let entries = all();
  const book = document.createElement('dialog');
  book.className = 'arena-book';
  book.setAttribute('aria-label', 'Spellbook');
  book.innerHTML = `
    <header><strong>Spellbook</strong><output></output><button type="button">Close</button></header>
    <section>
      <input type="search" aria-label="Search spellbook" placeholder="Name, element or ID">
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
    <ul></ul>`;
  document.body.append(book);
  book.onkeydown = event => event.stopPropagation();
  book.querySelector('button').onclick = () => book.close();
  const search = book.querySelector('input');
  const collection = book.querySelector('select');
  const list = book.querySelector('ul');
  const render = () => {
    entries = all();
    const results = findEntries(search.value, collection.value, entries);
    book.querySelector('output').textContent = results.length + ' shown';
    list.replaceChildren();
    list.scrollTop = 0;
    if (!results.length) list.textContent = 'No matches. Try another name or collection.';
    for (const entry of results) {
      const row = document.createElement('li');
      row.dataset.uid = entry.uid;
      row.style.setProperty('--tone', entry.accent);
      const name = document.createElement('div');
      name.textContent = entry.label;
      name.title = entry.hint || entry.uid;
      const meta = document.createElement('small');
      meta.textContent = [entry.element, entry.family || entry.kind, entry.pack].filter(Boolean).join(' · ');
      name.append(meta);
      row.append(name);
      const add = (label, aim, study = false) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.setAttribute('aria-label', label + ' ' + entry.label);
        button.onclick = async () => {
          book.close();
          try {
            if (!arenaEntries.includes(entry)) {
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
      const lab = !arenaEntries.includes(entry);
      add(lab ? (entryKind(entry) === 'domain' ? 'Deploy' : 'Cast') : ({ move: 'Play', summon: 'Toggle', buff: 'Toggle' })[entry.kind] || 'Cast', false);
      if (lab) add('Open', false, true);
      list.append(row);
    }
  };
  search.oninput = collection.onchange = render;
  book.refresh = render;
  render();
  return book;
}
