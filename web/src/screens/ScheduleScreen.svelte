<script>
  import { Switch } from 'noph-ui'
  import ClockDial from '../components/ClockDial.svelte'
  import { app, schedule } from '../lib/store.svelte.js'

  let selection = $state('hour')
  let hour = $derived(app.config.schedule.hour)
  let minute = $derived(app.config.schedule.minute)
  let sendTimer

  function send(allOff = app.config.schedule.all_off, nightMode = app.config.schedule.night_mode) {
    clearTimeout(sendTimer)
    schedule(hour, minute, allOff, nightMode)
  }

  function select(value) {
    if (selection === 'hour') hour = value
    else minute = value
    clearTimeout(sendTimer)
    sendTimer = setTimeout(() => {
      if (hour !== app.config.schedule.hour || minute !== app.config.schedule.minute) send()
    }, 100)
  }

  const pad = (value) => `${value}`.padStart(2, '0')
</script>

<div class="screen">
  <div class="picker">
    <div class="time">
      <button type="button" class={[selection === 'hour' && 'selected']} onclick={() => (selection = 'hour')}>
        {pad(hour)}
      </button>
      <span class="colon">:</span>
      <button type="button" class={[selection === 'minute' && 'selected']} onclick={() => (selection = 'minute')}>
        {pad(minute)}
      </button>
    </div>
    <ClockDial {hour} {minute} {selection} onselect={select} onrelease={() => (selection = 'minute')} />
  </div>
  <label class="row">
    <span>Turn off the lights</span>
    <Switch bind:selected={() => app.config.schedule.all_off, (value) => send(value, undefined)} />
  </label>
  <label class="row">
    <span>Disable night mode</span>
    <Switch bind:selected={() => app.config.schedule.night_mode, (value) => send(undefined, value)} />
  </label>
</div>

<style>
  .screen {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: safe center;
    box-sizing: border-box;
    height: 100%;
    overflow-y: auto;
    padding: 42px;
    scrollbar-width: none;
  }

  @media (min-width: 1000px) {
    .screen {
      padding-inline: 0;
    }
  }

  .picker {
    display: flex;
    flex: none;
    flex-direction: column;
    align-items: center;
    height: 396px;
    margin-bottom: 24px;
    scale: 1.1;
  }

  .time {
    display: flex;
    margin-bottom: 36px;
  }

  .time button {
    width: 96px;
    height: 80px;
    padding: 0;
    border: 0;
    border-radius: 8px;
    background: var(--card);
    color: var(--primary-text);
    font: 57px/64px Roboto, sans-serif;
    cursor: pointer;
  }

  .time button.selected {
    background: var(--button);
    color: #fff;
  }

  .colon {
    width: 24px;
    font-size: 57px;
    line-height: 72px;
    text-align: center;
  }

  .row {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: space-between;
    width: 281.6px;
    max-width: 100%;
    height: 48px;
    cursor: pointer;
  }

  .row + .row {
    margin-top: 12px;
  }

  .row > :global(.np-switch) {
    padding: 8px 0;
  }
</style>
