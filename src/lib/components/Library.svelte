<script lang="ts">
  import type { SavedLoop } from '../types';

  let { loops, open, onsave, oncancel, onload, ondelete }: {
    loops: SavedLoop[];
    open: boolean;
    onsave: () => void;
    oncancel: () => void;
    onload: (loop: SavedLoop) => void;
    ondelete: (id: number) => void;
  } = $props();

  function fmtShort(s: number): string {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${String(sec).padStart(2, '0')}`;
  }
</script>

<div class="card bg-base-200 border border-base-300">
  <div class="card-body p-4">
    <div class="text-[11px] tracking-widest text-base-content/50 border-b border-base-300 pb-2 mb-3">SAVED LOOPS</div>
    <div class="space-y-2">
      {#if !open || loops.length === 0}
        <p class="text-xs text-base-content/40 text-center py-3">No saved loops for this video</p>
      {:else}
        {#each loops as loop (loop.id)}
          <div role="button" tabindex="0"
               class="card bg-base-300 border border-base-100 hover:border-primary cursor-pointer transition-colors"
               onclick={() => onload(loop)}
               onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onload(loop); } }}>
            <div class="card-body p-3 flex-row justify-between items-center">
              <span class="font-bold text-sm text-base-content">{loop.name}</span>
              <div class="flex items-center gap-3">
                <span class="text-xs font-mono text-primary">{fmtShort(loop.valA)} - {fmtShort(loop.valB)}</span>
                <button class="btn btn-ghost btn-xs text-base-content/30 hover:text-error px-1 min-h-0 h-auto"
                        onclick={(e) => { e.stopPropagation(); ondelete(loop.id); }}>✕</button>
              </div>
            </div>
          </div>
        {/each}
      {/if}
    </div>
  </div>
</div>
