const wall = document.querySelector('#wall');
const form = document.querySelector('#channel-form');
const input = document.querySelector('#channel');
const template = document.querySelector('#panel');
const channels = new Map();
const minimumPlayerWidth = 400;
const gap = 16;

function updateLayout() {
  const count = wall.childElementCount;
  document.querySelector('#empty').hidden = count !== 0;
  document.querySelector('#count').textContent = count + (count === 1 ? ' panel' : ' paneles');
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

function refreshPlayers(group) {
  const first = group.panels.values().next().value;
  for (const panel of group.panels) {
    const container = panel.querySelector('.player');
    if (group.stream) {
      if (container.querySelector('video')?.srcObject === group.stream) continue;
      const video = document.createElement('video');
      video.autoplay = true;
      video.playsInline = true;
      video.muted = true;
      video.srcObject = group.stream;
      container.replaceChildren(video);
    } else if (panel === first && location.hostname) {
      if (!container.querySelector('iframe')) container.replaceChildren(createPlayer(group.channel));
    } else {
      const hint = document.createElement('p');
      if (navigator.mediaDevices?.getDisplayMedia) {
        hint.textContent = group.message || 'Abre el canal en Twitch y comparte esa pestaña para verlo en todos sus paneles.';
        const share = document.createElement('button');
        share.textContent = group.selecting ? 'Eligiendo pestaña…' : 'Compartir pestaña del canal';
        share.disabled = group.selecting;
        share.addEventListener('click', () => shareChannel(group));
        container.replaceChildren(hint, share);
      } else {
        hint.textContent = 'Para repetir la imagen, abre el monitor en Chrome o Edge de escritorio mediante HTTPS o localhost.';
        container.replaceChildren(hint);
      }
    }
  }
}

async function shareChannel(group) {
  if (group.selecting) return;
  group.selecting = true;
  refreshPlayers(group);
  try {
    const stream = await navigator.mediaDevices.getDisplayMedia({
      video: { displaySurface: 'browser' }, audio: false, selfBrowserSurface: 'exclude'
    });
    if (!group.panels.size) {
      stream.getTracks().forEach(track => track.stop());
      return;
    }
    group.stream = stream;
    group.message = '';
    stream.getVideoTracks()[0].addEventListener('ended', () => {
      group.stream = null;
      group.message = 'La captura ha terminado. Puedes compartir la pestaña de nuevo.';
      refreshPlayers(group);
    }, { once: true });
  } catch {
    group.message = 'No se ha podido compartir la pestaña. Puedes volver a intentarlo.';
  } finally {
    group.selecting = false;
    refreshPlayers(group);
  }
}

function addChannel(channel) {
  const group = channels.get(channel) || { channel, panels: new Set(), stream: null, selecting: false, message: '' };
  channels.set(channel, group);
  const panel = template.content.firstElementChild.cloneNode(true);
  panel.querySelector('h3').textContent = channel;
  panel.querySelector('a').href = 'https://www.twitch.tv/' + channel;
  const remove = panel.querySelector('.remove');
  remove.setAttribute('aria-label', 'Quitar ' + channel);
  remove.addEventListener('click', () => {
    panel.remove();
    group.panels.delete(panel);
    if (group.panels.size) {
      refreshPlayers(group);
    } else {
      group.stream?.getTracks().forEach(track => track.stop());
      channels.delete(channel);
    }
    updateLayout();
    input.focus();
  });
  group.panels.add(panel);
  wall.append(panel);
  refreshPlayers(group);
  updateLayout();
}

input.addEventListener('input', () => input.setCustomValidity(''));
form.addEventListener('submit', event => {
  event.preventDefault();
  const channel = channelFromText(input.value);
  if (!channel) {
    input.setCustomValidity('Introduce el nombre o el enlace de un canal de Twitch.');
    input.reportValidity();
    return;
  }
  addChannel(channel);
  input.focus();
  input.select();
});
new ResizeObserver(updateLayout).observe(wall);
