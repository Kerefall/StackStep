import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import '@fontsource-variable/golos-text'
import '@fontsource-variable/jetbrains-mono'
import './styles/base.css'
import './styles/learn.css'
import './styles/features.css'
import { rememberPage } from './lib/returnPath'
import { router } from './router'
import { watchErrors } from './api/report'
import { session } from './state/session'

watchErrors()
session.start()
rememberPage(router.state.location)
router.subscribe(s => { rememberPage(s.location) })
createRoot(document.getElementById('root')!).render(<StrictMode><RouterProvider router={router} /></StrictMode>)
