<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { store } from '@/lib/stores.svelte';
  import Header from '@/lib/components/Header.svelte';
  import LoopControls from '@/lib/components/LoopControls.svelte';
  import SpeedControls from '@/lib/components/SpeedControls.svelte';
  import Disconnected from '@/lib/components/Disconnected.svelte';

  onMount(() => store.connect());
  onDestroy(() => store.disconnect());
</script>

<div class="p-4 space-y-4 bg-base-300 min-h-screen">
  {#if !store.connected}
    <Disconnected />
  {:else}
    <Header paused={store.paused} />

    <LoopControls />

    <SpeedControls speed={store.speed} onspeedchange={(n) => store.setSpeed(n)} />

    {#if store.log}
      <div class="text-[10px] font-mono text-accent bg-base-200 border border-dashed border-base-300 rounded p-2">
        {store.log}
      </div>
    {/if}
  {/if}
</div>
