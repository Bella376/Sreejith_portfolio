import { computed } from 'vue'

const translations = {
  gate: {
    question: 'Select how you wish to explore the architectural dossier of Sreejith V.S',
    site_title: 'Full Dossier',
    site_desc: 'Structured executive overview, case notes, statistics and direct dialogue.',
    story_title: '3D Spatial Narrative',
    story_desc: 'Dynamic 15,000-point particle landscape responding to viewport scroll.',
    enter_button: 'Initiate Experience'
  },
  nav: {
    skip: 'Skip to main content',
    site: 'Overview',
    story: '3D Story',
    contact: 'Connect',
    code_view: 'Diagnostics'
  },
  hero: {
    eyebrow: 'CO-FOUNDER & CEO — GRAVITY INNOVATIVE SOLUTIONS',
    title: 'Architecting resilient digital systems from India to the United Kingdom.',
    subtitle: 'Spearheading engineering hubs in Thrissur and Newcastle to deliver fault-tolerant enterprise platforms and intelligent technology ecosystems.',
    cta_primary: 'Review Dossier',
    cta_chat: 'Consult AI Assistant'
  },
  availability: {
    now: 'Available for Strategic Advisory',
    tomorrow: 'Available Starting Tomorrow',
    from: 'Next Retainer Cycle: {date}',
    days: 'Available in {n} Days'
  },
  sections: {
    what_we_do_label: '(01) CORE CAPABILITIES',
    what_we_do_title: 'Engineering at the threshold of scale and resilience.',
    experience_label: '(02) STRATEGIC RECORD',
    experience_title: 'Fourteen years steering distributed engineering organizations.',
    metrics_label: '(03) SCALE & IMPACT',
    metrics_title: 'Measurable enterprise outcomes across global markets.',
    offices_label: '(04) GLOBAL PRESENCE',
    offices_title: 'Dual engineering corridors across Asia and Europe.',
    contact_label: '(05) INITIATE CONTACT',
    contact_title: 'Let’s construct systems that endure.'
  },
  metrics: {
    experience: 'Years Executive Leadership',
    systems: 'Enterprise Systems Shipped',
    uptime: 'SLA Reliability Benchmark',
    offices: 'Global Corridors: Thrissur & Newcastle'
  },
  chat: {
    title: 'Direct Strategic Channel',
    subtitle: 'Ask queries regarding Sreejith’s architecture patterns, GIS capabilities, or availability.',
    placeholder: 'Inquire about tech stack, GIS services, or team topology...',
    send: 'Transmit',
    disclaimer: 'Powered by Cloudflare Edge & AI'
  },
  footer: {
    copyright: '© 2026 Sreejith V.S. All rights reserved.',
    tagline: 'Gravity Innovative Solutions — Engineering the Next Horizon.',
    back_to_top: 'Return to Apex'
  }
}

export function useI18n() {
  const t = (path, params = {}) => {
    const keys = path.split('.')
    let current = translations
    for (const key of keys) {
      if (!current || current[key] === undefined) {
        return path
      }
      current = current[key]
    }
    if (typeof current === 'string') {
      return current.replace(/\{(\w+)\}/g, (_, k) => params[k] ?? `{${k}}`)
    }
    return current
  }

  return {
    locale: computed(() => 'en'),
    t
  }
}
