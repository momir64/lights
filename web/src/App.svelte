<script>
  import { onMount } from 'svelte'
  import { app, login, refresh, resume } from './lib/store.svelte.js'
  import LoginScreen from './screens/LoginScreen.svelte'
  import MainScreen from './screens/MainScreen.svelte'

  onMount(async () => {
    await login()
    if (app.isLoggedIn && performance.getEntriesByType('navigation')[0]?.type === 'reload') refresh()
  })

  function onkeydown(event) {
    const command = event.ctrlKey || event.metaKey
    const reloadKey = event.code === 'F5' ? !command : command && event.code === 'KeyR'
    if (!reloadKey || event.shiftKey || !app.isLoggedIn) return
    event.preventDefault()
    if (!app.isRefreshing) refresh()
  }
</script>

<svelte:window {onkeydown} />
<svelte:document onvisibilitychange={resume} />

{#if app.isLoggedIn === true}
  <MainScreen />
{:else if app.isLoggedIn === false}
  <LoginScreen />
{/if}

{#if app.toast}
  <div class="toast" role="status" popover="manual" {@attach (element) => element.showPopover()}>{app.toast}</div>
{/if}

<style>
  .toast {
    inset: auto 0 96px;
    width: fit-content;
    max-width: calc(100vw - 48px);
    margin: 0 auto;
    padding: 12px 24px;
    border: 0;
    border-radius: 24px;
    background: #303030;
    color: #fff;
    font-size: 14px;
    line-height: 20px;
  }
</style>
