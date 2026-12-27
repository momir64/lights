<script>
  import { Ripple } from 'noph-ui'
  import Icon from './Icon.svelte'

  let { active, icon, label = null, radius, onclick, ...attributes } = $props()

  let element = $state()
</script>

<button
  {...attributes}
  bind:this={element}
  type="button"
  class={['toggle', active && 'active']}
  style="border-radius: {radius}px"
  aria-pressed={active}
  aria-label={label ?? attributes['aria-label']}
  {onclick}
>
  <Icon name={icon} />
  {#if label}
    <span>{label}</span>
  {/if}
  <Ripple forElement={element} />
</button>

<style>
  .toggle {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    padding: 0;
    border: 0;
    background: var(--button);
    color: #fff;
    font: 500 14px/20px Roboto, sans-serif;
    letter-spacing: 0.1px;
    cursor: pointer;
    overflow: hidden;
    transition: background-color 0.15s;
  }

  .active {
    background: var(--accent);
    color: #000;
  }
</style>
