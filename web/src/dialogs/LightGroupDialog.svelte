<script>
  import { Dialog, Select, TextField } from 'noph-ui'
  import { untrack } from 'svelte'
  import { addGroup, app, toast, updateGroup } from '../lib/store.svelte.js'

  let { group, onclose } = $props()

  const initial = untrack(() => $state.snapshot(group))
  const editMode = initial !== null && initial.id > -1
  const types = ['switch', 'dimmer', 'cct', 'bulb'].map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1) }))
  const outputs = [0, 1].map((value) => ({ value, label: `${value}` }))

  function freeId() {
    let candidate = 1
    while (app.config.groups.some((existing) => existing.id === candidate)) candidate++
    return candidate
  }

  const id = editMode ? initial.id : untrack(freeId)
  let name = $state(initial.name ?? '')
  let dayIp = $state(initial.day?.ip ?? '')
  let dayType = $state(initial.day?.type ?? 'switch')
  let dayId = $state(initial.day?.id ?? 0)
  let nightIp = $state(initial.night?.ip ?? '')
  let nightType = $state(initial.night?.type ?? 'switch')
  let nightId = $state(initial.night?.id ?? 0)
  let nightBrightness = $state(`${initial.night?.brightness ?? 100}`)

  let valid = $derived(
    name.trim() !== '' && dayIp !== '' && nightIp !== '' && (nightType === 'switch' || nightBrightness !== '')
  )

  const digits = /^\d*$/
  const address = /^(\d[\d.]*)?$/

  const filtered = (pattern, read, write) => (event) => {
    const input = event.currentTarget
    if (pattern.test(input.value)) write(input.value)
    else input.value = read()
  }

  function submit() {
    if (!valid) {
      toast('Fill out all fields')
      return
    }
    const result = {
      id,
      name: name.trim(),
      day: { ip: dayIp, type: dayType, id: dayId },
      night: {
        ip: nightIp,
        type: nightType,
        id: nightId,
        brightness: nightType === 'switch' || nightBrightness === '' ? undefined : Number(nightBrightness)
      }
    }
    if (editMode) updateGroup(result)
    else addGroup(result)
    onclose()
  }
</script>

<Dialog open {onclose} style="--np-dialog-padding: 28px 24px; --np-dialog-container-shape: 16px">
  <div class="form" tabindex="-1" autofocus>
    <div class="line">
      <TextField label="Light group name" bind:value={name} style="flex: 3; min-width: 0" />
      <TextField label="ID" value={id} readonly style="flex: 1; min-width: 0" />
    </div>
    <TextField
      label="Day light IP"
      value={dayIp}
      inputmode="decimal"
      oninput={filtered(address, () => dayIp, (value) => (dayIp = value))}
    />
    <div class="line">
      <Select menuVariant="standard" label="Day light type" options={types} bind:value={dayType} style="flex: 4; min-width: 0" />
      {#if dayType === 'switch'}
        <Select menuVariant="standard" label="Output" options={outputs} bind:value={dayId} style="flex: 3; min-width: 0" />
      {/if}
    </div>
    <TextField
      label="Night light IP"
      value={nightIp}
      inputmode="decimal"
      oninput={filtered(address, () => nightIp, (value) => (nightIp = value))}
    />
    <div class="line">
      <Select menuVariant="standard" label="Night light type" options={types} bind:value={nightType} style="flex: 4; min-width: 0" />
      {#if nightType === 'switch'}
        <Select menuVariant="standard" label="Output" options={outputs} bind:value={nightId} style="flex: 3; min-width: 0" />
      {:else}
        <TextField
          label="Brightness"
          value={nightBrightness}
          inputmode="numeric"
          suffixText="%"
          style="flex: 3; min-width: 0"
          oninput={filtered(digits, () => nightBrightness, (value) => (nightBrightness = value))}
        />
      {/if}
    </div>
    <div class="line buttons">
      <button type="button" class="cancel" onclick={onclose}>Cancel</button>
      <button type="button" class={['confirm', valid && 'valid']} onclick={submit}>
        {editMode ? 'Update' : 'Create'}
      </button>
    </div>
  </div>
</Dialog>

<style>
  .form {
    display: flex;
    flex-direction: column;
    gap: 20px;
    padding-top: 8px;
    outline: none;
  }

  .line {
    display: flex;
    gap: 12px;
  }

  .buttons {
    padding-top: 4px;
  }

  button {
    flex: 1;
    height: 48px;
    border: 0;
    border-radius: 7.68px;
    background: var(--button);
    color: var(--primary-text);
    font: 500 14px/20px Roboto, sans-serif;
    letter-spacing: 0.1px;
    cursor: pointer;
  }

  .valid {
    background: var(--accent);
    color: #000;
  }
</style>
