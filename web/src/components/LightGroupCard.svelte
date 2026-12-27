<script>
  import { off, on, setGroupBrightness } from '../lib/store.svelte.js'
  import LightSlider from './LightSlider.svelte'
  import ToggleButton from './ToggleButton.svelte'
  import TopButton from './TopButton.svelte'

  let { group, onedit, ondelete } = $props()
</script>

<div class="card">
  <div class="header">
    <span class="name">{group.name}</span>
    <div class="actions">
      <TopButton icon="delete" label="Delete light group" color="var(--outline)" offset={6} onclick={ondelete} />
      <TopButton icon="edit" label="Edit light group" color="var(--outline)" onclick={onedit} />
    </div>
  </div>
  <div class="controls">
    <ToggleButton
      active={group.day.on === true}
      icon="day"
      radius={6.72}
      aria-label="Day light"
      onclick={() => (group.day.on === true ? off : on)(group.id, 'day')}
    />
    <ToggleButton
      active={group.night.on === true}
      icon="night"
      radius={6.72}
      aria-label="Night light"
      onclick={() => (group.night.on === true ? off : on)(group.id, 'night')}
    />
    <div class="slider">
      <LightSlider
        value={group.night.brightness}
        label="Night brightness"
        onrelease={(value) => setGroupBrightness(group.id, Math.round(value))}
      />
    </div>
  </div>
</div>

<style>
  .card {
    padding: 2px 0 14px 12px;
    border-radius: 12px;
    background: var(--card);
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 4px;
  }

  .name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .actions {
    display: flex;
    flex: none;
  }

  .controls {
    display: flex;
    align-items: center;
    height: 42px;
    padding-left: 2px;
  }

  .controls > :global(button) {
    flex: none;
    width: 42px;
    height: 42px;
    margin-right: 8px;
  }

  .slider {
    flex: 1;
    min-width: 0;
    margin: 0 12px 0 -2px;
  }
</style>
