<script>
  import { IconButton } from 'noph-ui'
  import Icon from './Icon.svelte'

  let { icon, label, color = 'var(--accent)', onclick, offset = 0 } = $props()
</script>

<IconButton
  type="button"
  aria-label={label}
  {onclick}
  style="margin: 4px; position: relative; left: {offset}px; --np-icon-button-icon-color: {color}"
>
  <Icon name={icon} />
</IconButton>
