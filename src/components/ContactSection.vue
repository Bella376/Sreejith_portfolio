<script setup>
import { ref, nextTick } from 'vue'
import { CONTENT } from '../data/content'
import portraitUrl from '../assets/portrait.webp'

const messages = ref([])
const inputText = ref('')
const isLoading = ref(false)
const streamRef = ref(null)

function scrollToBottom() {
  nextTick(() => {
    requestAnimationFrame(() => {
      if (streamRef.value) {
        streamRef.value.scrollTop = streamRef.value.scrollHeight
      }
    })
  })
}

const FIRST_PERSON_SYSTEM_PROMPT = [
  "You are Sreejith V.S's briefed AI counterpart on his personal portfolio. ALWAYS speak in the first person ('I', 'my', 'we', 'our'). NEVER refer to Sreejith in the third person.",
  "Keep responses concise (2-3 sentences), warm, direct, and conversational. Match the user's tone—if they say 'hi', 'nothing just hi', or 'nice site', respond naturally without forcing a sales pitch.",
  'Verified facts: I am Sreejith V.S, Co-founder & CEO of Gravity Innovative Solutions. My core positioning is "One IT Consultant. Every Technology Need. One Point of Accountability." I advise MSMEs, manufacturing companies, and enterprises across Thrissur, Kerala, India, and the UK (Newcastle) on IT strategy, ERP & CRM implementation, business process automation, cloud & server infrastructure management, cyber security & antivirus upgradation, GRC consulting (ISO 27001, SOC 2), and DPDPA (DPDP Act) readiness & data protection compliance. Direct email: inbox2sreejith@gmail.com | Phone/WhatsApp: +91 9746440467 | LinkedIn: https://www.linkedin.com/in/vssreejith/.'
].join('\n')

function generateSmartReply(messageList) {
  const userMsgs = messageList.filter((m) => m.role === 'user')
  const latestRaw = userMsgs[userMsgs.length - 1]?.content || ''
  const cleaned = latestRaw
    .toLowerCase()
    .trim()
    .replace(/[^\w\s']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  const words = cleaned ? cleaned.split(' ') : []
  const assistantReplies = messageList
    .filter((m) => m.role === 'assistant')
    .map((m) => m.content)
  const lastAssistant = assistantReplies[assistantReplies.length - 1] || ''

  const pickUnique = (candidate, alternates = []) => {
    if (!assistantReplies.includes(candidate)) return candidate
    const alt = alternates.find((a) => !assistantReplies.includes(a))
    if (alt) return alt
    return "Feel free to ask anything else about my work or Gravity Innovative Solutions—or email me anytime at inbox2sreejith@gmail.com."
  }

  // 1. Casual "Just Saying Hi / Just Browsing / Nothing Much"
  if (
    /\b(nothing|just hi|just saying hi|just looking|just browsing|nothing much|nvm|never mind|no reason)\b/.test(
      cleaned
    )
  ) {
    return pickUnique(
      "No worries at all—feel free to look around! If anything catches your eye or a question comes up later, I'm right here.",
      ["Take your time exploring! I'm here if anything sparks a question."]
    )
  }

  // 2. Small Talk / How Are You
  if (
    /\b(how are you|how's it going|hows it going|what's up|whats up|sup|good morning|good evening)\b/.test(
      cleaned
    )
  ) {
    return pickUnique(
      'Doing great, thanks for asking! Balancing IT strategy consulting and Agile product delivery across India and the GCC today. What brings you by?'
    )
  }

  // 3. Pure Greeting (<= 3 words)
  if (
    words.length <= 3 &&
    /\b(hi|hello|hey|yo|hola)\b/.test(cleaned)
  ) {
    return pickUnique(
      'Hey! Good to connect. Feel free to ask about choosing the right ERP or e-commerce platform, MSME digital advisory, cyber security, or how we work.',
      ['Hey there! Feel free to look around or ask anything about my work.']
    )
  }

  // 4. Compliments / Site & Tech Curiosity
  if (
    /\b(nice|cool|awesome|love|great site|portfolio|particles|how did you build)\b/.test(
      cleaned
    )
  ) {
    return pickUnique(
      'Appreciate that! Built this with Vue 3, custom Three.js particle shaders, and Lenis—keeping the engineering as clean under the hood as the interface itself.'
    )
  }

  // 5. Short Affirmations / Negations
  if (
    words.length <= 3 &&
    /^(ok|okay|sure|yes|yeah|yep|no|nope|not really|thanks|thank you)$/.test(cleaned)
  ) {
    if (/^(no|nope|not really)$/.test(cleaned)) {
      return pickUnique(
        'All good—enjoy exploring the site, and reach out anytime if you ever want to connect.'
      )
    }
    if (/^(thanks|thank you)$/.test(cleaned)) {
      return pickUnique('Anytime! Glad I could help.')
    }
    if (lastAssistant) {
      return pickUnique(
        'Sounds good. Whenever you want to dive into something specific, just ask—or drop me a line at inbox2sreejith@gmail.com.'
      )
    }
  }

  // 6. Topic-Specific First-Person Answers
  if (/\b(grc|dpdpa|dpdp|compliance|privacy|data protection|iso|audit|governance|risk|soc|readiness)\b/.test(cleaned)) {
    return pickUnique(
      'I help MSMEs and enterprises with DPDPA readiness assessments, DPDP Act implementation, consent lifecycle workflows, and data protection compliance—alongside practical GRC frameworks like ISO 27001 and SOC 2.'
    )
  }

  if (/\b(erp|crm|ecommerce|e commerce|platform|store|choose|right|automation|workflow)\b/.test(cleaned)) {
    return pickUnique(
      'Choosing the wrong ERP, CRM, or e-commerce platform is expensive to undo. I map your actual operations, inventory, sales pipelines, and budget first—then recommend and implement the right platform and process automation for your MSME and manufacturing workflows.'
    )
  }

  if (/\b(cloud|server|infrastructure|infra|manufacturing|factory|plant|backup|uptime|hosting)\b/.test(cleaned)) {
    return pickUnique(
      'I handle end-to-end IT infrastructure and server management—covering cloud migration, on-premise and hybrid servers, automated backups, and manufacturing IT systems built for high-availability daily operations.'
    )
  }

  if (/\b(antivirus|av|virus|endpoint|cyber|security|ransomware|protection|upgradation)\b/.test(cleaned)) {
    return pickUnique(
      'We handle end-to-end cyber security—from enterprise antivirus upgradation and endpoint hardening across office machines to network audits and zero-trust access controls.'
    )
  }

  if (/\b(msme|small business|strategy|roadmap|digital transformation|modernize)\b/.test(cleaned)) {
    return pickUnique(
      'As an IT consultant for MSMEs and manufacturing companies in Thrissur, Kerala, and across India, I replace fragmented manual processes with practical digital transformation—giving you clear technical leadership without enterprise bloat.'
    )
  }

  if (/\b(everything|all|end to end|end-to-end|accountability|vendor|consultant|help with|services|what do you do)\b/.test(cleaned)) {
    return pickUnique(
      'My role is to give you one point of accountability for every technology need—from selecting the right ERP or e-commerce platform and managing servers/cloud to upgrading antivirus security and handling DPDPA compliance, so you never have to juggle disconnected vendors.'
    )
  }

  if (/\b(email|call|phone|contact|talk|meet|hire|reach|whatsapp)\b/.test(cleaned)) {
    return pickUnique(
      'You can email me directly at inbox2sreejith@gmail.com or call/WhatsApp me at +91 9746440467—I read every message personally and reply within 24 hours.'
    )
  }

  if (/\b(india|uk|thrissur|kerala|newcastle|where|location|team|timezone)\b/.test(cleaned)) {
    return pickUnique(
      'I am based in Thrissur, Kerala and operate across India and Newcastle, UK—leading engineering and advisory teams so MSMEs and enterprises get clear strategic alignment alongside reliable execution.'
    )
  }

  if (/\b(project|run|process|start|timeline|estimate|cost|budget)\b/.test(cleaned)) {
    return pickUnique(
      'We kick off with a short discovery call to align on your operations, workflows, and budget—then I put together a clear roadmap, platform recommendation, timeline, and estimate.'
    )
  }

  if (/\b(who|about|experience|ceo|founder|gravity|background)\b/.test(cleaned)) {
    return pickUnique(
      "I'm Sreejith V.S, Business IT Consultant and Co-founder & CEO of Gravity Innovative Solutions. Since 2012, I've partnered with MSME founders and manufacturing & enterprise leaders across Thrissur, Kerala, India, and the UK on ERP & CRM implementation, cloud & server management, cyber security, GRC, and DPDPA compliance."
    )
  }

  // 7. Natural Default Fallback
  return pickUnique(
    "Interesting question—could you share a little more detail on what you're curious about? Or if you'd like to talk directly, you can reach me at inbox2sreejith@gmail.com or +91 9746440467.",
    [
      "Got it—tell me a bit more about what you're looking into, or feel free to email me at inbox2sreejith@gmail.com anytime."
    ]
  )
}

async function sendMessage(textOverride) {
  const text = (typeof textOverride === 'string' ? textOverride : inputText.value).trim()
  if (!text || isLoading.value) return

  if (typeof textOverride !== 'string') {
    inputText.value = ''
  }

  messages.value.push({ role: 'user', content: text })
  isLoading.value = true
  scrollToBottom()

  const payloadMessages = messages.value.slice(-10).map((m) => ({
    role: m.role,
    content: m.content
  }))

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: payloadMessages,
        locale: 'en'
      })
    })

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`)
    }

    const data = await res.json()
    if (!data?.reply) {
      throw new Error('Missing reply field')
    }

    messages.value.push({ role: 'assistant', content: data.reply })
  } catch {
    const geminiKey = import.meta.env.VITE_GEMINI_API_KEY
    let handledByGemini = false

    if (geminiKey) {
      try {
        const contents = payloadMessages.map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }]
        }))
        const gRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: FIRST_PERSON_SYSTEM_PROMPT }] },
              contents
            })
          }
        )
        if (gRes.ok) {
          const gData = await gRes.json()
          const gReply = gData?.candidates?.[0]?.content?.parts?.[0]?.text?.trim()
          if (gReply) {
            messages.value.push({ role: 'assistant', content: gReply })
            handledByGemini = true
          }
        }
      } catch {
        // Fall through to local context-aware responder
      }
    }

    if (!handledByGemini) {
      await new Promise((resolve) => setTimeout(resolve, 300))
      const fallback = generateSmartReply(messages.value)
      messages.value.push({ role: 'assistant', content: fallback })
    }
  } finally {
    isLoading.value = false
    scrollToBottom()
  }
}
</script>

<template>
  <section id="contact" class="contact-section" aria-label="Contact">
    <!-- Top Metadata Bar -->
    <div class="contact-meta-bar">
      <div class="meta-left">
        <span class="meta-index">{{ CONTENT.contact.index }}</span>
        <span class="meta-label">{{ CONTENT.contact.label }}</span>
      </div>
      <div class="meta-right">
        <span class="meta-timezone">{{ CONTENT.contact.timezoneLabel }}</span>
      </div>
    </div>

    <!-- Asymmetric Two-Column Grid -->
    <div class="contact-grid">
      <!-- Left Column: Heading, Description & Tech Badge -->
      <div class="contact-left">
        <h2 v-split class="contact-heading">{{ CONTENT.contact.heading }}</h2>

        <p class="contact-description">
          {{ CONTENT.contact.description }}
          <a :href="'mailto:' + CONTENT.contact.email" class="contact-inline-email">{{ CONTENT.contact.emailLinkLabel }}</a>
          {{ CONTENT.contact.descriptionEnd }}
        </p>

        <div class="tech-badge">
          <span class="tech-dot" aria-hidden="true"></span>
          <span>{{ CONTENT.contact.techBadge }}</span>
        </div>
      </div>

      <!-- Right Column: Interactive AI Assistant Chat Card -->
      <div class="chat-card">
        <div ref="streamRef" class="chat-stream" data-lenis-prevent aria-live="polite">
          <!-- Initial Greeting Row -->
          <div class="msg-row msg-assistant">
            <div class="msg-avatar">
              <img :src="portraitUrl" alt="Sreejith V.S" class="avatar-img" />
            </div>
            <div class="msg-bubble bubble-assistant">
              {{ CONTENT.contact.greeting }}
            </div>
          </div>

          <!-- Dynamic Conversation Turns -->
          <div
            v-for="(msg, idx) in messages"
            :key="idx"
            class="msg-row"
            :class="msg.role === 'user' ? 'msg-user' : 'msg-assistant'"
          >
            <div v-if="msg.role === 'assistant'" class="msg-avatar">
              <img :src="portraitUrl" alt="Sreejith V.S" class="avatar-img" />
            </div>
            <div
              class="msg-bubble"
              :class="msg.role === 'user' ? 'bubble-user' : 'bubble-assistant'"
            >
              {{ msg.content }}
            </div>
          </div>

          <!-- Loading Indicator -->
          <div v-if="isLoading" class="msg-row msg-assistant">
            <div class="msg-avatar">
              <img :src="portraitUrl" alt="Sreejith V.S" class="avatar-img" />
            </div>
            <div class="msg-bubble bubble-assistant bubble-typing" aria-label="Thinking">
              <span class="dot"></span>
              <span class="dot"></span>
              <span class="dot"></span>
            </div>
          </div>
        </div>

        <!-- Bottom: Suggestion Pills + Input Form -->
        <div class="chat-controls">
          <div v-if="messages.length === 0" class="suggestions-stack">
            <button
              v-for="(suggestion, idx) in CONTENT.contact.suggestions"
              :key="idx"
              type="button"
              class="suggestion-pill"
              @click="sendMessage(suggestion)"
            >
              {{ suggestion }}
            </button>
          </div>

          <form class="chat-input-bar" @submit.prevent="sendMessage">
            <input
              v-model="inputText"
              type="text"
              class="chat-input"
              placeholder="Ask a question..."
              aria-label="Ask a question"
              :disabled="isLoading"
            />
            <button
              type="submit"
              class="chat-send-btn"
              :disabled="!inputText.trim() || isLoading"
              aria-label="Send message"
            >
              ↑
            </button>
          </form>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.contact-section {
  position: relative;
  width: 100%;
  background: #f2efe8;
  color: #0a0a0a;
  padding: clamp(48px, 7vh, 80px) clamp(24px, 4.5vw, 64px) clamp(80px, 12vh, 128px);
  box-sizing: border-box;
}

/* Top Metadata Bar */
.contact-meta-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid rgba(10, 10, 10, 0.1);
  padding-top: 20px;
  margin-bottom: clamp(48px, 8vh, 88px);
}

.meta-left {
  display: flex;
  align-items: center;
  gap: clamp(32px, 8vw, 120px);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #0a0a0a;
}

.meta-index {
  opacity: 0.52;
}

.meta-timezone {
  font-size: 12.5px;
  color: rgba(10, 10, 10, 0.62);
}

/* Two-Column Desktop Grid */
.contact-grid {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.15fr);
  gap: clamp(36px, 6vw, 96px);
  align-items: start;
}

/* Left Column */
.contact-heading {
  font-size: clamp(3rem, 5.4vw, 5.2rem);
  font-weight: 700;
  line-height: 0.98;
  letter-spacing: -0.035em;
  color: #0a0a0a;
  margin: 0 0 28px 0;
}

.contact-description {
  max-width: 38ch;
  font-size: 14.5px;
  line-height: 1.6;
  color: rgba(10, 10, 10, 0.68);
  margin: 0 0 28px 0;
}

.contact-inline-email {
  color: #0a0a0a;
  text-decoration: underline;
  text-underline-offset: 3px;
  font-weight: 500;
}

.contact-inline-email:hover {
  opacity: 0.72;
}

.tech-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 14px;
  border-radius: 999px;
  border: 1px solid rgba(10, 10, 10, 0.12);
  background: rgba(255, 255, 255, 0.45);
  font-size: 11.5px;
  color: rgba(10, 10, 10, 0.68);
}

.tech-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #22c55e;
  flex-shrink: 0;
}

/* Right Column — Interactive Chat Card */
.chat-card {
  height: 460px;
  border-radius: 22px;
  border: 1px solid rgba(10, 10, 10, 0.1);
  background: rgba(255, 255, 255, 0.35);
  padding: clamp(20px, 2.5vw, 28px);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 16px;
}

.chat-stream {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 10px 4px;
  scrollbar-width: thin;
  scrollbar-color: rgba(10, 10, 10, 0.16) transparent;
}

.chat-stream::-webkit-scrollbar {
  width: 4px;
}

.chat-stream::-webkit-scrollbar-track {
  background: transparent;
}

.chat-stream::-webkit-scrollbar-thumb {
  background: rgba(10, 10, 10, 0.16);
  border-radius: 999px;
}

.msg-row {
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.msg-user {
  justify-content: flex-end;
}

.msg-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  overflow: hidden;
  background: #0a0a0a;
  flex-shrink: 0;
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: grayscale(1) contrast(1.2);
  display: block;
}

.msg-bubble {
  padding: 13px 18px;
  border-radius: 16px;
  font-size: 13.5px;
  line-height: 1.5;
  max-width: 82%;
}

.bubble-assistant {
  background: #ffffff;
  color: #0a0a0a;
  box-shadow: 0 2px 10px rgba(10, 10, 10, 0.04);
}

.bubble-user {
  background: #0a0a0a;
  color: #f2efe8;
}

.bubble-typing {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 15px 18px;
}

.bubble-typing .dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: rgba(10, 10, 10, 0.45);
  animation: chat-typing 1.1s ease-in-out infinite;
}

.bubble-typing .dot:nth-child(2) {
  animation-delay: 0.16s;
}

.bubble-typing .dot:nth-child(3) {
  animation-delay: 0.32s;
}

@keyframes chat-typing {
  0%, 80%, 100% {
    transform: translateY(0);
    opacity: 0.45;
  }
  40% {
    transform: translateY(-4px);
    opacity: 1;
  }
}

/* Suggestion Pills & Input Form */
.chat-controls {
  display: flex;
  flex-direction: column;
}

.suggestions-stack {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 14px;
}

.suggestion-pill {
  background: rgba(255, 255, 255, 0.72);
  border: 1px solid rgba(10, 10, 10, 0.1);
  border-radius: 999px;
  padding: 8px 16px;
  font-family: inherit;
  font-size: 12.5px;
  color: #0a0a0a;
  cursor: pointer;
  text-align: left;
  transition: background 0.2s ease, transform 0.2s ease;
}

.suggestion-pill:hover {
  background: #ffffff;
  transform: translateX(3px);
}

.chat-input-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #ffffff;
  border: 1px solid rgba(10, 10, 10, 0.12);
  border-radius: 999px;
  padding: 6px 6px 6px 18px;
}

.chat-input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  font-family: inherit;
  font-size: 13.5px;
  color: #0a0a0a;
}

.chat-input::placeholder {
  color: rgba(10, 10, 10, 0.42);
}

.chat-send-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: none;
  background: #0a0a0a;
  color: #f2efe8;
  font-size: 15px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.chat-send-btn:hover:not(:disabled) {
  transform: scale(1.05);
}

.chat-send-btn:disabled {
  opacity: 0.38;
  cursor: not-allowed;
}

@media (max-width: 960px) {
  .contact-section {
    padding: 40px 20px 64px;
  }

  .contact-meta-bar {
    margin-bottom: 36px;
  }

  .contact-grid {
    grid-template-columns: 1fr;
    gap: 28px;
  }

  .contact-heading {
    font-size: clamp(2.4rem, 10vw, 3.4rem);
    margin-bottom: 18px;
  }

  .chat-card {
    height: 410px;
    padding: 16px;
  }

  .msg-bubble {
    max-width: 88%;
    font-size: 13px;
    padding: 11px 14px;
  }

  .suggestion-pill {
    font-size: 12px;
    padding: 7px 13px;
  }
}
</style>
