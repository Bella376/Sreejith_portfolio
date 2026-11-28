<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { useI18n } from '../i18n'
import { CONTENT } from '../data/content'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['close'])
const { locale, t } = useI18n()

const messages = ref([
  {
    role: 'assistant',
    content: `Greetings. I am the strategic digital representative for Sreejith V.S, Co-founder & CEO of Gravity Innovative Solutions. How may I assist your engineering evaluation today?`
  }
])

const inputQuery = ref('')
const isLoading = ref(false)
const chatBodyRef = ref(null)
const threadId = ref(`th_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`)

const suggestions = [
  'What are Sreejith’s core architectural competencies?',
  'Tell me about GIS engineering hubs in Thrissur & Newcastle.',
  'What is Sreejith’s availability for executive advisory?'
]

function scrollToBottom() {
  nextTick(() => {
    if (chatBodyRef.value) {
      chatBodyRef.value.scrollTop = chatBodyRef.value.scrollHeight
    }
  })
}

async function sendMessage(textToSend) {
  const query = (textToSend || inputQuery.value).trim()
  if (!query || isLoading.value) return

  messages.value.push({
    role: 'user',
    content: query
  })
  inputQuery.value = ''
  isLoading.value = true
  scrollToBottom()

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        messages: messages.value,
        locale: locale.value,
        threadId: threadId.value,
        arrivalSource: 'site'
      })
    })

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`)
    }

    const data = await res.json()
    messages.value.push({
      role: 'assistant',
      content: data.reply || 'Thank you for your message. Sreejith can be reached directly at sreejith@gravityinnovativesolutions.in.'
    })
  } catch (err) {
    // Graceful offline / local fallback
    messages.value.push({
      role: 'assistant',
      content: `Sreejith V.S leads Gravity Innovative Solutions across Thrissur (India) and Newcastle (UK). For direct inquiries regarding strategic architecture or advisory partnerships, please email sreejith@gravityinnovativesolutions.in.`
    })
  } finally {
    isLoading.value = false
    scrollToBottom()
  }
}

function handleKeydown(e) {
  if (e.key === 'Escape' && props.visible) {
    emit('close')
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <div v-if="visible" class="chat-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="chat-title">
    <div class="chat-modal-window">
      <!-- Header -->
      <div class="chat-header">
        <div class="header-info">
          <div class="status-indicator"></div>
          <div>
            <h3 id="chat-title" class="chat-title">{{ t('chat.title') }}</h3>
            <span class="chat-subtitle">SREEJITH V.S // STRATEGIC ASSISTANT</span>
          </div>
        </div>
        <button class="chat-close-btn" @click="emit('close')" aria-label="Close Assistant">✕</button>
      </div>

      <!-- Suggestion chips (only when starting) -->
      <div class="suggestion-chips" v-if="messages.length <= 2">
        <button
          v-for="s in suggestions"
          :key="s"
          class="chip-btn"
          @click="sendMessage(s)"
          :disabled="isLoading"
        >
          {{ s }}
        </button>
      </div>

      <!-- Messages Body -->
      <div ref="chatBodyRef" class="chat-body">
        <div
          v-for="(msg, idx) in messages"
          :key="idx"
          class="chat-bubble-row"
          :class="{ 'is-user': msg.role === 'user' }"
        >
          <div class="chat-bubble">
            <span class="sender-tag">{{ msg.role === 'user' ? 'YOU' : 'SREEJITH.AI' }}</span>
            <p class="bubble-text">{{ msg.content }}</p>
          </div>
        </div>

        <div v-if="isLoading" class="chat-bubble-row">
          <div class="chat-bubble typing-indicator">
            <span class="typing-dot"></span>
            <span class="typing-dot"></span>
            <span class="typing-dot"></span>
          </div>
        </div>
      </div>

      <!-- Input Footer -->
      <form class="chat-footer" @submit.prevent="sendMessage()">
        <input
          v-model="inputQuery"
          type="text"
          class="chat-input"
          :placeholder="t('chat.placeholder')"
          :disabled="isLoading"
          maxlength="400"
          autofocus
        />
        <button type="submit" class="send-btn fill" :disabled="!inputQuery.trim() || isLoading">
          <span>{{ t('chat.send') }}</span>
        </button>
      </form>
    </div>
  </div>
</template>

<style scoped>
.chat-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 10000;
  background: rgba(10, 10, 10, 0.7);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.chat-modal-window {
  width: 100%;
  max-width: 580px;
  height: 620px;
  max-height: 85vh;
  background: #111111;
  border: 1px solid rgba(212, 163, 115, 0.35);
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.75);
  overflow: hidden;
}

.chat-header {
  padding: 20px 24px;
  background: #141414;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.status-indicator {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #10b981;
  box-shadow: 0 0 10px #10b981;
}

.chat-title {
  font-size: 16px;
  font-weight: 700;
  color: #fff;
  letter-spacing: -0.01em;
}

.chat-subtitle {
  font-family: var(--font-mono);
  font-size: 10.5px;
  letter-spacing: 0.12em;
  color: var(--accent);
}

.chat-close-btn {
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.5);
  font-size: 18px;
  cursor: pointer;
  padding: 4px;
}

.chat-close-btn:hover {
  color: #fff;
}

.suggestion-chips {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px 24px 0;
}

.chip-btn {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: rgba(244, 243, 239, 0.85);
  padding: 8px 12px;
  border-radius: 6px;
  font-size: 12.5px;
  text-align: left;
  cursor: pointer;
  transition: all 0.2s;
}

.chip-btn:hover {
  background: rgba(212, 163, 115, 0.08);
  border-color: var(--accent);
  color: #fff;
}

.chat-body {
  flex: 1;
  padding: 20px 24px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.chat-bubble-row {
  display: flex;
  justify-content: flex-start;
}

.chat-bubble-row.is-user {
  justify-content: flex-end;
}

.chat-bubble {
  max-width: 80%;
  padding: 14px 18px;
  border-radius: 8px;
  background: #181818;
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: #f4f3ef;
  font-size: 14px;
  line-height: 1.55;
}

.chat-bubble-row.is-user .chat-bubble {
  background: var(--accent);
  color: #0a0a0a;
  border-color: var(--accent);
}

.sender-tag {
  display: block;
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.1em;
  margin-bottom: 4px;
  opacity: 0.6;
}

.typing-indicator {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 12px 16px;
}

.typing-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent);
  animation: typing-bounce 1.2s infinite ease-in-out;
}

.typing-dot:nth-child(2) {
  animation-delay: 0.2s;
}

.typing-dot:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes typing-bounce {
  0%, 80%, 100% { transform: translateY(0); }
  40% { transform: translateY(-6px); }
}

.chat-footer {
  padding: 16px 20px;
  background: #141414;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  gap: 10px;
}

.chat-input {
  flex: 1;
  background: #0d0d0d;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 6px;
  padding: 12px 14px;
  color: #fff;
  font-size: 13.5px;
  outline: none;
}

.chat-input:focus {
  border-color: var(--accent);
}

.send-btn {
  background: var(--accent);
  color: #0a0a0a;
  border: none;
  border-radius: 6px;
  padding: 0 18px;
  font-family: var(--font-mono);
  font-size: 11.5px;
  letter-spacing: 0.1em;
  font-weight: 700;
  cursor: pointer;
  transition: opacity 0.2s;
}

.send-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
</style>
