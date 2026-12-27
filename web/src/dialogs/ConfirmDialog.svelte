<script>
  import { Dialog } from 'noph-ui'

  let { ondismiss, onconfirm } = $props()
</script>

<Dialog open onclose={ondismiss} style="--np-dialog-container-shape: 14px">
  <div tabindex="-1" autofocus>
    <h2>Removal confirmation</h2>
    <p>Are you sure you want to delete this light group?</p>
    <div class="buttons">
      <button type="button" class="cancel" onclick={ondismiss}>Cancel</button>
      <button type="button" class="confirm" onclick={onconfirm}>Delete</button>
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
    gap: 10px;
  }

  button {
    width: 96px;
    height: 42px;
    border: 0;
    border-radius: 6.72px;
    font: 500 14px/20px Roboto, sans-serif;
    letter-spacing: 0.1px;
    cursor: pointer;
  }

  .cancel {
    background: var(--button);
    color: #fff;
  }

  .confirm {
    background: var(--accent);
    color: var(--card);
  }
</style>
