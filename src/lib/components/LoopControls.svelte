<script lang="ts">
  import { store } from '@/lib/stores.svelte';
  import MarkerCard from './MarkerCard.svelte';
  import Timeline from './Timeline.svelte';
  import LoopButton from './LoopButton.svelte';
  import SaveDialog from './SaveDialog.svelte';
  import Library from './Library.svelte';
</script>

<div class="card bg-base-200 border border-base-300">
  <div class="card-body p-4">
    <div class="text-[11px] tracking-widest text-base-content/50 border-b border-base-300 pb-2 mb-3">LOOP CONTROLS</div>

    <div class="grid grid-cols-2 gap-3">
      <MarkerCard label="A" time={store.markerA} color="primary"
                  onset={() => store.setMarker('A')} onclear={() => store.clearMarker('A')} />
      <MarkerCard label="B" time={store.markerB} color="secondary"
                  onset={() => store.setMarker('B')} onclear={() => store.clearMarker('B')} />
    </div>

    <div class="mt-3">
      <Timeline currentTime={store.currentTime} duration={store.duration}
                markerA={store.markerA} markerB={store.markerB}
                onseek={(t) => store.seek(t)} />
    </div>

    <div class="mt-3">
      <LoopButton active={store.loopEnabled} disabled={!store.canLoop}
                  ontoggle={store.toggleLoop} />
    </div>

    <div class="divider my-2 text-[11px] text-base-content/40">SAVE / LIBRARY</div>

    <div class="grid grid-cols-2 gap-2">
      <button class="btn btn-outline btn-secondary btn-sm" onclick={store.saveCurrentLoop} disabled={!store.canLoop}>
        SAVE LOOP
      </button>
      <button class="btn btn-outline btn-ghost btn-sm" onclick={store.toggleLibrary}>
        {store.libraryOpen ? '✕ HIDE LIBRARY' : 'SHOW LIBRARY'}
      </button>
    </div>

    <SaveDialog open={store.showSaveDialog}
                onsave={(name) => store.saveLoop(name)}
                oncancel={() => store.showSaveDialog = false} />

    {#if store.libraryOpen}
      <div class="mt-3">
        <Library loops={store.savedLoops} open={store.libraryOpen}
                 onsave={store.saveCurrentLoop} oncancel={store.toggleLibrary}
                 onload={(l) => store.loadLoop(l)}
                 ondelete={(id) => store.deleteLoop(id)} />
      </div>
    {/if}
  </div>
</div>
