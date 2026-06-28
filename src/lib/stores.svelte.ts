import type { SavedLoop, PopupToContent, ContentToPopup } from './types';

export function createLoopStore() {
  let currentTime = $state(0);
  let duration = $state(0);
  let paused = $state(true);
  let markerA = $state<number | null>(null);
  let markerB = $state<number | null>(null);
  let loopEnabled = $state(false);
  let speed = $state(1.0);
  let savedLoops = $state<SavedLoop[]>([]);
  let _connected = $state(false);
  let _libraryOpen = $state(false);
  let _showSaveDialog = $state(false);
  let _log = $state('');

  const _pct = $derived(duration > 0 ? (currentTime / duration) * 100 : 0);
  const _pctA = $derived(markerA !== null && duration > 0 ? (markerA / duration) * 100 : 0);
  const _pctB = $derived(markerB !== null && duration > 0 ? (markerB / duration) * 100 : 0);
  const _canLoop = $derived(markerA !== null && markerB !== null);

  let port: browser.runtime.Port | null = null;
  let _disconnected = false;

  function send(msg: PopupToContent) {
    port?.postMessage(msg);
  }

  function onPortMessage(raw: unknown) {
    const msg = raw as ContentToPopup;
    if (msg.type === 'STATE_UPDATE') {
      currentTime = msg.currentTime;
      duration = msg.duration;
      paused = msg.paused;
      markerA = msg.markerA;
      markerB = msg.markerB;
      loopEnabled = msg.loopEnabled;
      _connected = true;
    } else if (msg.type === 'SAVED_LOOPS') {
      savedLoops = msg.loops;
    }
  }

  function onPortDisconnect() {
    if (!_disconnected) {
      _connected = false;
      port = null;
    }
  }

  async function connect() {
    const tabs = await browser.tabs.query({ active: true, currentWindow: true });
    const tab = tabs[0];
    if (!tab?.id) { _connected = false; return; }
    try {
      _disconnected = false;
      port = browser.tabs.connect(tab.id, { name: 'loop-controller' });
      port.onMessage.addListener(onPortMessage);
      port.onDisconnect.addListener(onPortDisconnect);
    } catch { _connected = false; }
  }

  function disconnect() {
    _disconnected = true;
    port?.disconnect();
    port = null;
    _connected = false;
  }

  return {
    get currentTime() { return currentTime; },
    get duration() { return duration; },
    get paused() { return paused; },
    get markerA() { return markerA; },
    get markerB() { return markerB; },
    get loopEnabled() { return loopEnabled; },
    get speed() { return speed; },
    get savedLoops() { return savedLoops; },
    get connected() { return _connected; },
    get libraryOpen() { return _libraryOpen; },
    get showSaveDialog() { return _showSaveDialog; },
    get log() { return _log; },
    get pct() { return _pct; },
    get pctA() { return _pctA; },
    get pctB() { return _pctB; },
    get canLoop() { return _canLoop; },

    set libraryOpen(v: boolean) { _libraryOpen = v; },
    set showSaveDialog(v: boolean) { _showSaveDialog = v; },
    set log(v: string) { _log = v; },

    connect,
    disconnect,
    setMarker(m: 'A' | 'B') { send({ type: 'SET_MARKER', marker: m }); },
    clearMarker(m: 'A' | 'B') { send({ type: 'CLEAR_MARKER', marker: m }); },
    toggleLoop() { send({ type: 'TOGGLE_LOOP' }); },
    seek(t: number) { send({ type: 'SEEK', time: t }); },
    loadLoop(loop: SavedLoop) { send({ type: 'SET_MARKERS', markerA: loop.valA, markerB: loop.valB }); },
    saveCurrentLoop() { _showSaveDialog = true; },
    saveLoop(name: string) { send({ type: 'SAVE_LOOP', name }); },
    setSpeed(n: number) { speed = n; send({ type: 'SET_SPEED', speed: n }); },
    deleteLoop(id: number) { send({ type: 'DELETE_LOOP', id }); },
    toggleLibrary() { _libraryOpen = !_libraryOpen; if (_libraryOpen) send({ type: 'GET_SAVED_LOOPS' }); },
    seekByClick(e: MouseEvent) {
      const el = e.currentTarget as HTMLElement;
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const t = (x / rect.width) * (duration || 1);
      this.seek(t);
    },
    seekByKeyboard(dir: number) {
      const t = Math.max(0, Math.min(duration || 0, currentTime + dir * 2));
      this.seek(t);
    },
    showLog(msg: string) {
      _log = msg;
      setTimeout(() => { if (_log === msg) _log = ''; }, 4000);
    },
    fmt(s: number): string {
      if (!s && s !== 0) return '--:--.--';
      const m = Math.floor(s / 60);
      const sec = Math.floor(s % 60);
      const ms = Math.floor((s % 1) * 100);
      return `${m}:${String(sec).padStart(2, '0')}.${String(ms).padStart(2, '0')}`;
    },
    fmtShort(s: number): string {
      const m = Math.floor(s / 60);
      const sec = Math.floor(s % 60);
      return `${m}:${String(sec).padStart(2, '0')}`;
    },
  };
}

export const store = createLoopStore();
