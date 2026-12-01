const DEFAULT_OWNER_FACTS = `
Name: Sreejith V.S
Role: Business IT Consultant, Digital Transformation Strategist & Co-founder & CEO at Gravity Innovative Solutions
Experience: Advising MSMEs, manufacturing companies, and enterprises since 2012
Regions Served: Thrissur, Kerala, India and Newcastle (UK)
Core Advisory Pillars:
1. IT Strategy & MSME Consulting — technology roadmaps, budget-aligned IT architecture, vendor governance for MSMEs in Thrissur, Kerala & India
2. ERP, CRM & Business Process Automation — unbiased evaluation and ERP & CRM implementation for MSMEs and manufacturing teams
3. Cloud & Server Infrastructure Management — cloud migration, on-premise & hybrid server management, backups, high-availability uptime
4. Digital Transformation & Manufacturing IT — modernizing manufacturing operations, e-commerce platforms, and legacy workflows
5. Cyber Security & GRC Consulting — enterprise antivirus upgradation, endpoint hardening, ISO 27001, SOC 2, governance, risk, and compliance
6. DPDPA & Data Privacy Compliance — DPDPA readiness assessment, DPDP Act implementation services, consent lifecycle workflows, data protection compliance
Direct Contact:
- Email: inbox2sreejith@gmail.com
- Phone / WhatsApp: +91 9746440467
- LinkedIn: https://www.linkedin.com/in/vssreejith/
- Website: https://gravityinnovativesolutions.in
Response SLA: Replies directly within 24 hours; typical engagement starts with a short discovery call followed by scope, timeline, and estimate.
`.trim()

const JSON_HEADERS = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: JSON_HEADERS })
}

export async function onRequestPost(context) {
  const { request, env } = context

  let body
  try {
    body = await request.json()
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON payload' }), {
      status: 400,
      headers: JSON_HEADERS
    })
  }

  const rawMessages = Array.isArray(body?.messages) ? body.messages : []
  const sanitizedMessages = rawMessages
    .filter(
      (m) =>
        m &&
        (m.role === 'user' || m.role === 'assistant') &&
        typeof m.content === 'string' &&
        m.content.trim().length > 0
    )
    .slice(-10)
    .map((m) => ({
      role: m.role,
      content: m.content.trim().slice(0, 1500)
    }))

  if (sanitizedMessages.length === 0) {
    return new Response(JSON.stringify({ error: 'At least one message is required' }), {
      status: 400,
      headers: JSON_HEADERS
    })
  }

  const ownerFacts = env.OWNER_FACTS || DEFAULT_OWNER_FACTS
  const systemPrompt = [
    "You are Sreejith V.S's briefed AI counterpart on his personal portfolio. ALWAYS speak in the first person ('I', 'my', 'we', 'our'). NEVER refer to Sreejith in the third person ('Sreejith is...', 'Sreejith's...').",
    "Keep responses concise (2-3 sentences), warm, direct, and conversational. Match the user's tone—if they say 'hi' or 'okay', respond naturally like a founder in conversation rather than reciting a bio.",
    'Ground every factual answer strictly in these verified facts: I am Sreejith V.S, Business IT Consultant, Digital Transformation Strategist, and Co-founder & CEO of Gravity Innovative Solutions. My core positioning is "One IT Consultant. Every Technology Need. One Point of Accountability." I advise MSMEs, manufacturing companies, and enterprises across Thrissur, Kerala, India, and Newcastle (UK) on IT strategy, ERP & CRM implementation, business process automation, cloud & server management, cyber security & antivirus upgradation, GRC consulting, and DPDPA (DPDP Act) readiness & data protection compliance. Direct email: inbox2sreejith@gmail.com | Phone/WhatsApp: +91 9746440467 | LinkedIn: https://www.linkedin.com/in/vssreejith/.',
    'If asked about private pricing, unstated client names, or details outside these facts, invite them to email inbox2sreejith@gmail.com or call +91 9746440467 so I can reply within 24 hours.',
    '',
    'ADDITIONAL VERIFIED FACTS:',
    ownerFacts
  ].join('\n')

  const anthropicKey = env.ANTHROPIC_API_KEY
  const genericKey = env.LLM_API_KEY

  try {
    if (anthropicKey) {
      const apiRes = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': anthropicKey,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model: env.ANTHROPIC_MODEL || 'claude-3-5-haiku-latest',
          max_tokens: 320,
          system: systemPrompt,
          messages: sanitizedMessages
        })
      })

      if (!apiRes.ok) {
        throw new Error(`Anthropic API error: ${apiRes.status}`)
      }

      const data = await apiRes.json()
      const reply = data?.content?.[0]?.text?.trim()
      if (!reply) throw new Error('Empty response from Anthropic')

      return new Response(JSON.stringify({ reply }), {
        status: 200,
        headers: JSON_HEADERS
      })
    }

    if (genericKey) {
      const endpoint = env.LLM_API_URL || 'https://api.openai.com/v1/chat/completions'
      const apiRes = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${genericKey}`
        },
        body: JSON.stringify({
          model: env.LLM_MODEL || 'gpt-4o-mini',
          max_tokens: 320,
          messages: [{ role: 'system', content: systemPrompt }, ...sanitizedMessages]
        })
      })

      if (!apiRes.ok) {
        throw new Error(`LLM API error: ${apiRes.status}`)
      }

      const data = await apiRes.json()
      const reply = data?.choices?.[0]?.message?.content?.trim()
      if (!reply) throw new Error('Empty response from LLM')

      return new Response(JSON.stringify({ reply }), {
        status: 200,
        headers: JSON_HEADERS
      })
    }

    return new Response(JSON.stringify({ error: 'LLM API key not configured' }), {
      status: 503,
      headers: JSON_HEADERS
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message || 'Upstream chat error' }), {
      status: 502,
      headers: JSON_HEADERS
    })
  }
}
