<script>
  import { Dialog } from 'noph-ui'
  import { ping } from '../lib/store.svelte.js'
</script>

<Dialog open closedby="none" style="--np-dialog-container-shape: 14px">
  <div tabindex="-1" autofocus>
    <h2>Server is unreachable</h2>
    <p>We were unable to reach the server, please try again later.</p>
    <div class="buttons">
      <button type="button" onclick={() => ping(true)}>Retry</button>
    </div>
  </div>
</Dialog>

<style>
  div {
    outline: none;
  }

  h2 {
    margin: 0 0 16px;
    font-size: 24px;
    font-weight: 400;
    line-height: 32px;
  }

  p {
    margin: 0 0 30px;
    color: var(--outline);
    font-size: 18px;
  }

  .buttons {
    display: flex;
    justify-content: flex-end;
  }

  button {
    width: 96px;
    height: 42px;
    border: 0;
    border-radius: 6.72px;
    background: var(--accent);
    color: var(--card);
    font: 500 14px/20px Roboto, sans-serif;
    letter-spacing: 0.1px;
    cursor: pointer;
  }
</style>
