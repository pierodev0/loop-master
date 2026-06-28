<script lang="ts">
  let { active, disabled, ontoggle }: {
    active: boolean;
    disabled: boolean;
    ontoggle: () => void;
  } = $props();
</script>

<button class="btn w-full {active ? 'btn-secondary' : 'btn-primary'}" onclick={ontoggle} disabled={disabled}>
  {active ? '■ STOP LOOP' : '▶ LOOP A → B'}
</button>
