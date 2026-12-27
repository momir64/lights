<script>
  import { NavigationBar, NavigationBarItem } from 'noph-ui'
  import Icon from '../components/Icon.svelte'
  import TopButton from '../components/TopButton.svelte'
  import LightGroupDialog from '../dialogs/LightGroupDialog.svelte'
  import OfflineDialog from '../dialogs/OfflineDialog.svelte'
  import { app, logout, reset, save } from '../lib/store.svelte.js'
  import HomeScreen from './HomeScreen.svelte'
  import LightsScreen from './LightsScreen.svelte'
  import ScheduleScreen from './ScheduleScreen.svelte'

  const items = [
    { name: 'Home', icon: 'home' },
    { name: 'Lights', icon: 'lights' },
    { name: 'Schedule', icon: 'schedule' }
  ]

  let pager
  let page = $state(0)
  let dialogGroup = $state(null)

  const scrollToPage = (index) => pager.scrollTo({ left: index * pager.clientWidth, behavior: 'smooth' })
</script>

<div class="scaffold">
  <header>
    <TopButton icon="logout" label="Log out" onclick={logout} />
    <div class={['actions', page === 1 && 'visible']}>
      <TopButton icon="add" label="Add light group" onclick={() => (dialogGroup = { id: -1 })} />
      <TopButton icon="reset" label="Reset settings" onclick={reset} />
      <TopButton icon="save" label="Save settings" onclick={save} />
    </div>
  </header>

  <main bind:this={pager} onscroll={() => (page = Math.round(pager.scrollLeft / pager.clientWidth))}>
    <section><HomeScreen /></section>
    <section><LightsScreen onedit={(group) => (dialogGroup = group)} /></section>
    <section><ScheduleScreen /></section>
  </main>

  <div class="navigation">
    <NavigationBar>
      {#each items as item, index (item.name)}
        <NavigationBarItem label={item.name} selected={page === index} onclick={() => scrollToPage(index)}>
          {#snippet icon()}
            <Icon name={item.icon} />
          {/snippet}
        </NavigationBarItem>
      {/each}
    </NavigationBar>
  </div>
</div>

{#if dialogGroup}
  <LightGroupDialog group={dialogGroup} onclose={() => (dialogGroup = null)} />
{/if}

{#if app.isServerOnline === false}
  <OfflineDialog />
{/if}

<style>
  .scaffold {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto minmax(0, 1fr) auto;
    height: 100dvh;
  }

  header {
    display: flex;
    justify-content: space-between;
    min-height: 48px;
    padding: max(env(safe-area-inset-top), 8px) 8px 0;
  }

  .actions {
    display: flex;
    visibility: hidden;
  }

  .actions.visible {
    visibility: visible;
  }

  main {
    display: flex;
    overflow-x: auto;
    overflow-y: hidden;
    overscroll-behavior-x: contain;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
  }

  section {
    flex: 0 0 100%;
    min-width: 0;
    height: 100%;
    scroll-snap-align: start;
    scroll-snap-stop: always;
  }

  @media (min-width: 1000px) {
    header {
      grid-area: 1 / 1;
      z-index: 1;
      pointer-events: none;
      padding-top: 8px;
    }

    header :global(button) {
      pointer-events: auto;
    }

    .actions {
      visibility: visible;
    }

    main {
      grid-area: 1 / 1 / 3 / 2;
      justify-content: space-evenly;
      overflow: hidden;
    }

    section:nth-child(1) {
      flex-basis: 251px;
    }

    section:nth-child(2) {
      flex-basis: clamp(280px, 26vw, 368px);
    }

    section:nth-child(3) {
      flex-basis: 281.6px;
    }

    section:not(:nth-child(2)) {
      box-sizing: border-box;
      align-self: center;
      max-height: 876px;
      padding-top: 56px;
      translate: 0 -8px;
    }

    section:nth-child(2) {
      order: -1;
    }

    .navigation {
      display: none;
    }
  }
</style>
