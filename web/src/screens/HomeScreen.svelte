<script>
  import LightSlider from '../components/LightSlider.svelte'
  import ToggleButton from '../components/ToggleButton.svelte'
  import { app, setAllOff, setBrightness, setNightMode } from '../lib/store.svelte.js'
</script>

<div class="home">
  <div class="buttons">
    <ToggleButton
      active={app.config.all_off}
      icon="power"
      label="Turn all off"
      radius={20}
      onclick={() => setAllOff(!app.config.all_off)}
    />
    <ToggleButton
      active={app.config.night_mode}
      icon="night"
      label="Night mode"
      radius={20}
      onclick={() => setNightMode(!app.config.night_mode)}
    />
  </div>
  <div class="slider">
    <LightSlider value={app.config.brightness} vertical label="Brightness" onrelease={setBrightness} />
  </div>
</div>

<style>
  .home {
    display: flex;
    justify-content: center;
    box-sizing: border-box;
    height: 100%;
    padding: 18px 0 43px;
  }

  .buttons {
    display: flex;
    flex-direction: column;
    gap: 54px;
    width: 124px;
    margin: 0 55px 0 6px;
  }

  .buttons > :global(button) {
    flex: 1;
    min-height: 0;
  }

  .slider {
    width: 72px;
    margin-right: 7px;
  }

  .slider :global(.np-slider) {
    margin: -2px 0 -2px -7px;
    --np-slider-length: calc(100% + 4px);
  }

  @media (min-width: 1000px) {
    .buttons {
      margin-left: 0;
    }

    .slider {
      margin-right: 0;
    }
  }
</style>
