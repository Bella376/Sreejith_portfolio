<script setup>
import { useI18n } from '../i18n'
import { CONTENT } from '../data/content'

const emit = defineEmits(['select'])
const { t } = useI18n()

function choose(mode) {
  emit('select', mode)
}
</script>

<template>
  <div class="entry-gate-overlay" role="dialog" aria-modal="true" aria-labelledby="gate-question">
    <div class="gate-content">
      <div class="gate-header">
        <span class="gate-meta">{{ CONTENT.client.name }} // {{ CONTENT.client.company }}</span>
        <h2 id="gate-question" class="gate-question">
          {{ t('gate.question') }}
        </h2>
      </div>

      <div class="gate-cards-grid">
        <!-- Option 1: Full Dossier -->
        <button
          class="gate-card fill"
          @click="choose('site')"
          aria-label="Choose Full Dossier"
        >
          <div class="card-tag">PATH 01 // OVERVIEW</div>
          <h3 class="card-title">{{ t('gate.site_title') }}</h3>
          <p class="card-desc">{{ t('gate.site_desc') }}</p>
          <div class="card-action">
            <span>{{ t('gate.enter_button') }}</span>
            <span class="action-arrow">→</span>
          </div>
        </button>

        <!-- Option 2: 3D Spatial Story -->
        <button
          class="gate-card gate-card-accent fill"
          @click="choose('story')"
          aria-label="Choose 3D Spatial Narrative"
        >
          <div class="card-tag">PATH 02 // 3D CANVAS</div>
          <h3 class="card-title">{{ t('gate.story_title') }}</h3>
          <p class="card-desc">{{ t('gate.story_desc') }}</p>
          <div class="card-action">
            <span>{{ t('gate.enter_button') }}</span>
            <span class="action-arrow">→</span>
          </div>
        </button>
      </div>

      <div class="gate-footer">
        <span class="offices-note">ENGINEERING CORRIDORS: THRISSUR (IN) ⇄ NEWCASTLE (UK)</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.entry-gate-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background-color: #0a0a0a;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.gate-content {
  max-width: 900px;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.gate-header {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.gate-meta {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.16em;
  color: var(--accent);
  text-transform: uppercase;
}

.gate-question {
  font-size: clamp(1.8rem, 3.8vw, 2.75rem);
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.02em;
  color: #f4f3ef;
}

.gate-cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
}

.gate-card {
  text-align: left;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 8px;
  padding: 36px 30px;
  color: #f4f3ef;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 230px;
  transition: border-color 0.3s, transform 0.2s cubic-bezier(0.2, 0.7, 0.2, 1);
}

.gate-card:hover {
  border-color: var(--accent);
  transform: translateY(-3px);
}

.gate-card-accent {
  border-color: rgba(212, 163, 115, 0.3);
  background: rgba(212, 163, 115, 0.04);
}

.card-tag {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.14em;
  opacity: 0.6;
  margin-bottom: 12px;
}

.card-title {
  font-size: 22px;
  font-weight: 700;
  margin-bottom: 10px;
  color: #ffffff;
}

.card-desc {
  font-size: 14px;
  line-height: 1.6;
  opacity: 0.75;
  margin-bottom: 24px;
}

.card-action {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--accent);
  font-weight: 600;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  padding-top: 16px;
}

.action-arrow {
  font-size: 16px;
  transition: transform 0.2s ease;
}

.gate-card:hover .action-arrow {
  transform: translateX(4px);
}

.gate-footer {
  text-align: center;
}

.offices-note {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.16em;
  opacity: 0.4;
}
</style>
