<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useLenis } from './composables/useLenis'
import { preloaderState, startPreloader, cleanupPreloader } from './composables/usePreloader'
import Preloader from './components/Preloader.vue'
import TopNav from './components/TopNav.vue'
import HeroSection from './components/HeroSection.vue'
import AboutSection from './components/AboutSection.vue'
import WhatIDoSection from './components/WhatIDoSection.vue'
import ExperienceSection from './components/ExperienceSection.vue'
import DigestSection from './components/DigestSection.vue'
import ContactSection from './components/ContactSection.vue'
import FooterSection from './components/FooterSection.vue'
import ParticleMorph from './components/ParticleMorph.vue'
import CustomCursor from './components/CustomCursor.vue'
import FloatingDock from './components/FloatingDock.vue'
import DiagnosticsHUD from './components/DiagnosticsHUD.vue'
import ContactChat from './components/ContactChat.vue'

const { initLenis } = useLenis()

const currentMode = ref('site')
const showDiagnostics = ref(false)
const showChatModal = ref(false)

function setMode(mode) {
  currentMode.value = mode
  const url = new URL(window.location)
  url.searchParams.set('v', mode)
  window.history.replaceState({}, '', url)
}

onMounted(() => {
  initLenis()
  startPreloader()

  const params = new URLSearchParams(window.location.search)
  const v = params.get('v')
  if (v === 'story') {
    currentMode.value = 'story'
  } else {
    currentMode.value = 'site'
  }
})

onUnmounted(() => {
  cleanupPreloader()
})
</script>

<template>
  <div class="app-root" :class="{ 'mode-story': currentMode === 'story' }">
    <!-- Native Particle Coalescence + Amber Hairline Preloader -->
    <Preloader v-if="!preloaderState.isUnmounted" />

    <!-- Accessibility Skip Link -->
    <a href="#hero" class="skip-link">Skip to main content</a>

    <!-- Custom Cursor (Desktop hover: hover only) -->
    <CustomCursor />

    <!-- Top Navigation Bar (Fixed z-index: 40) -->
    <TopNav @open:contact="showChatModal = true" />

    <!-- High-Definition Halftone Particle Portrait Canvas (Fixed z-index: 0, dynamic z-index: 12 on hover lens) -->
    <ParticleMorph />

    <!-- Main Foreground Content (Relative z-index: 10) -->
    <main id="main-content">
      <!-- Section 01: Hero -->
      <HeroSection @open:contact="showChatModal = true" />

      <!-- Section 02: About (Warm Cream #f2efe8 Surface) -->
      <AboutSection />

      <!-- Section 03: What I Do -->
      <WhatIDoSection />

      <!-- Section 04: Experience & History (Dark #0a0a0a Surface) -->
      <ExperienceSection />

      <!-- Section 04 / Editorial Briefings: Digest (Warm Cream #f2efe8 Surface) -->
      <DigestSection />

      <!-- Section 05: Contact (Warm Cream #f2efe8 Surface) -->
      <ContactSection />

      <!-- Closing Footer (Dark #0a0a0a Surface) -->
      <FooterSection />
    </main>

    <!-- Bottom-Center Floating Dock (Fixed z-index: 50) -->
    <FloatingDock
      :current-mode="currentMode"
      :show-diagnostics="showDiagnostics"
      @update:mode="setMode"
      @toggle:diagnostics="showDiagnostics = !showDiagnostics"
    />

    <!-- System Diagnostics HUD Overlay -->
    <DiagnosticsHUD
      :visible="showDiagnostics"
      :mode="currentMode"
      @close="showDiagnostics = false"
    />

    <!-- Strategic Advisory Chat Modal -->
    <ContactChat
      :visible="showChatModal"
      @close="showChatModal = false"
    />
  </div>
</template>

<style scoped>
.app-root {
  min-height: 100vh;
  min-height: 100svh;
  display: flex;
  flex-direction: column;
  background-color: var(--page-bg);
  color: var(--page-fg);
  position: relative;
  overflow-x: clip;
}

#main-content {
  position: relative;
  width: 100%;
}
</style>
