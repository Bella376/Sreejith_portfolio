<script setup>
import { ref, computed, nextTick } from 'vue'
import { CONTENT } from '../data/content'
import { useLenis } from '../composables/useLenis'
import DigestDrawer from './DigestDrawer.vue'

const { getLenis } = useLenis()
const articles = CONTENT.digest.articles
const activeArticleIdx = ref(null)

const activeArticle = computed(() => {
  if (activeArticleIdx.value === null) return null
  return articles[activeArticleIdx.value] || null
})

function openArticle(idx) {
  activeArticleIdx.value = idx
}

function closeDrawer() {
  activeArticleIdx.value = null
}

function nextArticle() {
  if (activeArticleIdx.value === null) return
  activeArticleIdx.value = (activeArticleIdx.value + 1) % articles.length
}

async function discussTopic() {
  activeArticleIdx.value = null
  await nextTick()
  const target = document.getElementById('contact')
  if (!target) return
  const lenis = (typeof window !== 'undefined' && window.__lenis) ? window.__lenis : getLenis()
  if (lenis && typeof lenis.scrollTo === 'function') {
    lenis.scrollTo(target, { duration: 1.0 })
  } else {
    target.scrollIntoView({ behavior: 'smooth' })
  }
}
</script>

<template>
  <section class="digest-section" id="digest" aria-label="Digest">
    <!-- Top Metadata Bar -->
    <div class="digest-top-row">
      <div class="meta-left-group">
        <span class="meta-index">{{ CONTENT.digest.index }}</span>
        <h2 class="meta-title">{{ CONTENT.digest.label }}</h2>
      </div>
      <div class="meta-right-group">
        <span>{{ CONTENT.digest.rightNote }}</span>
      </div>
    </div>

    <!-- Editorial Architectural Row List -->
    <div class="digest-list" role="list">
      <article
        v-for="(article, idx) in articles"
        :key="article.id"
        class="digest-row"
        role="listitem"
        tabindex="0"
        @click="openArticle(idx)"
        @keydown.enter.prevent="openArticle(idx)"
        @keydown.space.prevent="openArticle(idx)"
      >
        <div class="col-num">{{ article.num }}</div>

        <div class="col-main">
          <div class="row-category">{{ article.category }}</div>
          <h3 class="row-title">{{ article.title }}</h3>
        </div>

        <p class="col-excerpt">{{ article.excerpt }}</p>

        <div class="col-action">
          <span class="row-readtime">{{ article.readTime }}</span>
          <span class="read-pill" aria-hidden="true">Read →</span>
        </div>
      </article>
    </div>

    <DigestDrawer
      :article="activeArticle"
      :total="articles.length"
      @close="closeDrawer"
      @next="nextArticle"
      @discuss="discussTopic"
    />
  </section>
</template>

<style scoped>
.digest-section {
  position: relative;
  background: #f2efe8;
  color: #0a0a0a;
  padding: clamp(56px, 8vh, 96px) clamp(24px, 4.5vw, 64px) clamp(72px, 10vh, 120px);
  box-sizing: border-box;
  z-index: 10;
}

.digest-top-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  padding-bottom: clamp(36px, 6vh, 64px);
  width: 100%;
}

.meta-left-group {
  display: flex;
  align-items: center;
  gap: clamp(32px, 8vw, 120px);
}

.meta-index {
  font-size: 11px;
  color: rgba(10, 10, 10, 0.45);
  font-variant-numeric: tabular-nums;
  font-family: var(--font-mono);
}

.meta-title {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #0a0a0a;
  margin: 0;
}

.meta-right-group {
  font-size: 12.5px;
  color: rgba(10, 10, 10, 0.58);
  letter-spacing: -0.01em;
}

.digest-list {
  width: 100%;
}

.digest-row {
  display: grid;
  grid-template-columns: 72px minmax(0, 1.35fr) minmax(0, 1fr) auto;
  gap: clamp(20px, 3vw, 48px);
  align-items: baseline;
  padding: clamp(28px, 4vh, 42px) 12px;
  border-top: 1px solid rgba(10, 10, 10, 0.12);
  cursor: pointer;
  transition: background-color 0.25s ease, padding-left 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}

.digest-row:last-child {
  border-bottom: 1px solid rgba(10, 10, 10, 0.12);
}

.digest-row:hover,
.digest-row:focus-visible {
  padding-left: 20px;
  background-color: rgba(10, 10, 10, 0.025);
  outline: none;
}

.col-num {
  font-family: var(--font-sans);
  font-size: 13px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: rgba(10, 10, 10, 0.45);
  transition: color 0.25s ease;
}

.digest-row:hover .col-num,
.digest-row:focus-visible .col-num {
  color: #0a0a0a;
}

.col-main {
  min-width: 0;
}

.row-category {
  font-family: var(--font-sans);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(10, 10, 10, 0.52);
  margin-bottom: 10px;
}

.row-title {
  font-family: var(--font-sans);
  font-size: clamp(1.3rem, 2.05vw, 1.85rem);
  font-weight: 600;
  line-height: 1.18;
  letter-spacing: -0.025em;
  color: #0a0a0a;
  margin: 0;
}

.col-excerpt {
  font-family: var(--font-sans);
  font-size: 14px;
  line-height: 1.55;
  color: rgba(10, 10, 10, 0.64);
  margin: 0;
}

.col-action {
  display: inline-flex;
  align-items: center;
  gap: 14px;
  white-space: nowrap;
}

.row-readtime {
  font-family: var(--font-sans);
  font-size: 12px;
  color: rgba(10, 10, 10, 0.48);
  font-variant-numeric: tabular-nums;
}

.read-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 9px 18px;
  border-radius: 999px;
  border: 1px solid rgba(10, 10, 10, 0.16);
  font-family: var(--font-sans);
  font-size: 12.5px;
  font-weight: 500;
  color: #0a0a0a;
  transition: background-color 0.25s ease, color 0.25s ease, border-color 0.25s ease;
}

.digest-row:hover .read-pill,
.digest-row:focus-visible .read-pill {
  background-color: #0a0a0a;
  color: #f2efe8;
  border-color: #0a0a0a;
}

@media (max-width: 900px) {
  .digest-top-row {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .digest-row {
    grid-template-columns: 1fr;
    gap: 12px;
    padding: 24px 8px;
  }

  .digest-row:hover,
  .digest-row:focus-visible {
    padding-left: 12px;
  }

  .col-action {
    justify-content: space-between;
    width: 100%;
    padding-top: 4px;
  }
}
</style>
