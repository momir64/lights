<script>
  import { Slider } from 'noph-ui'

  let { value, vertical = false, label, onrelease } = $props()

  const MAX = 101

  const corner = $derived(vertical ? 16 : 8)

  let element = $state()
  let length = $state(0)
  let pointer = false

  let current = $derived(value ?? 50)

  let stopHidden = $derived((1 - current / MAX) * (length - 2 * corner) < 9)

  const style = $derived(
    (vertical
      ? '--np-slider-track-height: 72px; --np-slider-handle-height: 86px; --np-slider-track-shape: 16px'
      : '--np-slider-track-height: 42px; --np-slider-handle-height: 46px; --np-slider-track-shape: 8px') +
      (stopHidden ? '; --np-slider-stop-indicator-size: 0px' : '')
  )

  $effect(() => {
    if (!element) return
    const observer = new ResizeObserver(() => (length = (vertical ? element.offsetHeight : element.offsetWidth) - 4))
    observer.observe(element)
    return () => observer.disconnect()
  })

  function clamp() {
    let next = current
    if (pointer && length > 2 * corner) next = (((next / MAX) * length - corner) / (length - 2 * corner)) * MAX
    current = Math.min(100, Math.max(1, Math.round(next * 100) / 100))
  }
</script>

<div
  class={['slider-events', current <= 1.5 && 'minimum']}
  role="presentation"
  onpointerdowncapture={() => (pointer = true)}
  onkeydowncapture={() => (pointer = false)}
>
  <Slider
    bind:element
    bind:value={current}
    min={0}
    max={MAX}
    step={0.01}
    orientation={vertical ? 'vertical' : 'horizontal'}
    labeled
    format={(position) => `${Math.round(position)}%`}
    aria-label={label}
    {style}
    oninput={clamp}
    onchange={() => onrelease(current)}
  />
</div>

<style>
  .slider-events {
    display: contents;
  }
</style>
