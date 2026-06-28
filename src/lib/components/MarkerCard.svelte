<script lang="ts">
  let { label, time, color, onset, onclear }: {
    label: string;
    time: number | null;
    color: 'primary' | 'secondary';
    onset: () => void;
    onclear: () => void;
  } = $props();

  const borderCls = $derived(color === 'primary' ? 'border-primary' : 'border-secondary');
  const textCls = $derived(color === 'primary' ? 'text-primary' : 'text-secondary');
  const btnCls = $derived(color === 'primary' ? 'btn-primary' : 'btn-secondary');
  const btnLabel = $derived(color === 'primary' ? '◄ SET A = NOW' : 'SET B = NOW ►');

  const fmt = (s: number) => {
    if (!s && s !== 0) return '--:--.--';
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    const ms = Math.floor((s % 1) * 100);
    return `${m}:${String(sec).padStart(2, '0')}.${String(ms).padStart(2, '0')}`;
  };
</script>

<div class="card bg-base-300 border {time !== null ? borderCls : 'border-base-100'}">
  <div class="card-body p-3 items-center text-center">
    <div class="flex w-full justify-between items-center">
      <span class="{textCls} font-bold text-sm">{label}</span>
      {#if time !== null}
        <button class="btn btn-ghost btn-xs text-base-content/30 hover:text-error px-1 min-h-0 h-auto" onclick={onclear}>✕</button>
      {/if}
    </div>
    <span class="text-2xl font-mono font-bold {textCls} tracking-wide tabular-nums">{time !== null ? fmt(time) : '--:--.--'}</span>
    <button class="btn btn-outline {btnCls} btn-xs w-full mt-1" onclick={onset}>{btnLabel}</button>
  </div>
</div>
