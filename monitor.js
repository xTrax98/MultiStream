const wall = document.querySelector('#wall');
const form = document.querySelector('#channel-form');
const input = document.querySelector('#channel');
const template = document.querySelector('#panel');
const channels = new Map();
const minimumPlayerWidth = 400;
const gap = 16;

function updateLayout() {
  const count = channels.size;
  document.querySelector('#empty').hidden = count !== 0;
  document.querySelector('#count').textContent = count + (count === 1 ? ' canal' : ' canales');
  if (!count) return;
  const capacity = Math.max(1, Math.floor((wall.clientWidth + gap) / (minimumPlayerWidth + gap)));
  const columns = Math.min(capacity, Math.ceil(Math.sqrt(count)));
  wall.style.setProperty('--panel-width', 'calc((100% - ' + (columns - 1) * gap + 'px) / ' + columns + ')');
}

function channelFromText(text) {
  const match = text.trim().match(/^(?:(?:https?:\/\/)?(?:(?:www|m)\.)?twitch\.tv\/)?([a-z0-9_]{1,25})\/?(?:[?#]\S*)?$/i);
  return match ? match[1].toLowerCase() : null;
}

function createPlayer(channel) {
  const url = new URL('https://player.twitch.tv');
  url.searchParams.set('channel', channel);
  url.searchParams.set('parent', window.location.hostname);
  for (const origin of new Set(Array.from(window.location.ancestorOrigins || []))) {
    if (!origin.startsWith('https://')) continue;
    const host = new URL(origin).hostname;
    if (!url.searchParams.getAll('parent').includes(host)) url.searchParams.append('parent', host);
  }
  url.searchParams.set('autoplay', 'false');
  const player = document.createElement('iframe');
  player.title = 'Directo de ' + channel;
  player.allow = 'autoplay; fullscreen; picture-in-picture';
  player.allowFullscreen = true;
  player.src = url.href;
  return player;
}

function addChannel(channel) {
  const panel = template.content.firstElementChild.cloneNode(true);
  panel.querySelector('h3').textContent = channel;
  panel.querySelector('a').href = 'https://www.twitch.tv/' + channel;
  const remove = panel.querySelector('.remove');
  remove.setAttribute('aria-label', 'Quitar ' + channel);
  remove.addEventListener('click', () => {
    panel.remove();
    channels.delete(channel);
    input.setCustomValidity('');
    updateLayout();
    input.focus();
  });
  const container = panel.querySelector('.player');
  if (location.hostname) {
    container.append(createPlayer(channel));
  } else {
    const hint = document.createElement('p');
    hint.textContent = 'Para reproducir el canal aquí, abre la web desde GitHub Pages o localhost.';
    container.append(hint);
  }
  channels.set(channel, panel);
  wall.append(panel);
  updateLayout();
}

input.addEventListener('input', () => input.setCustomValidity(''));
form.addEventListener('submit', event => {
  event.preventDefault();
  const channel = channelFromText(input.value);
  if (!channel || channels.has(channel)) {
    input.setCustomValidity(channel ? 'Este canal ya está en el monitor.' : 'Introduce el nombre o el enlace de un canal de Twitch.');
    input.reportValidity();
    return;
  }
  addChannel(channel);
  form.reset();
  input.focus();
});
new ResizeObserver(updateLayout).observe(wall);
