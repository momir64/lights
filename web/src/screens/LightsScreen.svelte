<script>
  import LightGroupCard from '../components/LightGroupCard.svelte'
  import ConfirmDialog from '../dialogs/ConfirmDialog.svelte'
  import { app, deleteGroup, moveGroups, refresh } from '../lib/store.svelte.js'

  let { onedit } = $props()

  const LONG_PRESS = 400
  const MOVE_LIMIT = 8
  const PULL_LIMIT = 80
  const CARD_GAP = 16

  let deleteGroupId = $state(null)
  let dragId = $state(null)
  let dragOrder = $state(null)
  let dragOffset = $state(0)
  let pull = $state(0)

  let groups = $derived(dragOrder ?? app.config.groups)

  let pressTimer
  let press = null
  let pullStart = null

  function cancelPress() {
    clearTimeout(pressTimer)
    if (dragId === null) press = null
  }

  function onpointerdown(event, group) {
    if (event.button !== 0 || event.target.closest('button, .np-slider')) return
    press = { id: group.id, x: event.clientX, y: event.clientY, element: event.currentTarget }
    pressTimer = setTimeout(() => {
      dragId = press.id
      dragOrder = [...app.config.groups]
      dragOffset = 0
    }, LONG_PRESS)
  }

  function onpointermove(event) {
    if (!press) return
    if (dragId === null) {
      if (Math.hypot(event.clientX - press.x, event.clientY - press.y) > MOVE_LIMIT) cancelPress()
      return
    }
    dragOffset = event.clientY - press.y
    const index = dragOrder.findIndex((group) => group.id === dragId)
    const step = press.element.offsetHeight + CARD_GAP
    const target = index + Math.sign(dragOffset)
    if (Math.abs(dragOffset) > step / 2 && target >= 0 && target < dragOrder.length) {
      const next = [...dragOrder]
      next.splice(target, 0, ...next.splice(index, 1))
      dragOrder = next
      press.y += (target - index) * step
      dragOffset = event.clientY - press.y
    }
  }

  function onpointerup() {
    clearTimeout(pressTimer)
    if (dragOrder) {
      const changed = dragOrder.some((group, index) => group.id !== app.config.groups[index]?.id)
      if (changed) moveGroups($state.snapshot(dragOrder))
    }
    dragId = null
    dragOrder = null
    press = null
  }

  function gestures(list) {
    const start = (event) => {
      const touch = event.touches[0]
      pullStart = list.scrollTop <= 0 ? { x: touch.clientX, y: touch.clientY } : null
    }
    const move = (event) => {
      if (dragId !== null) {
        event.preventDefault()
        return
      }
      if (!pullStart || event.target.closest('.np-slider')) return
      const touch = event.touches[0]
      const distance = touch.clientY - pullStart.y
      if (distance <= 0 || Math.abs(touch.clientX - pullStart.x) > distance) return
      event.preventDefault()
      pull = Math.min(distance / 2, PULL_LIMIT + 24)
    }
    const end = () => {
      if (pull >= PULL_LIMIT) refresh()
      pull = 0
      pullStart = null
    }
    list.addEventListener('touchstart', start, { passive: true })
    list.addEventListener('touchmove', move, { passive: false })
    list.addEventListener('touchend', end)
    list.addEventListener('touchcancel', end)
    return () => {
      list.removeEventListener('touchstart', start)
      list.removeEventListener('touchmove', move)
      list.removeEventListener('touchend', end)
      list.removeEventListener('touchcancel', end)
    }
  }
</script>

<svelte:window {onpointermove} {onpointerup} onpointercancel={onpointerup} />

<div class="screen">
  {#if pull > 0 || app.isRefreshing}
    <div class="indicator" style="translate: -50% {app.isRefreshing ? PULL_LIMIT : pull}px">
      <span class={['spinner', app.isRefreshing && 'spinning']} style="rotate: {pull * 4}deg"></span>
    </div>
  {/if}
  <div class="list" {@attach gestures}>
    {#each groups as group (group.id)}
      <div
        class={['item', dragId === group.id && 'dragging']}
        style={dragId === group.id ? `translate: 0 ${dragOffset}px` : ''}
        role="listitem"
        onpointerdown={(event) => onpointerdown(event, group)}
        oncontextmenu={(event) => event.preventDefault()}
      >
        <LightGroupCard {group} onedit={() => onedit(group)} ondelete={() => (deleteGroupId = group.id)} />
      </div>
    {/each}
  </div>
</div>

{#if deleteGroupId !== null}
  <ConfirmDialog
    ondismiss={() => (deleteGroupId = null)}
    onconfirm={() => {
      deleteGroup(deleteGroupId)
      deleteGroupId = null
    }}
  />
{/if}

<style>
  .screen {
    position: relative;
    height: 100%;
    overflow: hidden;
  }

  .list {
    display: flex;
    flex-direction: column;
    gap: 16px;
    box-sizing: border-box;
    height: 100%;
    overflow-y: auto;
    overscroll-behavior-y: contain;
    padding: 8px 16px 20px;
    scrollbar-width: none;
  }

  @media (min-width: 1000px) {
    .list {
      padding-inline: 0;
      padding-top: calc(max(0px, (100dvh - 876px) / 2) + 42px);
      padding-bottom: calc(max(0px, (100dvh - 876px) / 2) + 51px);
    }
  }

  .item {
    flex: none;
  }

  .dragging {
    position: relative;
    z-index: 1;
  }

  .indicator {
    position: absolute;
    top: -44px;
    left: 50%;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: var(--menu);
    box-shadow: 0 2px 6px #0008;
  }

  .spinner {
    width: 16px;
    height: 16px;
    border: 2.5px solid var(--primary-text);
    border-right-color: transparent;
    border-radius: 50%;
  }

  .spinning {
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
</style>
