const SESSION_KEY = 'loggedIn'

export const app = $state({
  isLoggedIn: null,
  isServerOnline: null,
  isRefreshing: false,
  toast: null,
  config: {
    night_mode: false,
    all_off: false,
    brightness: 50,
    groups: [],
    schedule: { hour: 0, minute: 0, all_off: false, night_mode: false }
  }
})

let authenticated = false
let socket = null
let reconnectTimer
let toastTimer

export function toast(text) {
  clearTimeout(toastTimer)
  app.toast = text
  toastTimer = setTimeout(() => (app.toast = null), 2000)
}

const headerValue = (value) => btoa(String.fromCharCode(...new TextEncoder().encode(value)))

function connect() {
  if (socket || !authenticated) return
  const ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/api/subscribe`)
  socket = ws
  ws.onmessage = (event) => (app.config = JSON.parse(event.data))
  ws.onclose = () => {
    if (socket !== ws) return
    socket = null
    reconnectTimer = setTimeout(connect, 1000)
  }
}

function disconnect() {
  clearTimeout(reconnectTimer)
  const ws = socket
  socket = null
  ws?.close()
}

function offline() {
  app.isServerOnline = false
  app.isLoggedIn = localStorage.getItem(SESSION_KEY) !== null
}

async function request(method, path, body, candidate = null) {
  if (path !== 'ping') connect()
  try {
    const response = await fetch(`/api/${path}`, {
      method,
      headers: { 'x-lights': 'web', ...(candidate !== null && { auth: headerValue(candidate) }) },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(5000)
    })
    if (response.status === 401) {
      logout()
      if (path !== 'ping') toast('Session expired, log in again')
    }
    if (response.status === 429) toast('Too many attempts, try again later')
    if (response.status >= 500) offline()
    return response.status
  } catch {
    return null
  }
}

export async function ping(displayToast = false, candidate = null) {
  const status = await request('GET', 'ping', undefined, candidate)
  if (status === null) return null
  const unreachable = status >= 500
  app.isServerOnline = !unreachable
  if (displayToast && unreachable) toast('Failed to connect to the server')
  if (status === 429) return 'blocked'
  if (status === 401) return false
  return status >= 200 && status < 300 ? true : null
}

export async function login(input = null) {
  const savedSession = localStorage.getItem(SESSION_KEY) !== null
  if (input === null && !savedSession) {
    logout()
    return
  }
  const result = await ping(false, input)

  if (result === false) {
    if (input !== null) toast('Authentication failed, wrong password')
    return
  }
  if (result === true) localStorage.setItem(SESSION_KEY, 'true')
  else if (result === null) {
    if (!savedSession) toast('Failed to connect to the server')
    app.isServerOnline = false
  }
  authenticated = savedSession || result === true
  app.isLoggedIn = authenticated
  connect()
}

export function logout() {
  if (localStorage.getItem(SESSION_KEY) !== null) {
    fetch('/api/logout', { method: 'POST', headers: { 'x-lights': 'web' } }).catch(() => {})
  }
  localStorage.removeItem(SESSION_KEY)
  app.isServerOnline = true
  app.isLoggedIn = false
  authenticated = false
  disconnect()
}

export function resume() {
  if (document.visibilityState !== 'visible') return
  disconnect()
  connect()
}

export const on = (id, light) => request('GET', `on/${id}?light=${light}`)
export const off = (id, light) => request('GET', `off/${id}?light=${light}`)
export const deleteGroup = (id) => request('DELETE', `delete/${id}`)
export const reset = () => request('GET', 'reset')
export const setNightMode = (enabled) => request('GET', `mode/${enabled ? 'night' : 'day'}`)
export const setAllOff = (enabled) => request('GET', `all-off/${enabled ? 'on' : 'off'}`)
const update = (groups) => request('PUT', 'update', groups)

export async function save() {
  const status = await request('GET', 'save')
  if (status >= 200 && status < 300) toast('Configuration saved successfully')
}

export async function refresh() {
  app.isRefreshing = true
  await request('GET', 'refresh')
  app.isRefreshing = false
}

export function setBrightness(value) {
  app.config.brightness = value
  return request('GET', `brightness/${value.toFixed(2)}`)
}

export const setGroupBrightness = (id, brightness) =>
  update(app.config.groups.map((group) => (group.id === id ? { ...group, night: { ...group.night, brightness } } : group)))

export const updateGroup = (changed) => update(app.config.groups.map((group) => (group.id === changed.id ? changed : group)))

export const addGroup = (group) => update([...app.config.groups, group])

export function moveGroups(groups) {
  app.config.groups = groups
  return update(groups)
}

export const schedule = (hour, minute, allOff, nightMode) =>
  request('POST', 'schedule', { hour, minute, all_off: allOff, night_mode: nightMode })
