<script>
  let { hour, minute, selection, onselect, onrelease } = $props()

  const CENTER = 128
  const OUTER_RADIUS = 101
  const INNER_RADIUS = 69

  let element
  let dragging = false
  let moved = false

  function point(position, radius) {
    const angle = (position / 12) * 2 * Math.PI
    return { x: CENTER + radius * Math.sin(angle), y: CENTER - radius * Math.cos(angle) }
  }

  let labels = $derived(
    Array.from({ length: selection === 'hour' ? 24 : 12 }, (_, index) =>
      selection === 'hour'
        ? { text: `${index}`, ...point(index % 12, index < 12 ? OUTER_RADIUS : INNER_RADIUS) }
        : { text: `${index * 5}`.padStart(2, '0'), ...point(index, OUTER_RADIUS) }
    )
  )

  let handle = $derived(
    selection === 'hour' ? point(hour % 12, hour < 12 ? OUTER_RADIUS : INNER_RADIUS) : point(minute / 5, OUTER_RADIUS)
  )

  function select(event) {
    const box = element.getBoundingClientRect()
    const x = event.clientX - box.left - box.width / 2
    const y = event.clientY - box.top - box.height / 2
    const turn = (Math.atan2(x, -y) / (2 * Math.PI) + 1) % 1
    if (selection === 'hour') {
      const distance = (Math.hypot(x, y) * CENTER * 2) / box.width
      const position = Math.round(turn * 12) % 12
      onselect(distance < (OUTER_RADIUS + INNER_RADIUS) / 2 ? position + 12 : position)
    } else {
      const value = Math.round(turn * 60) % 60
      onselect(moved ? value : (Math.round(value / 5) * 5) % 60)
    }
  }

  function onpointerdown(event) {
    dragging = true
    moved = false
    element.setPointerCapture(event.pointerId)
    select(event)
  }

  function onpointermove(event) {
    if (!dragging) return
    moved = true
    select(event)
  }

  function onpointerup() {
    if (!dragging) return
    dragging = false
    onrelease()
  }
</script>

<div
  bind:this={element}
  class="dial"
  role="slider"
  tabindex="0"
  aria-label={selection === 'hour' ? 'Select hour' : 'Select minute'}
  aria-valuenow={selection === 'hour' ? hour : minute}
  {onpointerdown}
  {onpointermove}
  {onpointerup}
  onpointercancel={onpointerup}
  onkeydown={(event) => {
    const step = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[event.key]
    if (!step) return
    event.preventDefault()
    onselect(selection === 'hour' ? (hour + step + 24) % 24 : (minute + step + 60) % 60)
  }}
>
  <svg viewBox="0 0 256 256" width="256" height="256">
    <circle cx={CENTER} cy={CENTER} r="128" fill="var(--card)" />
    <circle cx={CENTER} cy={CENTER} r="4" fill="var(--accent)" />
    <line x1={CENTER} y1={CENTER} x2={handle.x} y2={handle.y} stroke="var(--accent)" stroke-width="2" />
    <circle cx={handle.x} cy={handle.y} r="24" fill="var(--accent)" />
    {#each labels as label (label.text)}
      <text x={label.x} y={label.y} fill="#fff">{label.text}</text>
    {/each}
    <g style="clip-path: circle(24px at {handle.x}px {handle.y}px)">
      <rect width="256" height="256" fill="none" />
      {#each labels as label (label.text)}
        <text x={label.x} y={label.y} fill="var(--card)">{label.text}</text>
      {/each}
    </g>
    {#if selection === 'minute' && minute % 5 !== 0}
      <circle cx={handle.x} cy={handle.y} r="3" fill="var(--card)" />
    {/if}
  </svg>
</div>

<style>
  .dial {
    width: 256px;
    height: 256px;
    border-radius: 50%;
    touch-action: none;
    cursor: pointer;
    outline-offset: 2px;
  }

  svg {
    display: block;
    font-size: 16px;
    text-anchor: middle;
    dominant-baseline: central;
    pointer-events: none;
  }
</style>
