<script lang="ts">
  let { open, onsave, oncancel }: {
    open: boolean;
    onsave: (name: string) => void;
    oncancel: () => void;
  } = $props();

  let name = $state('');
  let inputEl = $state<HTMLInputElement | undefined>(undefined);

  $effect(() => {
    if (open) {
      name = '';
      requestAnimationFrame(() => inputEl?.focus());
    }
  });

  function submit() {
    const trimmed = name.trim();
    if (trimmed) {
      onsave(trimmed);
      oncancel();
    }
  }
</script>

{#if open}
  <div class="flex gap-2 items-center">
    <input bind:this={inputEl} bind:value={name}
           type="text" placeholder="Loop name..."
           class="input input-bordered input-sm flex-1"
           onkeydown={(e) => { if (e.key === 'Enter') submit(); }} />
    <button class="btn btn-primary btn-sm" onclick={submit} disabled={!name.trim()}>Save</button>
    <button class="btn btn-ghost btn-sm" onclick={oncancel}>Cancel</button>
  </div>
{/if}
