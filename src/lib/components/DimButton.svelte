<script lang="ts">
  let { dimmed = false, activeClass = "bg-blue-600", label, onclick }: {
    dimmed?: boolean;
    activeClass?: string;
    label: string;
    onclick: () => void;
  } = $props();
</script>

<button
  type="button"
  aria-label={label}
  aria-pressed={dimmed}
  title={dimmed ? "Restore brightness" : label}
  class="rounded-lg px-3 py-1 text-white/30 hover:bg-white/30 {dimmed ? activeClass : 'bg-white/10'}"
  {onclick}
>D</button>
