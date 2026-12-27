<script>
  import { IconButton, TextField } from 'noph-ui'
  import Icon from '../components/Icon.svelte'
  import { login } from '../lib/store.svelte.js'

  let password = $state('')
  let show = $state(false)

  function submit(event) {
    event.preventDefault()
    if (password) login(password)
  }
</script>

<form onsubmit={submit}>
  <input type="text" name="username" autocomplete="username" value="lights" hidden readonly />
  <TextField
    bind:value={password}
    label="Password"
    type={show ? 'text' : 'password'}
    name="password"
    autocomplete="current-password"
    style="width: 100%"
  >
    {#snippet end()}
      <IconButton type="button" aria-label={show ? 'Hide password' : 'Show password'} onclick={() => (show = !show)}>
        <Icon name={show ? 'visibility_off' : 'visibility'} />
      </IconButton>
    {/snippet}
  </TextField>
  <button class="submit" type="submit" disabled={!password}>Login</button>
</form>

<style>
  form {
    display: flex;
    flex-direction: column;
    justify-content: center;
    width: 280px;
    height: 100%;
    margin: 0 auto;
  }

  .submit {
    height: 48px;
    margin-top: 24px;
    border: 0;
    border-radius: 7.68px;
    background: var(--accent);
    color: #000;
    font: 500 14px/20px Roboto, sans-serif;
    letter-spacing: 0.1px;
    cursor: pointer;
  }

  .submit:disabled {
    background: var(--button);
    color: #fff;
    cursor: default;
  }
</style>
