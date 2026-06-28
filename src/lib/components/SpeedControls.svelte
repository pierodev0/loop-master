<script lang="ts">
  let { speed, onspeedchange }: {
    speed: number;
    onspeedchange: (n: number) => void;
  } = $props();

  const presets = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2];

  function set(v: number) {
    onspeedchange(v);
  }
</script>

<div class="card bg-base-200 border border-base-300">
  <div class="card-body p-4">
    <div class="text-[11px] tracking-widest text-base-content/50 border-b border-base-300 pb-2 mb-3">SPEED</div>

    <div class="text-center mb-3">
      <span class="text-3xl font-mono font-bold text-accent tracking-wide tabular-nums">{speed.toFixed(2)}x</span>
    </div>

    <div class="grid grid-cols-7 gap-1 mb-3">
      {#each presets as p}
        <button class="btn btn-xs {p === speed ? 'btn-accent' : 'btn-outline btn-ghost'}"
                onclick={() => set(p)}>
          {p}x
        </button>
      {/each}
    </div>

    <input type="range" min="0.1" max="3" step="0.05"
           value={speed}
           oninput={(e) => set(parseFloat((e.target as HTMLInputElement).value))}
           class="range range-accent range-xs w-full" />

    <div class="flex justify-between text-[10px] text-base-content/40 mt-1">
      <span>0.1x</span>
      <button class="btn btn-ghost btn-xs text-accent" onclick={() => set(1)}>RESET</button>
      <span>3x</span>
    </div>
  </div>
</div>
