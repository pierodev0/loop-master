<script lang="ts">
  let { paused }: { paused: boolean } = $props();
</script>

<div class="flex items-center justify-between">
  <div class="flex items-center gap-2">
    <div class="w-6 h-6 rounded bg-primary flex items-center justify-center text-[11px] font-black text-white shadow-sm shadow-primary">L</div>
    <span class="font-extrabold tracking-widest text-sm">
      <span class="text-primary">LOOP</span>
          <span class="text-base-content">MASTER</span>
    </span>
  </div>
  <div class="text-[10px] tracking-widest text-base-content/40 flex items-center gap-1.5">
    <span class="w-1.5 h-1.5 rounded-full {paused ? 'bg-warning' : 'bg-success'}"></span>
    {paused ? 'PAUSED' : 'PLAYING'}
  </div>
</div>
