// Operator's Playbook — content model
window.PLAYBOOK = {
  meta: {
    edition: "Edition 1.32 · Cohort 01",
    program: "AI for Operators",
    publisher: "Spring 2026",
    tagline: "Five weeks. Twenty sessions. One portable operating system.",
    rules: [
      { n: "01", b: "Capture prompts that work.", t: "Verbatim. Tag the model and what you got back. The library at the back is built one card at a time." },
      { n: "02", b: "Fill the reflection.", t: "It is the compounding mechanism. Skip it once and the program is half as effective." },
      { n: "03", b: "Ship the deliverables.", t: "With your real work, not a hypothetical. Your portfolio is built from these." }
    ]
  },
  weeks: [
    {
      n: "01", phase: "Foundation", title: "Self-writing SOPs.",
      promise: "Your processes document themselves. No more spending weekends writing procedures nobody reads.",
      capstone: "Three production-ready SOPs extracted from real processes, optimized for efficiency, and set up with a living documentation system.",
      sessions: [
        {
          id: "1.1", title: "Process extraction",
          intent: "Pull a complete process out of someone's head in 15 minutes. Use AI as an interview partner — structured questions that surface the real workflow, not the official one.",
          tools: ["Claude", "Voice recorder / transcript tool"],
          prompts: [
            { id: "1.1A", title: "20-question interview script",
              body: `You are helping me extract a complete, accurate process from a team member in a 15-minute interview. The goal is to capture what they ACTUALLY do, not what they'd describe in a performance review.

The role is: [role]
The process is: [process]
What I already know about it: [3-5 sentences]

Generate a 20-question interview script organized in 4 layers:

Layer 1 — Official Story (4 questions): The canonical walkthrough. Linear narrative. Use these to establish baseline so you can later spot contradictions.

Layer 2 — Artifact Trail (4 questions): Force reference to real work products. "Show me the last X" / "What did that actually look like" / "Pull up the file from last Tuesday's job."

Layer 3 — Exception Map (6 questions): Hunt for failures, workarounds, and edge cases. Use critical incident framing. "Tell me about the last time this went sideways." "What's the weirdest version you've ever seen?"

Layer 4 — Tribal Layer (6 questions): Surface unwritten knowledge. "Why do you do it that way?" (ladder 3 levels deep). "Who taught you this part?" "What would a new hire get wrong that you wouldn't?"

For each question, include: the question text, what I'm actually listening for (the signal), and a follow-up probe if they give me a surface-level answer.

Avoid generic BA-textbook questions. Assume the interviewee will default to the sanitized version; the script must pressure-test every answer.` },
            { id: "1.1B", title: "Transcript → three artifacts",
              body: `Here is a transcript of a process extraction interview with [role] about [process].

Produce three artifacts:

1. The canonical SOP: a step-by-step process document structured as main flow + branching conditionals + exception handlers. Format it as a flowchart in prose (not bullet points of tasks — a graph of decisions).

2. The "what they didn't say" list: based on this transcript, what questions should I have asked that I didn't? Where are the gaps, contradictions, or unspoken assumptions? What would a new hire need to know that this interview didn't surface?

3. The tribal knowledge inventory: pull out every piece of information that appeared to be learned from experience, from another person, or from workarounds — things that aren't written down anywhere. Flag which of these represent single-points-of-failure (knowledge that leaves when that person leaves).

For each of the three, be specific. Quote the interview where relevant.` }
          ],
          deliverables: [
            "20-question process extraction interview template.",
            "A transcribed and structured process document generated from a real conversation."
          ],
          practice: "Pick one teammate. Pick one process they own that lives in their head. Run a 15-minute extraction interview this week.",
          reflection: "Where did the official process and the real process diverge?"
        },
        {
          id: "1.2", title: "SOP generation",
          intent: "Turn raw process notes into a professional SOP. AI handles formatting, decision trees, exception handling, role assignments, quality checks. You handle accuracy.",
          tools: ["Claude", "Your documentation platform"],
          prompts: [
            { id: "1.2A", title: "Raw notes → executable SOP",
              body: `You are an expert operations consultant building an SOP from raw extraction notes. The SOP must be executable by a new hire on day one without access to the original process owner.

PROCESS: [name]
ROLE EXECUTING: [job title]
BUSINESS CONTEXT: [1–2 sentences]
RAW INPUT: [paste extracted notes, transcript, or Session 1 output]

Generate the SOP in exactly this structure:

1. PURPOSE & SUCCESS CRITERIA — One sentence on why this exists. Then 2–4 specific, measurable criteria, written so they can be checked Y/N after the fact.

2. PRECONDITIONS & INPUTS — Bulleted list. What must be true, accessed, or in-hand before step 1. If a precondition is missing, the executor should STOP.

3. ROLES — RACI-lite: Executor, Approver, Notified, Owner. One line each.

4. MAIN FLOW — Numbered steps. Verb-first. One action per step. For each: action, expected outcome/artifact, estimated time.

5. DECISION POINTS — Every if/then from the raw input, broken out as explicit branches under the relevant step number. → If [condition]: [action + branch destination]. Ladder deep — surface conditionals the original author didn't state explicitly. Flag inferred ones as "INFERRED — verify with author."

6. EXCEPTION HANDLERS — For each high-risk step or decision, format E-1, E-2... Each has: trigger, immediate action, escalation, documentation requirement.

7. QUALITY CHECKS — How does the executor verify the output? How does a reviewer verify it later? What artifact proves completion?

8. OPEN QUESTIONS — What did the raw input leave ambiguous? What contradictions or gaps did you notice? What should I verify with the process owner before publishing?

Tone: operational. No filler. No marketing voice. Written for someone who needs to execute.` },
            { id: "1.2B", title: "Your second prompt", body: "" }
          ],
          deliverables: [
            "SOP generation prompt that produces formatted, complete procedures from raw notes.",
            "Three SOPs generated from your actual business processes, ready for team review."
          ],
          practice: "Generate three SOPs from the process you extracted in 1.1 plus two more. Have one teammate review each.",
          reflection: "What did the AI miss that only the human running the process would catch?"
        },
        {
          id: "1.3", title: "Process optimization",
          intent: "Find redundant steps, unnecessary approvals, and bottlenecks. Use AI to analyze your SOPs for inefficiencies and surface a prioritized list of improvements with estimated time savings.",
          tools: ["Claude"],
          prompts: [
            { id: "1.3A", title: "SOP waste audit",
              body: `You are an operations consultant performing a waste audit on an SOP. Your job is to find inefficiencies, automation candidates, and redesign opportunities. Be specific, ruthless, and quantitative where possible.

SOP INPUT: [paste the SOP]

BUSINESS CONTEXT:
- Frequency: how often this runs per week/month
- Executor cost: fully-loaded hourly rate (default $60/hr if unspecified)
- Pain points the business owner has flagged
- Constraints: tools, systems, team size, regulatory requirements

Produce an optimization report:

1. WASTE SCAN — seven categories: redundant work, unnecessary approvals, handoff friction, tribal dependency, waiting waste, verification waste, rework loops. Per finding: quote the step, explain the waste, estimate time impact per run.

2. BOTTLENECK ANALYSIS — 1-3 steps that most constrain cycle time. Not the longest step — the step where work queues up. Explain why and what upstream/downstream effects each creates.

3. AUTOMATION LADDER — per step: L0 Eliminate · L1 Simplify · L2 Templatize · L3 AI Augment · L4 Full Automate. Default stance: most steps are L1 or L2 unless proven otherwise.

4. REDESIGN PERSPECTIVE — if you were building this from scratch today, what would you do differently? Distinguish "nice to improve" from "why does this exist at all."

5. PRIORITIZED RECOMMENDATIONS — per item: description, waste type, automation level, time saved per run (min), annual time saved, dollar value, difficulty (L/M/H), risk (L/M/H). Rank by annual $ ÷ difficulty.

6. QUICK WINS — top 3 Low-difficulty + meaningful annual value. Implementable in under one week. Include exactly how to start.

7. STRATEGIC BETS — High difficulty, transformational. Worth scoping as projects, not quick fixes. Explain the business case.

8. OPEN QUESTIONS — assumptions that should be validated.

Tone: sharp, specific, quantitative. Every recommendation grounded in a specific step or handoff. "Reduce bottlenecks" is not acceptable. "Eliminate step 7's manager approval — executor has same data and no judgment is added; saves 15 min/run, $780/yr" is acceptable.` },
            { id: "1.3B", title: "Your second prompt", body: "" }
          ],
          deliverables: [
            "Optimization prompt that analyzes any SOP and surfaces inefficiencies, automation candidates, and time savings.",
            "Optimization reports for your three SOPs with prioritized recommendations."
          ],
          practice: "Run optimization on each of your three SOPs. Pick the top recommendation from each and ship it.",
          reflection: "Which improvement was the cheapest to implement and the most valuable? Pattern-match for next time."
        },
        {
          id: "1.4", title: "Living documentation",
          intent: "Documentation that updates itself as the process drifts. Quarterly reviews, change detection, version tracking — so your SOPs stop dying on the shelf.",
          tools: ["Claude", "Your documentation platform"],
          prompts: [
            { id: "1.4A", title: "Drift analysis",
              body: `You are an operations auditor performing a drift analysis. Compare a documented process against current reality and surface discrepancies. Be evidence-based.

DOCUMENTED SOP: [paste the current SOP]

CURRENT REALITY INPUTS (any or all):
- Fresh interview transcript with the current executor
- Recent artifacts from real runs (emails, Slack, files, tickets)
- Screenshots of current tool interfaces referenced in the SOP
- Recent process failures or escalations
- Known changes since last review (tool migrations, org changes, policy updates)

SOP LAST REVIEWED: [date]
INPUTS DATE RANGE: [date range]

Produce:

1. DRIFT SCAN BY TYPE — for each, list findings or "None detected":
   a) Environment drift — tools/UI/systems that changed
   b) Practice drift — steps the executor is doing differently (omissions and additions)
   c) Policy drift — rules in the SOP that conflict with current company policy or compliance
   d) Personnel drift — names/roles/approvers that don't match reality
   Per finding: quote the SOP line, describe what's actually happening, severity (L/M/H).

2. SILENT FAILURES — areas where the SOP says something is happening but evidence suggests it isn't. Most dangerous because nobody notices. Flag High by default.

3. STRUCTURAL SHIFTS — has the shape changed? Distinguish cosmetic updates from structural redesigns. If structural: flag for full re-authoring.

4. CHANGE LOG — list of edits to apply. Per item: section/step, current text (quoted), proposed replacement, reason (drift type + evidence), severity.

5. FRESH GAPS — things not in the current SOP that SHOULD be, based on reality.

6. CONFIDENCE + OPEN QUESTIONS — your overall confidence; what inputs would sharpen it.

Tone: forensic. Every finding cites evidence. Generic "this seems outdated" not acceptable. Specific "Step 7 references HubSpot's Export button; March 2026 redesign moved this to Settings → Data → Download" is acceptable.` },
            { id: "1.4B", title: "Your second prompt", body: "" }
          ],
          deliverables: [
            "Documentation maintenance workflow with quarterly review triggers, change detection prompts, version tracking.",
            "Drift detection prompt that compares current practice to documented procedures."
          ],
          practice: "Set the quarterly review trigger on a real calendar. Document the version-control convention you'll use.",
          reflection: "What is the smallest signal that tells you a process has drifted?"
        }
      ]
    },
    {
      n: "02", phase: "First Workflow", title: "Communication systems.",
      promise: "Status updates, meeting recaps, handoff notes, and stakeholder communications write themselves. You review and send. That is it.",
      capstone: "A complete communication system: automated status updates, meeting recaps, handoff documents, and stakeholder matrices, all running from your actual projects.",
      sessions: [
        {
          id: "2.1", title: "Status update automation",
          intent: "Project data in, formatted update out — calibrated for the audience. Stop writing the same update three times for three audiences.",
          tools: ["Claude", "Your project management tool"],
          prompts: [
            { id: "2.1A", title: "Your prompt", body: "" },
            { id: "2.1B", title: "Your second prompt", body: "" }
          ],
          deliverables: [
            "Status update generator: project data in, formatted update out, calibrated for executive, manager, and team.",
            "Weekly status automation workflow: pull data, generate update, review, distribute."
          ],
          practice: "Generate this Friday's status update three ways. Send all three. Note which tone landed.",
          reflection: "Where did the AI overstate confidence or hide a real risk? Add that to your prompt as a guardrail."
        },
        {
          id: "2.2", title: "Meeting intelligence",
          intent: "Every meeting produces a structured artifact within minutes of ending. Transcription · action item extraction · decision documentation · follow-up tracking.",
          tools: ["Claude", "Otter.ai or other transcription", "Your task system"],
          prompts: [
            { id: "2.2A", title: "Your prompt", body: "" },
            { id: "2.2B", title: "Your second prompt", body: "" }
          ],
          deliverables: [
            "Meeting recap generator: transcript in, structured summary out with decisions, action items, owners, deadlines.",
            "Follow-up tracker that turns meeting actions into trackable tasks with reminders."
          ],
          practice: "Run the recap on three meetings this week. Compare to your handwritten notes. Where is the gap?",
          reflection: "Action items the AI extracted that you would have missed — what made them invisible to you in the room?"
        },
        {
          id: "2.3", title: "Handoff & transition documents",
          intent: "The next person gets everything they need without asking 50 questions. Comprehensive transition documents from project history, current state, open issues, contacts, and institutional knowledge.",
          tools: ["Claude", "Your project documentation"],
          prompts: [
            { id: "2.3A", title: "Your prompt", body: "" },
            { id: "2.3B", title: "Your second prompt", body: "" }
          ],
          deliverables: [
            "Handoff document generator: context, current state, open items, key contacts, risks, institutional knowledge.",
            "Handoff template calibrated to three scenarios: project, role, team transition."
          ],
          practice: "Build a handoff document for a project as if you were leaving tomorrow. Have a teammate read it cold and tell you what's missing.",
          reflection: "What lives only in your head? Write it down once and never again."
        },
        {
          id: "2.4", title: "Stakeholder communications",
          intent: "One project update, four tailored versions. Different stakeholders need different messages about the same thing.",
          tools: ["Claude"],
          prompts: [
            { id: "2.4A", title: "Your prompt", body: "" },
            { id: "2.4B", title: "Your second prompt", body: "" }
          ],
          deliverables: [
            "Stakeholder communication matrix generator: one update, four audiences, four messages.",
            "Escalation communication template: how to communicate problems with the right level of detail and urgency."
          ],
          practice: "Take last week's biggest project event. Generate the four versions. Send the appropriate one to each audience.",
          reflection: "Which audience is hardest for you to write for? Build a richer prompt for that one."
        }
      ]
    },
    {
      n: "03", phase: "Stack Building", title: "Workflow automation.",
      promise: "Your tools talk to each other. Data flows between systems without you being the middleware.",
      capstone: "Three live automations replacing manual work, each instrumented with monitoring and an AI-augmented decision step.",
      sessions: [
        {
          id: "3.1", title: "Automation architecture",
          intent: "Know which automations are worth building before you build any. Map your operation, find the highest-value pipes, design before you wire.",
          tools: ["Claude"],
          prompts: [
            { id: "3.1A", title: "Your prompt", body: "" },
            { id: "3.1B", title: "Your second prompt", body: "" }
          ],
          deliverables: [
            "Automation candidate inventory: every manual pipe in your operation, ranked by ROI.",
            "Architecture sketch for your top three automations."
          ],
          practice: "Pick your #1 from the inventory. Pre-mortem it before building. What breaks first?",
          reflection: "What did you almost build that you now know you shouldn't?"
        },
        {
          id: "3.2", title: "No-code automation building",
          intent: "Real workflows that replace manual steps in your daily operations. Pick one platform. Get good at it.",
          tools: ["n8n / Zapier / Make"],
          prompts: [
            { id: "3.2A", title: "Your prompt", body: "" },
            { id: "3.2B", title: "Your second prompt", body: "" }
          ],
          deliverables: [
            "One live, end-to-end automation replacing a manual workflow.",
            "A reference architecture you can apply to the next two."
          ],
          practice: "Ship the #1 from session 3.1. Run it for the rest of the week. Log every break.",
          reflection: "Where did the platform fight you, and where did it disappear?"
        },
        {
          id: "3.3", title: "AI-enhanced automations",
          intent: "Add a brain to the pipe. Not just data movement — analysis and decision. AI as a step in the workflow.",
          tools: ["Claude API", "Your automation platform"],
          prompts: [
            { id: "3.3A", title: "Your prompt", body: "" },
            { id: "3.3B", title: "Your second prompt", body: "" }
          ],
          deliverables: [
            "An AI-in-the-loop step inserted into one of your automations.",
            "A prompt + guardrails spec for that step (inputs, outputs, failure modes)."
          ],
          practice: "Add an AI judgment step to your week-3.2 automation. Compare 20 runs to your manual version.",
          reflection: "Where did AI judgment beat yours, and where did it hallucinate?"
        },
        {
          id: "3.4", title: "Error handling & monitoring",
          intent: "Automations that break silently are worse than no automation. Build in detection, alerting, and graceful failure from day one.",
          tools: ["Your automation platform", "Slack / email alerts"],
          prompts: [
            { id: "3.4A", title: "Your prompt", body: "" },
            { id: "3.4B", title: "Your second prompt", body: "" }
          ],
          deliverables: [
            "Monitoring layer on every live automation: health check, error alert, retry logic.",
            "An operations dashboard showing run-rate, failure rate, last success per workflow."
          ],
          practice: "Break each of your automations on purpose. Confirm the alert fires.",
          reflection: "Which silent failure would have hurt the most? Document the near-miss."
        }
      ]
    },
    {
      n: "04", phase: "Compound Systems", title: "Cross-functional coordination.",
      promise: "You see across every function in real time. Dashboards, scorecards, and accountability systems that keep everyone aligned without more meetings.",
      capstone: "A live operational scorecard, an accountability system tied to it, a capacity model, and a 2-page executive brief — all running from real data.",
      sessions: [
        {
          id: "4.1", title: "Operational scorecards",
          intent: "Are we on track? Green, yellow, or red. No interpretation required. The same data, the same definitions, every week.",
          tools: ["Claude", "Google Sheets / Looker"],
          prompts: [
            { id: "4.1A", title: "Your prompt", body: "" },
            { id: "4.1B", title: "Your second prompt", body: "" }
          ],
          deliverables: [
            "An operational scorecard with metrics, definitions, owners, and traffic-light thresholds.",
            "A weekly auto-fill workflow that pulls live data into the scorecard."
          ],
          practice: "Publish the scorecard to your team. Defend every metric on it.",
          reflection: "Which metric are you afraid to display? Display it next."
        },
        {
          id: "4.2", title: "Accountability systems",
          intent: "Scorecards show status. Accountability systems drive action. When red appears, who owns the response, and does it actually happen?",
          tools: ["Claude", "Your task system"],
          prompts: [
            { id: "4.2A", title: "Your prompt", body: "" },
            { id: "4.2B", title: "Your second prompt", body: "" }
          ],
          deliverables: [
            "Owner-per-metric register tied to the scorecard.",
            "Auto-generated response template: when red, what gets posted, by whom, by when."
          ],
          practice: "Run one full red-light cycle: detect → notify → respond → close. Time it.",
          reflection: "Which red went uncovered for the longest? Why?"
        },
        {
          id: "4.3", title: "Resource planning & capacity",
          intent: "Stop discovering you are overcommitted after things start breaking. Capacity models, allocation tracking, forward-looking pressure forecasts.",
          tools: ["Google Sheets", "Claude"],
          prompts: [
            { id: "4.3A", title: "Your prompt", body: "" },
            { id: "4.3B", title: "Your second prompt", body: "" }
          ],
          deliverables: [
            "Capacity model showing committed vs available hours per person, per week, 6 weeks out.",
            "Overload-detection rule: trigger condition, signal, owner."
          ],
          practice: "Forecast next month's capacity. Check it against what actually happens.",
          reflection: "Where was the model wrong, and what signal did you miss?"
        },
        {
          id: "4.4", title: "Executive reporting",
          intent: "A 2-page brief a CEO can read in 5 minutes. Status, risk, ask. No filler.",
          tools: ["Claude"],
          prompts: [
            { id: "4.4A", title: "Your prompt", body: "" },
            { id: "4.4B", title: "Your second prompt", body: "" }
          ],
          deliverables: [
            "Executive brief generator: dashboard data → 2-page document.",
            "A delivered brief, marked up by an executive, with their edits captured."
          ],
          practice: "Send one. Ask for one piece of feedback. Apply it next week.",
          reflection: "What did the executive cut that you thought was essential?"
        }
      ]
    },
    {
      n: "05", phase: "Launch", title: "Operator playbook.",
      promise: "Package everything into a portable toolkit. Not tied to one company. This is your operating system as an operator, and it goes wherever you go.",
      capstone: "A portable operator playbook (20+ templates, diagnostic framework, implementation toolkit, portfolio) ready to deploy in any organization.",
      sessions: [
        {
          id: "5.1", title: "Playbook assembly",
          intent: "Organize four weeks of work into a structured, deployable kit. Templates, prompts, runbooks — indexed and explained.",
          tools: ["Notion / Google Docs"],
          prompts: [
            { id: "5.1A", title: "Your prompt", body: "" },
            { id: "5.1B", title: "Your second prompt", body: "" }
          ],
          deliverables: [
            "A single index of every artifact you've shipped, by category.",
            "Three readme pages: how to use, when to use, what to expect."
          ],
          practice: "Hand the playbook to one peer cold. Watch them use it. Note every confusion.",
          reflection: "What was obvious to you and opaque to them?"
        },
        {
          id: "5.2", title: "Diagnostic toolkit",
          intent: "Walk into any business and find the problems within the first week. The four-gap diagnostic: visibility, accountability, capacity, documentation.",
          tools: ["Claude", "Appendix C"],
          prompts: [
            { id: "5.2A", title: "Your prompt", body: "" },
            { id: "5.2B", title: "Your second prompt", body: "" }
          ],
          deliverables: [
            "A 60-minute diagnostic script you can run on any operation.",
            "An output template: top three gaps, evidence, recommended first move."
          ],
          practice: "Run the diagnostic on your own operation. Then on a peer's. Compare findings.",
          reflection: "Which gap is hardest to see from the outside?"
        },
        {
          id: "5.3", title: "Implementation playbook",
          intent: "Diagnosing problems is half the job. Implementing solutions is the other half. A 30/60/90 plan you can adapt to any context.",
          tools: ["Claude"],
          prompts: [
            { id: "5.3A", title: "Your prompt", body: "" },
            { id: "5.3B", title: "Your second prompt", body: "" }
          ],
          deliverables: [
            "A 30/60/90 implementation template tied to the diagnostic.",
            "Stakeholder sequencing plan: who you talk to, in what order, with what ask."
          ],
          practice: "Pick one diagnostic finding. Write the 30-day plan. Defend it to a peer.",
          reflection: "What would slow this plan in a real organization that you didn't account for?"
        },
        {
          id: "5.4", title: "Portfolio & positioning",
          intent: "Evidence beats narrative. The case study from this cohort, written as if it were a real engagement. Because it was.",
          tools: ["Claude", "Appendix D"],
          prompts: [
            { id: "5.4A", title: "Your prompt", body: "" },
            { id: "5.4B", title: "Your second prompt", body: "" }
          ],
          deliverables: [
            "Portfolio: before/after metrics, systems built, efficiency gains documented.",
            "2-page case study: situation inherited, systems built, measurable results."
          ],
          practice: "Write the case study from this 5-week program. Send it to one peer for sharpening.",
          reflection: "What would you charge for this work next time?"
        }
      ]
    }
  ],
  appendices: [
    {
      id: "A", title: "Master prompt library",
      lede: "Your portable prompt set. As you finish each session, copy your best working prompt here. By the end of the cohort you will have a curated set you can carry across companies.",
      slots: [
        "Process extraction", "SOP generation", "Process optimization", "Drift detection",
        "Status updates", "Meeting recap", "Handoff", "Stakeholder matrix",
        "Automation design", "AI-in-the-loop", "Scorecard", "Executive brief"
      ]
    },
    {
      id: "B", title: "Tool stack",
      lede: "What you ran on. Document the actual tools you settled on. Future-you and your replacement will both want this.",
      layers: ["AI / Drafting", "Transcription", "Documentation", "Project / Tasks", "Automation", "Data / Sheets", "Communication", "Monitoring / Alerts", "Reporting", "Other"]
    },
    {
      id: "C", title: "Operational diagnostic",
      lede: "Score any operation in 60 minutes. Use this on your own, on a client's, or on a company you're thinking about joining. Score 1–5. Five is bulletproof. One is dangerous. Below three is the priority.",
      gaps: [
        { k: "Visibility", q: "Can leadership see what is actually happening across functions in real time, without manual rollups?" },
        { k: "Accountability", q: "When a metric goes red, is it obvious who owns the response, and does the response actually happen?" },
        { k: "Capacity", q: "Do you know who is over-allocated and where the next bottleneck will appear, before it appears?" },
        { k: "Documentation", q: "If a key person left tomorrow, would the work continue, or would three weeks of institutional knowledge walk out the door?" }
      ]
    },
    {
      id: "D", title: "Portfolio",
      lede: "The case for you. Point at this when someone asks what you actually did. Update it after every engagement for the rest of your career."
    }
  ]
};
