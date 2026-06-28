<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { store } from '@/lib/stores.svelte';
  import Header from '@/lib/components/Header.svelte';
  import MarkerCard from '@/lib/components/MarkerCard.svelte';
  import Timeline from '@/lib/components/Timeline.svelte';
  import LoopButton from '@/lib/components/LoopButton.svelte';
  import Library from '@/lib/components/Library.svelte';
  import SaveDialog from '@/lib/components/SaveDialog.svelte';

  onMount(() => store.connect());
  onDestroy(() => store.disconnect());
</script>

<div class="p-4 space-y-4 bg-base-300 min-h-screen">
  {#if !store.connected}
    <div class="flex flex-col items-center justify-center py-12 text-base-content/60 gap-3">
      <span class="text-4xl">🎯</span>
      <p class="text-sm text-center">Open a YouTube video<br>to use the loop controller</p>
    </div>
  {:else}
    <Header paused={store.paused} />

    <div class="card bg-base-200 border border-base-300">
      <div class="card-body p-4">
        <div class="text-[11px] tracking-widest text-base-content/50 border-b border-base-300 pb-2 mb-3">LOOP MARKERS</div>

        <div class="grid grid-cols-2 gap-3">
          <MarkerCard label="A" time={store.markerA} color="primary"
                      onset={() => store.setMarker('A')} onclear={() => store.clearMarker('A')} />
          <MarkerCard label="B" time={store.markerB} color="secondary"
                      onset={() => store.setMarker('B')} onclear={() => store.clearMarker('B')} />
        </div>

        <Timeline currentTime={store.currentTime} duration={store.duration}
                  markerA={store.markerA} markerB={store.markerB}
                  onseek={(t) => store.seek(t)} />

        <LoopButton active={store.loopEnabled} disabled={!store.canLoop}
                    ontoggle={store.toggleLoop} />

        <div class="grid grid-cols-2 gap-2">
          <button class="btn btn-outline btn-secondary btn-sm" onclick={store.saveCurrentLoop} disabled={!store.canLoop}>
            SAVE LOOP
          </button>
          <button class="btn btn-outline btn-ghost btn-sm" onclick={store.toggleLibrary}>
            {store.libraryOpen ? 'HIDE' : 'SHOW'} LIBRARY
          </button>
        </div>

        <SaveDialog open={store.showSaveDialog}
                    onsave={(name) => store.saveLoop(name)}
                    oncancel={() => store.showSaveDialog = false} />
      </div>
    </div>

    {#if store.libraryOpen}
      <Library loops={store.savedLoops} open={store.libraryOpen}
               onsave={store.saveCurrentLoop} oncancel={store.toggleLibrary}
               onload={(l) => store.loadLoop(l)}
               ondelete={(id) => store.deleteLoop(id)} />
    {/if}

    {#if store.log}
      <div class="text-[10px] font-mono text-accent bg-base-200 border border-dashed border-base-300 rounded p-2">
        {store.log}
      </div>
    {/if}
  {/if}
</div>
