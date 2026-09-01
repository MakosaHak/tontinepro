import { useCallback, useEffect, useState } from 'react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export function isStandaloneMode() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  )
}

export function isIosDevice() {
  return (
    /iphone|ipad|ipod/i.test(navigator.userAgent) &&
    !(window as Window & { MSStream?: unknown }).MSStream
  )
}

export function usePwaInstall() {
  const [isInstalled, setIsInstalled] = useState(isStandaloneMode)
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [showIosGuide, setShowIosGuide] = useState(false)

  useEffect(() => {
    const onInstalled = () => {
      setIsInstalled(true)
      setDeferredPrompt(null)
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
    }

    const media = window.matchMedia('(display-mode: standalone)')
    const onDisplayMode = () => setIsInstalled(isStandaloneMode())

    window.addEventListener('appinstalled', onInstalled)
    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    media.addEventListener('change', onDisplayMode)

    return () => {
      window.removeEventListener('appinstalled', onInstalled)
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      media.removeEventListener('change', onDisplayMode)
    }
  }, [])

  const canInstall = !isInstalled && (!!deferredPrompt || isIosDevice())

  const install = useCallback(async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice
      if (outcome === 'accepted') setIsInstalled(true)
      setDeferredPrompt(null)
      return
    }
    if (isIosDevice()) setShowIosGuide(true)
  }, [deferredPrompt])

  return {
    isInstalled,
    canInstall,
    install,
    showIosGuide,
    closeIosGuide: () => setShowIosGuide(false),
    isIos: isIosDevice(),
  }
}
