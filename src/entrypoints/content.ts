import type { SavedLoop, SavedLoopsMap, PopupToContent, ContentToPopup } from '@/lib/types';

export default defineContentScript({
  matches: ['*://youtube.com/watch*', '*://*.youtube.com/watch*'],
  main() {
    let videoId: string | null = null;
    let markerA: number | null = null;
    let markerB: number | null = null;
    let isLoopEnabled = false;
    let playbackSpeed = 1.0;
    let video: HTMLVideoElement | null = null;
    let videoFound = false;
    let ports: browser.runtime.Port[] = [];
    let stateInterval: ReturnType<typeof setInterval> | null = null;

    function getVideoId(): string | null {
      try { return new URL(location.href).searchParams.get('v'); }
      catch { return null; }
    }

    function findVideo(): HTMLVideoElement | null {
      return document.querySelector('video');
    }

    function getState(): ContentToPopup {
      return {
        type: 'STATE_UPDATE',
        currentTime: video?.currentTime ?? 0,
        duration: video?.duration ?? 0,
        paused: video?.paused ?? true,
        markerA,
        markerB,
        loopEnabled: isLoopEnabled,
        speed: playbackSpeed,
        videoId,
      };
    }

    function onTimeUpdate() {
      if (!video || !isLoopEnabled || markerA === null || markerB === null) return;
      if (video.currentTime >= markerB) {
        video.currentTime = markerA;
      }
    }

    function attachVideo(v: HTMLVideoElement) {
      if (video === v && videoFound) return;
      if (video) video.removeEventListener('timeupdate', onTimeUpdate);
      video = v;
      videoFound = true;
      video.playbackRate = playbackSpeed;
      video.addEventListener('timeupdate', onTimeUpdate);
    }

    function retryFindVideo(retries = 15) {
      const el = findVideo();
      if (el) {
        attachVideo(el);
        broadcastState();
        return;
      }
      if (retries > 0) {
        setTimeout(() => retryFindVideo(retries - 1), 500);
      }
    }

    function onNavigate() {
      const newId = getVideoId();
      if (newId === videoId) return;
      videoId = newId;
      markerA = null;
      markerB = null;
      isLoopEnabled = false;
      videoFound = false;
      video?.removeEventListener('timeupdate', onTimeUpdate);
      video = null;
      retryFindVideo();
      broadcastState();
    }

    function broadcastState() {
      if (video) video.playbackRate = playbackSpeed;
      const state = getState();
      for (const port of ports) {
        try { port.postMessage(state); } catch { /* port disconnected */ }
      }
    }

    function broadcastLoops(port: browser.runtime.Port) {
      if (!videoId) { port.postMessage({ type: 'SAVED_LOOPS' as const, loops: [] }); return; }
      browser.storage.local.get('savedLoops').then((data) => {
        const allLoops: SavedLoopsMap = (data.savedLoops as SavedLoopsMap) ?? {};
        const loops = allLoops[videoId] ?? [];
        port.postMessage({ type: 'SAVED_LOOPS', loops });
      });
    }

    async function saveLoop(name: string) {
      if (!videoId || markerA === null || markerB === null) return;
      const data = await browser.storage.local.get('savedLoops');
      const allLoops: SavedLoopsMap = (data.savedLoops as SavedLoopsMap) ?? {};
      if (!allLoops[videoId]) allLoops[videoId] = [];
      allLoops[videoId].push({ id: Date.now(), name, valA: markerA, valB: markerB });
      await browser.storage.local.set({ savedLoops: allLoops });
    }

    async function deleteLoop(id: number) {
      if (!videoId) return;
      const data = await browser.storage.local.get('savedLoops');
      const allLoops: SavedLoopsMap = (data.savedLoops as SavedLoopsMap) ?? {};
      const list = allLoops[videoId];
      if (list) {
        allLoops[videoId] = list.filter((l) => l.id !== id);
        await browser.storage.local.set({ savedLoops: allLoops });
      }
    }

    function onPortMessage(msg: PopupToContent, port: browser.runtime.Port) {
      switch (msg.type) {
        case 'SET_MARKER': {
          if (!video) break;
          const t = video.currentTime;
          if (msg.marker === 'A') {
            const prevDuration = (markerA !== null && markerB !== null) ? markerB - markerA : null;
            markerA = t;
            if (prevDuration !== null) markerB = t + prevDuration;
          } else {
            if (markerA !== null && t <= markerA) break;
            markerB = t;
          }
          broadcastState();
          break;
        }
        case 'CLEAR_MARKER': {
          if (msg.marker === 'A') markerA = null;
          else markerB = null;
          if (markerA === null || markerB === null) isLoopEnabled = false;
          broadcastState();
          break;
        }
        case 'TOGGLE_LOOP': {
          if (markerA === null || markerB === null) break;
          isLoopEnabled = !isLoopEnabled;
          if (isLoopEnabled && video) {
            video.currentTime = markerA;
          }
          broadcastState();
          break;
        }
        case 'SEEK': {
          if (video) video.currentTime = msg.time;
          break;
        }
        case 'SET_MARKERS': {
          markerA = msg.markerA;
          markerB = msg.markerB;
          isLoopEnabled = false;
          if (video) video.currentTime = markerA;
          broadcastState();
          break;
        }
        case 'GET_SAVED_LOOPS': {
          broadcastLoops(port);
          break;
        }
        case 'SAVE_LOOP': {
          saveLoop(msg.name).then(() => broadcastLoops(port));
          break;
        }
        case 'DELETE_LOOP': {
          deleteLoop(msg.id).then(() => broadcastLoops(port));
          break;
        }
        case 'SET_SPEED': {
          playbackSpeed = msg.speed;
          if (video) video.playbackRate = playbackSpeed;
          broadcastState();
          break;
        }
      }
    }

    function startStateBroadcast() {
      if (stateInterval) return;
      stateInterval = setInterval(broadcastState, 200);
    }

    function stopStateBroadcast() {
      if (stateInterval) {
        clearInterval(stateInterval);
        stateInterval = null;
      }
    }

    browser.runtime.onConnect.addListener((port) => {
      ports.push(port);
      startStateBroadcast();
      broadcastLoops(port);
      port.onMessage.addListener((msg) => onPortMessage(msg as PopupToContent, port));
      port.onDisconnect.addListener(() => {
        ports = ports.filter((p) => p !== port);
        if (ports.length === 0) stopStateBroadcast();
      });
    });

    videoId = getVideoId();
    retryFindVideo();
    document.addEventListener('yt-navigate-finish', onNavigate);
  },
});
