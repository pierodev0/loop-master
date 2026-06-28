<script lang="ts">
  let { currentTime, duration, markerA, markerB, onseek }: {
    currentTime: number;
    duration: number;
    markerA: number | null;
    markerB: number | null;
    onseek: (time: number) => void;
  } = $props();

  const pct = $derived(duration > 0 ? (currentTime / duration) * 100 : 0);
  const pctA = $derived(markerA !== null && duration > 0 ? (markerA / duration) * 100 : 0);
  const pctB = $derived(markerB !== null && duration > 0 ? (markerB / duration) * 100 : 0);

  function handleClick(e: MouseEvent) {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = e.clientX - rect.left;
    onseek((x / rect.width) * (duration || 1));
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      const dir = e.key === 'ArrowRight' ? 1 : -1;
      onseek(Math.max(0, Math.min(duration || 0, currentTime + dir * 2)));
    }
  }
</script>

<div class="relative h-8 mt-2 cursor-pointer" role="slider" tabindex="0"
     aria-valuenow={currentTime} aria-valuemin={0} aria-valuemax={duration}
     onkeydown={handleKeydown} onclick={handleClick}>

  <div class="absolute inset-x-0 top-1/2 -translate-y-1/2 h-1.5 bg-base-100 rounded-full"></div>

  {#if markerA !== null && markerB !== null}
    <div class="absolute top-1/2 -translate-y-1/2 h-1.5 bg-primary/30 rounded-full"
         style="left: {pctA}%; width: {Math.max(0, pctB - pctA)}%">
    </div>
  {/if}

  {#if markerA !== null}
    <div class="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-primary shadow-sm shadow-primary flex items-center justify-center text-[9px] font-bold text-white z-10"
         style="left: {pctA}%">A</div>
  {/if}

  {#if markerB !== null}
    <div class="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-secondary shadow-sm shadow-secondary flex items-center justify-center text-[9px] font-bold text-white z-10"
         style="left: {pctB}%">B</div>
  {/if}

  <div class="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-white shadow-[0_0_6px_rgba(255,255,255,0.6)] z-20"
       style="left: {pct}%">
  </div>
</div>
