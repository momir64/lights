<script>
  import { icons } from '../lib/icons.js'

  let { name } = $props()
</script>

<svg viewBox="0 0 960 960" width="24" height="24" fill="currentColor" aria-hidden="true">
  <path d={icons[name]} />
</svg>

<style>
  svg {
    display: block;
    flex: none;
  }
</style>
