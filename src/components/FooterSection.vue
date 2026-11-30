<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { CONTENT } from '../data/content'

const istTime = ref('')
const footerNameStageRef = ref(null)
let timerId = null

function updateLocalTime() {
  try {
    const formatted = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).format(new Date())
    istTime.value = `${formatted} IST`
  } catch {
    istTime.value = 'IST (UTC+5:30)'
  }
}

onMounted(() => {
  updateLocalTime()
  timerId = setInterval(updateLocalTime, 30000)
})

onUnmounted(() => {
  if (timerId) clearInterval(timerId)
})
</script>

<template>
  <footer class="footer-section" aria-label="Footer and Direct Contact">
    <!-- A. Top Row: 3-Step Process + Circular Start a Project CTA -->
    <div class="footer-top-row">
      <div class="steps-grid">
        <div
          v-for="(step, idx) in CONTENT.contact.steps"
          :key="step.num"
          class="step-card"
        >
          <div class="step-hairline">
            <span class="step-dot" :class="{ 'is-primary': idx === 0 }" aria-hidden="true"></span>
          </div>
          <div class="step-num">{{ step.num }}</div>
          <div class="step-title">{{ step.title }}</div>
          <div class="step-sub">{{ step.sub }}</div>
        </div>
      </div>

      <a
        :href="'mailto:' + CONTENT.contact.email + '?subject=Project%20Inquiry'"
        class="cta-circle"
        aria-label="Start a project via email"
      >
        <span>Start a<br />project →</span>
      </a>
    </div>

    <!-- B. Middle Row: Email & Phone Pill Buttons -->
    <div class="footer-pills-row">
      <a
        :href="'mailto:' + CONTENT.contact.email"
        v-fill
        class="contact-pill"
      >
        {{ CONTENT.contact.email }}
      </a>
      <a
        :href="'tel:' + CONTENT.contact.phoneHref"
        v-fill
        class="contact-pill"
      >
        {{ CONTENT.contact.phone }}
      </a>
    </div>

    <!-- Dedicated Particle Name Stage -->
    <div id="footer-name-stage" ref="footerNameStageRef" class="footer-name-stage" aria-hidden="true"></div>

    <!-- C. Bottom Row: Clean 4-Column Footer Metadata (NO award column) -->
    <div class="footer-meta-grid">
      <div class="meta-col">
        <div class="meta-heading">VERSION</div>
        <div class="meta-value">2026 © Edition</div>
      </div>

      <div class="meta-col">
        <div class="meta-heading">LOCAL TIME</div>
        <div class="meta-value">{{ istTime }}</div>
      </div>

      <div class="meta-col">
        <div class="meta-heading">CORRIDORS</div>
        <div class="meta-value">Thrissur, IN · Newcastle, UK</div>
      </div>

      <div class="meta-col">
        <div class="meta-heading">SOCIALS</div>
        <div class="meta-links">
          <a
            v-for="social in CONTENT.contact.socials"
            :key="social.label"
            :href="social.url"
            target="_blank"
            rel="noopener noreferrer"
            class="footer-social-link"
          >
            {{ social.label }}
          </a>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer-section {
  position: relative;
  width: 100%;
  background: #0a0a0a;
  color: #f2efe8;
  padding: clamp(64px, 10vh, 110px) clamp(24px, 4.5vw, 64px) 104px;
  box-sizing: border-box;
}

/* A. Top Row: 3-Step Process + Circular CTA */
.footer-top-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: clamp(32px, 5vw, 72px);
  align-items: center;
  margin-bottom: 48px;
}

.steps-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(20px, 3vw, 40px);
}

.step-card {
  display: flex;
  flex-direction: column;
}

.step-hairline {
  position: relative;
  height: 1px;
  background: rgba(242, 239, 232, 0.16);
  margin-bottom: 18px;
}

.step-dot {
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: rgba(242, 239, 232, 0.35);
}

.step-dot.is-primary {
  background: #d4a373;
}

.step-num {
  font-size: 11px;
  font-weight: 500;
  color: rgba(242, 239, 232, 0.48);
  margin-bottom: 8px;
}

.step-title {
  font-size: 15px;
  font-weight: 600;
  color: #f2efe8;
  margin-bottom: 4px;
}

.step-sub {
  font-size: 12.5px;
  line-height: 1.45;
  color: rgba(242, 239, 232, 0.52);
}

.cta-circle {
  width: 148px;
  height: 148px;
  border-radius: 50%;
  background: #d4a373;
  color: #0a0a0a;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  font-size: 13.5px;
  font-weight: 600;
  line-height: 1.25;
  text-decoration: none;
  flex-shrink: 0;
  transition: transform 0.3s ease;
}

.cta-circle:hover {
  transform: scale(1.05);
}

/* B. Middle Row: Email & Phone Pill Buttons */
.footer-pills-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
  margin-bottom: 0;
}

.footer-name-stage {
  width: 100%;
  height: clamp(140px, 20vh, 210px);
  margin: clamp(24px, 4vh, 40px) 0;
  pointer-events: none;
}

.contact-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 15px 30px;
  border-radius: 999px;
  border: 1px solid rgba(242, 239, 232, 0.18);
  background: rgba(255, 255, 255, 0.02);
  color: #f2efe8;
  font-size: 13.5px;
  font-weight: 400;
  letter-spacing: 0.01em;
  text-decoration: none;
  --fill-bg: #f2efe8;
  --fill-fg: #0a0a0a;
}

/* C. Bottom Row: 4-Column Footer Metadata */
.footer-meta-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 24px;
  padding-top: 28px;
  border-top: 1px solid rgba(242, 239, 232, 0.1);
}

.meta-heading {
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(242, 239, 232, 0.45);
  margin-bottom: 10px;
}

.meta-value {
  font-size: 13px;
  color: #f2efe8;
}

.meta-links {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.footer-social-link {
  font-size: 13px;
  color: #f2efe8;
  text-decoration: none;
  transition: opacity 0.2s ease;
}

.footer-social-link:hover {
  opacity: 0.68;
}

@media (max-width: 900px) {
  .footer-section {
    padding: 56px 20px 104px;
  }

  .footer-top-row {
    grid-template-columns: 1fr;
    gap: 28px;
    margin-bottom: 36px;
  }

  .steps-grid {
    grid-template-columns: 1fr;
  }

  .cta-circle {
    width: 120px;
    height: 120px;
    font-size: 12.5px;
  }

  .footer-pills-row {
    gap: 12px;
  }

  .contact-pill {
    width: 100%;
    padding: 14px 20px;
    font-size: 13px;
  }

  .footer-name-stage {
    height: 110px;
    margin: 20px 0;
  }

  .footer-meta-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
