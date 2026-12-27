import '@fontsource/roboto/400.css'
import '@fontsource/roboto/500.css'
import 'noph-ui/defaultTheme'
import './app.css'
import { mount } from 'svelte'
import App from './App.svelte'

mount(App, { target: document.getElementById('app') })
