<script setup>
import { computed } from 'vue'
import { useI18n } from '../i18n'
import { CONTENT } from '../data/content'
import { availability } from '../composables/availability'
import RotatingSeal from './RotatingSeal.vue'
import ExperienceSection from './ExperienceSection.vue'
import VelocityMarquee from './VelocityMarquee.vue'
import LensReveal from './LensReveal.vue'

const emit = defineEmits(['open:chat'])
const { locale, t } = useI18n()

const availInfo = computed(() => {
  return availability(CONTENT.client.availabilityDate, t, locale.value)
})
</script>

<template>
  <div class="site-view" role="main">
    <!-- HERO SECTION (DARK: #0a0a0a) -->
    <section class="section-hero" id="hero" aria-labelledby="hero-title">
      <div class="hero-container">
        <!-- Top bar with availability and rotating seal -->
        <div class="hero-top-row">
          <div class="availability-badge" v-if="availInfo" v-reveal>
            <span class="avail-dot" :class="{ 'is-now': availInfo.now }"></span>
            <span class="avail-label">{{ availInfo.label }}</span>
          </div>

          <div class="hero-seal-wrapper" v-reveal="100">
            <RotatingSeal :size="110" />
          </div>
        </div>

        <!-- Main Display Headline with emphasized keywords -->
        <div class="hero-main-content">
          <span class="hero-eyebrow" v-reveal="150">
            {{ CONTENT.client.role }} — {{ CONTENT.client.company }}
          </span>

          <h1 id="hero-title" class="hero-headline" v-split.load v-proximity>
            Architecting <span class="text-accent">resilient digital systems</span> and high-throughput enterprise platforms from <span class="text-accent">India to the UK</span>.
          </h1>

          <p class="hero-tagline" v-reveal="250">
            {{ CONTENT.client.tagline }}
          </p>

          <div class="hero-actions" v-reveal="350">
            <a href="#capabilities" class="btn btn-primary fill">
              <span>EXPLORE CAPABILITIES</span>
            </a>
            <button class="btn btn-secondary fill" @click="emit('open:chat')">
              <span>INITIATE STRATEGIC DIALOGUE</span>
            </button>
          </div>
        </div>

        <!-- Floating Portrait Cutout Preview in Hero -->
        <div class="hero-portrait-card" v-reveal="400">
          <div class="portrait-frame">
            <img
              :src="CONTENT.client.portrait"
              :alt="CONTENT.client.name"
              class="portrait-img"
              width="480"
              height="480"
              loading="eager"
            />
          </div>
          <div class="portrait-caption">
            <span class="caption-name">{{ CONTENT.client.name }}</span>
            <span class="caption-role">Thrissur & Newcastle</span>
          </div>
        </div>
      </div>
    </section>

    <!-- HIGH-VELOCITY SKEWING MARQUEE 1 -->
    <VelocityMarquee />

    <!-- INTERACTIVE LENS REVEAL SHOWCASE BANNER -->
    <section class="section-lens-spotlight" aria-label="Interactive Architecture Spotlight">
      <div class="content-container">
        <LensReveal :max-radius="170">
          <template #base>
            <div class="lens-card-base">
              <span class="lens-tag">HOVER SPOTLIGHT LENS</span>
              <h2 class="lens-title">PRECISION INFRASTRUCTURE AT SCALE</h2>
              <p class="lens-lead">
                Move cursor over the canvas to activate the circular inspection lens and pack 3D background particles.
              </p>
              <div class="lens-indicators">
                <span>[ 01 ] DISTRIBUTED FAULT ISOLATION</span>
                <span>[ 02 ] TELEMETRY FABRIC</span>
                <span>[ 03 ] CROSS-BORDER VELOCITY</span>
              </div>
            </div>
          </template>
          <template #revealed>
            <div class="lens-card-revealed">
              <span class="lens-tag-gold">★ REVEALED ARCHITECTURE BLUEPRINT ★</span>
              <h2 class="lens-title-gold">ZERO-DOWNTIME MISSION CRITICAL CORE</h2>
              <p class="lens-lead-gold">
                Gravity Innovative Solutions coordinates active real-time pipelines between Thrissur and Newcastle with automated SLA governance.
              </p>
              <div class="lens-indicators-gold">
                <span>✓ 99.98% VERIFIED UPTIME</span>
                <span>✓ MULTI-REGION SYNCHRONY</span>
                <span>✓ BOARD-LEVEL ADVISORY</span>
              </div>
            </div>
          </template>
        </LensReveal>
      </div>
    </section>

    <!-- CAPABILITIES SECTION (LIGHT CREAM: #f4f3ef, FG: #0a0a0a) -->
    <section class="section-light section-capabilities" id="capabilities" aria-labelledby="cap-title">
      <div class="content-container">
        <div class="section-header" v-reveal>
          <span class="section-tag-light">{{ t('sections.what_we_do_label') }}</span>
          <h2 id="cap-title" class="section-title-light">
            {{ t('sections.what_we_do_title') }}
          </h2>
        </div>

        <div class="capabilities-grid">
          <article
            v-for="(cap, i) in CONTENT.capabilities"
            :key="cap.num"
            class="capability-card"
            v-reveal="i * 120"
          >
            <div class="cap-num">{{ cap.num }}</div>
            <h3 class="cap-title">{{ cap.title }}</h3>
            <p class="cap-summary">{{ cap.summary }}</p>
            <div class="cap-keywords">
              <span v-for="kw in cap.keywords" :key="kw" class="kw-tag">{{ kw }}</span>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- EXPERIENCE SECTION (DARK: #141414) -->
    <ExperienceSection />

    <!-- SCALE & IMPACT METRICS SECTION (LIGHT CREAM: #f4f3ef) -->
    <section class="section-light section-metrics" id="metrics" aria-labelledby="metrics-title">
      <div class="content-container">
        <div class="section-header" v-reveal>
          <span class="section-tag-light">{{ t('sections.metrics_label') }}</span>
          <h2 id="metrics-title" class="section-title-light">
            {{ t('sections.metrics_title') }}
          </h2>
        </div>

        <div class="stats-grid">
          <div
            v-for="(stat, idx) in CONTENT.stats"
            :key="stat.label"
            class="stat-box"
            v-reveal="idx * 100"
          >
            <div class="stat-number-row">
              <span class="stat-num">{{ stat.number }}</span>
              <span class="stat-unit">{{ stat.unit }}</span>
            </div>
            <div class="stat-label">{{ stat.label }}</div>
            <div class="stat-sub">{{ stat.sub }}</div>
          </div>
        </div>
      </div>
    </section>

    <!-- HIGH-VELOCITY SKEWING MARQUEE 2 -->
    <VelocityMarquee />

    <!-- GLOBAL CORRIDORS SECTION (DARK: #0a0a0a) -->
    <section class="section-dark section-offices" id="offices" aria-labelledby="offices-title">
      <div class="content-container">
        <div class="section-header" v-reveal>
          <span class="section-tag">{{ t('sections.offices_label') }}</span>
          <h2 id="offices-title" class="section-title">
            {{ t('sections.offices_title') }}
          </h2>
        </div>

        <div class="offices-grid">
          <div
            v-for="(office, oIdx) in CONTENT.offices"
            :key="office.city"
            class="office-card"
            v-reveal="oIdx * 150"
          >
            <div class="office-coords">{{ office.coordinates }}</div>
            <h3 class="office-city">{{ office.city }}, <span class="text-accent">{{ office.country }}</span></h3>
            <p class="office-role">{{ office.role }}</p>
            <div class="office-indicator">
              <span class="pulse-dot"></span>
              <span>ACTIVE ENGINEERING NODE</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- CONTACT & ADVISORY (DARK: #141414) -->
    <section class="section-contact" id="contact" aria-labelledby="contact-title">
      <div class="content-container">
        <div class="contact-box" v-reveal>
          <span class="section-tag">{{ t('sections.contact_label') }}</span>
          <h2 id="contact-title" class="contact-title">
            Let’s construct systems that <span class="text-accent">endure</span>.
          </h2>
          <p class="contact-desc">
            Direct executive inquiry for board advisory, large-scale enterprise modernization, or strategic engineering partnerships.
          </p>

          <div class="contact-methods">
            <a :href="`mailto:${CONTENT.client.email}`" class="contact-email-link fill">
              <span class="link-label">PRIMARY INBOX</span>
              <span class="link-val">{{ CONTENT.client.email }}</span>
            </a>

            <a :href="CONTENT.client.website" target="_blank" rel="noopener noreferrer" class="contact-email-link fill">
              <span class="link-label">OFFICIAL WEBSITE</span>
              <span class="link-val">{{ CONTENT.client.displayDomain }}</span>
            </a>
          </div>

          <div class="social-links-row">
            <a
              v-for="s in CONTENT.socials"
              :key="s.name"
              :href="s.url"
              target="_blank"
              rel="noopener noreferrer"
              class="social-pill"
            >
              {{ s.name }} ↗
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- FOOTER -->
    <footer class="site-footer">
      <div class="footer-inner">
        <div class="footer-copy">
          {{ t('footer.copyright') }}
        </div>
        <div class="footer-brand">
          {{ t('footer.tagline') }}
        </div>
        <a href="#hero" class="back-to-top">
          ↑ {{ t('footer.back_to_top') }}
        </a>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.site-view {
  width: 100%;
  overflow-x: hidden;
}

/* SECTION BASE TOKENS */
.section-light {
  background-color: var(--bg-light);
  color: var(--fg-light);
  padding: 130px 32px;
}

.section-dark {
  background-color: var(--bg-dark);
  color: var(--fg-dark);
  padding: 130px 32px;
}

.content-container {
  max-width: 1200px;
  margin: 0 auto;
}

.section-header {
  margin-bottom: 64px;
}

.section-tag {
  display: block;
  font-family: var(--font-mono);
  font-size: 11.5px;
  letter-spacing: 0.16em;
  color: var(--accent);
  margin-bottom: 16px;
  text-transform: uppercase;
}

.section-tag-light {
  display: block;
  font-family: var(--font-mono);
  font-size: 11.5px;
  letter-spacing: 0.16em;
  color: #8c6843;
  margin-bottom: 16px;
  text-transform: uppercase;
  font-weight: 600;
}

.section-title {
  font-size: clamp(2.2rem, 4.5vw, 3.6rem);
  font-weight: 800;
  letter-spacing: -0.025em;
  line-height: 1.12;
  max-width: 860px;
}

.section-title-light {
  font-size: clamp(2.2rem, 4.5vw, 3.6rem);
  font-weight: 800;
  letter-spacing: -0.025em;
  line-height: 1.12;
  max-width: 860px;
  color: #0a0a0a;
}

.text-accent {
  color: var(--accent);
}

/* HERO SECTION */
.section-hero {
  min-height: 100vh;
  padding: 140px 32px 100px;
  display: flex;
  align-items: center;
  position: relative;
  background-color: var(--bg-dark);
}

.hero-container {
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: 48px;
  align-items: center;
}

.hero-top-row {
  grid-column: 1 / -1;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.availability-badge {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.12);
  padding: 8px 16px;
  border-radius: 999px;
  font-family: var(--font-mono);
  font-size: 11.5px;
  letter-spacing: 0.08em;
}

.avail-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #f59e0b;
}

.avail-dot.is-now {
  background: #10b981;
  box-shadow: 0 0 10px #10b981;
}

.hero-eyebrow {
  display: block;
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.16em;
  color: var(--accent);
  margin-bottom: 20px;
}

.hero-headline {
  font-size: clamp(2.4rem, 4.8vw, 4.2rem);
  font-weight: 800;
  line-height: 1.1;
  letter-spacing: -0.03em;
  margin-bottom: 24px;
  color: #fff;
}

.hero-tagline {
  font-size: 18px;
  line-height: 1.6;
  color: rgba(244, 243, 239, 0.75);
  max-width: 660px;
  margin-bottom: 36px;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.btn {
  padding: 16px 30px;
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.1em;
  font-weight: 700;
  text-transform: uppercase;
  border-radius: 4px;
  cursor: pointer;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s cubic-bezier(0.2, 0.7, 0.2, 1);
}

.btn-primary {
  background: var(--accent);
  color: #0a0a0a;
  border: 1px solid var(--accent);
}

.btn-secondary {
  background: transparent;
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.hero-portrait-card {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.portrait-frame {
  width: 100%;
  max-width: 380px;
  aspect-ratio: 1;
  border-radius: 12px;
  background: radial-gradient(circle at 50% 40%, rgba(212, 163, 115, 0.12) 0%, rgba(20, 20, 20, 0.6) 80%);
  border: 1px solid rgba(255, 255, 255, 0.12);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.5);
}

.portrait-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: translateY(12px) scale(1.04);
}

.portrait-caption {
  margin-top: 14px;
  display: flex;
  gap: 8px;
  align-items: center;
  font-family: var(--font-mono);
  font-size: 11px;
}

.caption-name {
  font-weight: 700;
  color: #fff;
}

.caption-role {
  color: var(--accent);
}

/* LENS SPOTLIGHT SECTION */
.section-lens-spotlight {
  padding: 60px 32px;
  background-color: #0d0d0d;
  border-top: 1px solid var(--border-dark);
  border-bottom: 1px solid var(--border-dark);
}

.lens-card-base,
.lens-card-revealed {
  padding: 56px 48px;
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.lens-card-base {
  background: #111111;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.lens-card-revealed {
  background: #181510;
  border: 1px solid var(--accent);
}

.lens-tag {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.15em;
  color: rgba(255, 255, 255, 0.5);
}

.lens-tag-gold {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.15em;
  color: var(--accent);
  font-weight: 700;
}

.lens-title {
  font-size: clamp(1.8rem, 3.2vw, 2.6rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  color: #f4f3ef;
}

.lens-title-gold {
  font-size: clamp(1.8rem, 3.2vw, 2.6rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--accent);
}

.lens-lead {
  font-size: 16px;
  color: rgba(244, 243, 239, 0.65);
  max-width: 680px;
  line-height: 1.6;
}

.lens-lead-gold {
  font-size: 16px;
  color: #f4f3ef;
  max-width: 680px;
  line-height: 1.6;
}

.lens-indicators,
.lens-indicators-gold {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  font-family: var(--font-mono);
  font-size: 11.5px;
  letter-spacing: 0.08em;
  margin-top: 12px;
}

.lens-indicators {
  color: rgba(255, 255, 255, 0.4);
}

.lens-indicators-gold {
  color: var(--accent);
  font-weight: 600;
}

/* CAPABILITIES */
.capabilities-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 24px;
}

.capability-card {
  background: #ffffff;
  border: 1px solid var(--border-light);
  border-radius: 8px;
  padding: 36px 28px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.03);
  transition: transform 0.2s cubic-bezier(0.2, 0.7, 0.2, 1), box-shadow 0.2s;
}

.capability-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 16px 36px rgba(0, 0, 0, 0.08);
}

.cap-num {
  font-family: var(--font-mono);
  font-size: 14px;
  font-weight: 700;
  color: #8c6843;
  margin-bottom: 20px;
}

.cap-title {
  font-size: 21px;
  font-weight: 700;
  line-height: 1.25;
  margin-bottom: 14px;
  color: #0a0a0a;
}

.cap-summary {
  font-size: 15px;
  line-height: 1.6;
  color: #4a4a4a;
  margin-bottom: 24px;
}

.cap-keywords {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.kw-tag {
  font-family: var(--font-mono);
  font-size: 10.5px;
  background: #eae7df;
  padding: 4px 8px;
  border-radius: 4px;
  color: #2a2a2a;
}

/* STATS GRID */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 28px;
}

.stat-box {
  background: #ffffff;
  border: 1px solid var(--border-light);
  border-radius: 8px;
  padding: 36px 28px;
}

.stat-number-row {
  display: flex;
  align-items: baseline;
  gap: 6px;
  margin-bottom: 12px;
}

.stat-num {
  font-size: clamp(3.2rem, 5.5vw, 4.8rem);
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.04em;
  color: #0a0a0a;
}

.stat-unit {
  font-family: var(--font-mono);
  font-size: 14px;
  font-weight: 700;
  color: #8c6843;
}

.stat-label {
  font-size: 16px;
  font-weight: 700;
  margin-bottom: 8px;
  color: #1a1a1a;
}

.stat-sub {
  font-size: 13.5px;
  line-height: 1.5;
  color: #666;
}

/* OFFICES */
.offices-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 28px;
}

.office-card {
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid var(--border-dark);
  border-radius: 8px;
  padding: 36px 32px;
}

.office-coords {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.12em;
  color: rgba(255, 255, 255, 0.4);
  margin-bottom: 12px;
}

.office-city {
  font-size: 26px;
  font-weight: 700;
  margin-bottom: 10px;
  color: #fff;
}

.office-role {
  font-size: 15px;
  color: rgba(244, 243, 239, 0.7);
  margin-bottom: 24px;
}

.office-indicator {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: var(--font-mono);
  font-size: 10.5px;
  letter-spacing: 0.1em;
  color: var(--accent);
}

.pulse-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 8px var(--accent);
}

/* CONTACT */
.section-contact {
  background-color: var(--surface-dark);
  padding: 140px 32px;
  border-top: 1px solid var(--border-dark);
}

.contact-box {
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid var(--border-dark);
  border-radius: 12px;
  padding: 64px 48px;
  max-width: 900px;
  margin: 0 auto;
}

.contact-title {
  font-size: clamp(2.2rem, 4vw, 3.4rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  margin-bottom: 16px;
}

.contact-desc {
  font-size: 17px;
  line-height: 1.6;
  color: rgba(244, 243, 239, 0.7);
  margin-bottom: 40px;
  max-width: 640px;
}

.contact-methods {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 40px;
}

.contact-email-link {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--border-dark);
  padding: 24px 20px;
  border-radius: 6px;
  text-decoration: none;
  display: flex;
  flex-direction: column;
  gap: 6px;
  transition: border-color 0.2s, transform 0.2s;
}

.contact-email-link:hover {
  border-color: var(--accent);
  transform: translateY(-2px);
}

.link-label {
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.14em;
  color: var(--accent);
}

.link-val {
  font-size: 16px;
  font-weight: 600;
  color: #fff;
}

.social-links-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.social-pill {
  font-family: var(--font-mono);
  font-size: 12px;
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: rgba(244, 243, 239, 0.85);
  text-decoration: none;
  border-radius: 999px;
  transition: all 0.2s;
}

.social-pill:hover {
  background: var(--accent);
  color: #0a0a0a;
  border-color: var(--accent);
}

/* FOOTER */
.site-footer {
  padding: 40px 32px 110px;
  background-color: var(--bg-dark);
  border-top: 1px solid var(--border-dark);
}

.footer-inner {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  font-family: var(--font-mono);
  font-size: 12px;
  color: rgba(255, 255, 255, 0.4);
}

.back-to-top {
  color: var(--accent);
  text-decoration: none;
  transition: opacity 0.2s;
}

.back-to-top:hover {
  opacity: 0.8;
}

@media (max-width: 900px) {
  .hero-container {
    grid-template-columns: 1fr;
  }
  .hero-portrait-card {
    max-width: 320px;
    margin: 0 auto;
  }
  .lens-card-base,
  .lens-card-revealed {
    padding: 36px 24px;
  }
  .contact-box {
    padding: 36px 24px;
  }
}
</style>
