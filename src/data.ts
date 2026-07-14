import { Interview, Concept, BillingPlan, UserProfile } from './types';

export const initialInterviews: Interview[] = [
  {
    id: 'int-1',
    title: 'Acme Analytics PM: Tooling Frustrations',
    interviewee: 'Sarah Jenkins',
    role: 'Lead Product Manager',
    company: 'Acme Analytics',
    date: '2026-06-28',
    duration: '42 min',
    summary: 'Sarah highlighted major friction around sharing customer feedback with engineers. She describes a "manual tax" of exporting CSV files from Intercom and copy-pasting key quotes into Jira tickets, costing her 3 hours every week.',
    sentiment: 'constructive',
    quotesCount: 4,
    concepts: ['concept-1', 'concept-2', 'concept-4'],
    transcript: [
      {
        speaker: 'Sarah Jenkins',
        text: 'The absolute biggest bottleneck in my week is translating what customers actually want into something our engineering team can build. Right now, it is super fragmented.',
        timestamp: '02:15',
        insightId: 'ins-1-1'
      },
      {
        speaker: 'Interviewer',
        text: 'How do you handle that translation process currently?',
        timestamp: '03:40'
      },
      {
        speaker: 'Sarah Jenkins',
        text: 'Honestly, it is a manual tax. I scroll through Intercom conversations, highlight the pain points, export them as a CSV, and then copy-paste the exact quotes into Jira tickets. I call it the spreadsheet tax because it feels like a physical toll on my productivity. I waste about 3 hours every single Friday just doing this.',
        timestamp: '04:10',
        insightId: 'ins-1-2'
      },
      {
        speaker: 'Sarah Jenkins',
        text: 'And then, when engineers look at the Jira tickets, they ask for context. So I have to find the original customer email again. We are building in silos. Our developers never talk to clients, so they lack empathy for why a feature actually matters.',
        timestamp: '11:45',
        insightId: 'ins-1-3'
      },
      {
        speaker: 'Sarah Jenkins',
        text: 'If there was a system that clustered similar feature requests automatically and let engineers hover over a ticket to hear the actual frustration in the client\'s own words, that would be a absolute game-changer.',
        timestamp: '28:30',
        insightId: 'ins-1-4'
      }
    ]
  },
  {
    id: 'int-2',
    title: 'FintechFlow Solo Founder: Pricing Confusion',
    interviewee: 'Marcus Vance',
    role: 'Solo Founder',
    company: 'FintechFlow',
    date: '2026-07-02',
    duration: '31 min',
    summary: 'Marcus noticed a 35% drop-off on his checkout page. After doing 10 user interviews, he realized clients are incredibly confused by the pricing tiers. They feel they might be overpaying for features they don\'t need, leading to pricing anxiety.',
    sentiment: 'constructive',
    quotesCount: 3,
    concepts: ['concept-3', 'concept-5'],
    transcript: [
      {
        speaker: 'Marcus Vance',
        text: 'Our conversion rates were solid until users reached the checkout page. There, we hit a brick wall. A 35% drop-off was keeping me up at night.',
        timestamp: '01:45',
        insightId: 'ins-2-1'
      },
      {
        speaker: 'Marcus Vance',
        text: 'I called up 5 users who abandoned their carts, and they all said the same thing: "I don\'t understand what I am paying for." Our tier names like Pro, Enterprise, and Growth are meaningless. They suffer from severe pricing complexity. They worry about hidden overages.',
        timestamp: '06:12',
        insightId: 'ins-2-2'
      },
      {
        speaker: 'Interviewer',
        text: 'What was their primary concern about the tiers?',
        timestamp: '08:00'
      },
      {
        speaker: 'Marcus Vance',
        text: 'They felt forced into the $79/mo tier just to get one simple export feature, and they felt resentful. They want predictable, transparent pricing without having to negotiate or feel like they\'re being squeezed.',
        timestamp: '14:25',
        insightId: 'ins-2-3'
      }
    ]
  },
  {
    id: 'int-3',
    title: 'VercelLabs UX Architect: Dashboard Overwhelm',
    interviewee: 'Elena Rostova',
    role: 'Principal UX Architect',
    company: 'VercelLabs',
    date: '2026-07-05',
    duration: '48 min',
    summary: 'Elena conducted a research cycle on their analytics dashboard. She discovered users feel a sense of "cognitive overwhelm". The dashboard has 24 different charts, but users only look at two. They are suffering from dashboard fatigue.',
    sentiment: 'neutral',
    quotesCount: 3,
    concepts: ['concept-4', 'concept-6'],
    transcript: [
      {
        speaker: 'Elena Rostova',
        text: 'We spent six months building this incredibly powerful dashboard with real-time streaming charts. We thought users would love the fidelity. But in usability testing, they just stared blankly.',
        timestamp: '08:20',
        insightId: 'ins-3-1'
      },
      {
        speaker: 'Elena Rostova',
        text: 'One PM literally told me: "This is beautiful, but I have no idea what action I am supposed to take from it." They are suffering from dashboard overwhelm. There are 24 charts vying for their attention. They are looking for simple signals, not firehoses of raw data.',
        timestamp: '15:40',
        insightId: 'ins-3-2'
      },
      {
        speaker: 'Elena Rostova',
        text: 'We realized that instead of showing more charts, we need to synthesize the data. Instead of showing 10 graphs of system errors, we should just show one text line that says: "Your database latency spiked by 12% because of the 9:00 AM cron job. Click here to optimize."',
        timestamp: '22:15',
        insightId: 'ins-3-3'
      }
    ]
  },
  {
    id: 'int-4',
    title: 'LinearClone Eng Lead: Integration Gaps',
    interviewee: 'David Chen',
    role: 'VP of Engineering',
    company: 'LinearClone',
    date: '2026-07-08',
    duration: '35 min',
    summary: 'David discussed why his team hesitates to adopt new feedback tools. They are absolutely allergic to adding another standalone tab to their browser. Any tool they use MUST integrate directly into Slack or GitHub, or it dies in 2 weeks.',
    sentiment: 'constructive',
    quotesCount: 3,
    concepts: ['concept-1', 'concept-2'],
    transcript: [
      {
        speaker: 'David Chen',
        text: 'Our team is already context-switching 50 times a day. If you tell my developers to open a new browser tab to check customer feedback, they will mutiny. It is just not going to happen.',
        timestamp: '04:50',
        insightId: 'ins-4-1'
      },
      {
        speaker: 'David Chen',
        text: 'We suffer from Slack exhaustion, yet Slack is where we live. If user feedback doesn\'t pipe directly into our dedicated triage channel with rich previews, we will never see it. The friction of adopting disconnected tools is just too high.',
        timestamp: '12:18',
        insightId: 'ins-4-2'
      },
      {
        speaker: 'David Chen',
        text: 'When we have to manually sync feedback to GitHub Issues, it adds a layer of dread. We need automatic, intelligent syncing that groups duplicate issues so we aren\'t triaging the same feedback three times.',
        timestamp: '21:05',
        insightId: 'ins-4-3'
      }
    ]
  },
  {
    id: 'int-5',
    title: 'StripeCraft Marketing Lead: Onboarding Friction',
    interviewee: 'Chloe Dubois',
    role: 'Growth Marketing Director',
    company: 'StripeCraft',
    date: '2026-07-10',
    duration: '39 min',
    summary: 'Chloe shared insights from high-drop-off points in their signup funnel. Users abandon during the setup wizard because it requests domain configuration before they\'ve even seen the inside of the dashboard. They want a risk-free playground first.',
    sentiment: 'constructive',
    quotesCount: 3,
    concepts: ['concept-5', 'concept-6'],
    transcript: [
      {
        speaker: 'Chloe Dubois',
        text: 'We noticed a massive 42% drop-off right at step 3 of our setup wizard. That is when we ask them to configure their DNS records.',
        timestamp: '03:10',
        insightId: 'ins-5-1'
      },
      {
        speaker: 'Chloe Dubois',
        text: 'They haven\'t even experienced the product value yet, and we are asking them to do IT administration! They hit onboarding friction because they don\'t trust us enough yet to touch their domain settings. They want a sandbox to play first.',
        timestamp: '14:30',
        insightId: 'ins-5-2'
      },
      {
        speaker: 'Chloe Dubois',
        text: 'If we let them input dummy data, explore a fully populated demo account, and then prompt DNS configuration only when they click "Go Live", our conversion rates would skyrocket.',
        timestamp: '25:40',
        insightId: 'ins-5-3'
      }
    ]
  }
];

export const initialConcepts: Concept[] = [
  {
    id: 'concept-1',
    name: 'Manual Export Tax',
    description: 'The recurring time tax product and feedback managers pay by manually copying quotes, exporting CSVs, and translating feedback between feedback tools and task trackers.',
    frequency: 8,
    category: 'friction',
    timeline: [
      { month: 'Feb', count: 1 },
      { month: 'Mar', count: 3 },
      { month: 'Apr', count: 2 },
      { month: 'May', count: 5 },
      { month: 'Jun', count: 8 }
    ],
    quotes: [
      {
        interviewId: 'int-1',
        interviewee: 'Sarah Jenkins',
        company: 'Acme Analytics',
        quote: 'Honestly, it is a manual tax. I scroll through Intercom conversations, highlight the pain points, export them as a CSV, and then copy-paste the exact quotes into Jira tickets.',
        timestamp: '04:10'
      },
      {
        interviewId: 'int-4',
        interviewee: 'David Chen',
        company: 'LinearClone',
        quote: 'When we have to manually sync feedback to GitHub Issues, it adds a layer of dread. We need automatic, intelligent syncing.',
        timestamp: '21:05'
      }
    ],
    similarityWithOthers: [
      { conceptId: 'concept-2', score: 0.82 },
      { conceptId: 'concept-4', score: 0.45 }
    ],
    markdownInsight: `### Synthesis: The Hidden "Export Tax"

Across multiple interviews with product and engineering leaders, we see a **recurring operational bottleneck** where managers waste between **3-5 hours weekly** acting as manual human routers between customer support lines (Intercom/Zendesk) and tracking backlogs (Jira/GitHub).

#### Core Themes:
1. **Spreadsheet Exhaustion**: Exporting CSV files is a temporary workaround that leads to static, outdated copies of customer sentiment.
2. **Loss of Human Context**: Once an email quote is pasted into a plain text ticket, developers lose the original tone, urgency, and customer background, causing back-and-forth alignment meetings.
3. **Double Triaging**: Teams spend unnecessary cycles triaging the same customer complaint in multiple channels due to a lack of a unified semantic database.

#### Strategic Recommendation:
Implement a **live semantic syncer** that hooks directly into the support queues, automatically matching incoming user quotes with existing product issues in Linear or Jira.`
  },
  {
    id: 'concept-2',
    name: 'Collaboration Silos',
    description: 'The visual and communication chasm between client-facing PMs/Designers and technical developers. Developers rarely interact with customers directly, leading to an empathy gap.',
    frequency: 6,
    category: 'workflow',
    timeline: [
      { month: 'Feb', count: 2 },
      { month: 'Mar', count: 1 },
      { month: 'Apr', count: 4 },
      { month: 'May', count: 3 },
      { month: 'Jun', count: 6 }
    ],
    quotes: [
      {
        interviewId: 'int-1',
        interviewee: 'Sarah Jenkins',
        company: 'Acme Analytics',
        quote: 'Our developers never talk to clients, so they lack empathy for why a feature actually matters.',
        timestamp: '11:45'
      },
      {
        interviewId: 'int-4',
        interviewee: 'David Chen',
        company: 'LinearClone',
        quote: 'If you tell my developers to open a new browser tab to check customer feedback, they will mutiny. It is just not going to happen.',
        timestamp: '04:50'
      }
    ],
    similarityWithOthers: [
      { conceptId: 'concept-1', score: 0.82 },
      { conceptId: 'concept-4', score: 0.51 }
    ],
    markdownInsight: `### Synthesis: Bridging the Developer Empathy Gap

Engineers make dozens of micro-decisions during implementation. Without direct contact with customer pain, they default to the technically easiest route rather than the most user-centric one.

#### Key Findings:
- **Developer Resistance to New Tools**: Developers do not want to check standalone dashboards. They live in IDEs, GitHub, and terminal environments.
- **Lost Sentiment**: Technical specifications focus on "what" to build but strip away the emotional "why" (e.g., a customer being unable to complete their weekly report on time).
- **The "Broken Telephone" Effect**: PMs translate emails into tickets, which are then triaged, leading to diluted specifications.

#### Actionable Guidance:
Embed rich, clickable audio clips or highlighted transcript quotes directly inside Jira cards or Slack webhook notifications, bringing the client's actual voice into the development sprint.`
  },
  {
    id: 'concept-3',
    name: 'Pricing Anxiety',
    description: 'Severe psychological blockages at checkout due to non-transparent pricing tiers, meaningless names (Pro vs Premium), and fear of unexpected overage charges.',
    frequency: 11,
    category: 'friction',
    timeline: [
      { month: 'Feb', count: 4 },
      { month: 'Mar', count: 6 },
      { month: 'Apr', count: 8 },
      { month: 'May', count: 9 },
      { month: 'Jun', count: 11 }
    ],
    quotes: [
      {
        interviewId: 'int-2',
        interviewee: 'Marcus Vance',
        company: 'FintechFlow',
        quote: 'They suffer from severe pricing complexity. They worry about hidden overages... they want predictable, transparent pricing without having to negotiate.',
        timestamp: '06:12'
      },
      {
        interviewId: 'int-2',
        interviewee: 'Marcus Vance',
        company: 'FintechFlow',
        quote: 'They felt forced into the $79/mo tier just to get one simple export feature, and they felt resentful.',
        timestamp: '14:25'
      }
    ],
    similarityWithOthers: [
      { conceptId: 'concept-5', score: 0.74 }
    ],
    markdownInsight: `### Synthesis: The Rise of Pricing Tier Anxiety

Analyzing checkout funnel abandonment reveals that cart abandonment isn't just a pricing issue—it is a **clarity and trust issue**. 

#### Psychological Obstacles Identified:
1. **Feature Gating Resentment**: Forcing users to buy a high premium tier just to access one basic utility (like CSV export) triggers buyer remorse and drop-off.
2. **Fear of the Unknown**: Lack of documentation on overages (e.g. "What happens if I exceed 10,000 requests?") triggers severe anxiety.
3. **Generic Tier Names**: High-converting pages avoid terms like "Growth Plan" and instead use plain language indicating WHO the plan is tailored for (e.g. "For Single Founders").

#### Recommendation:
Create an interactive sliding calculator on the pricing page. Let users check exactly what their bill will look like based on usage limits.`
  },
  {
    id: 'concept-4',
    name: 'Dashboard Overwhelm',
    description: 'Cognitive paralysis experienced by users when faced with excessive visual data, crowded chart interfaces, and a lack of synthesized textual take-aways.',
    frequency: 14,
    category: 'friction',
    timeline: [
      { month: 'Feb', count: 5 },
      { month: 'Mar', count: 8 },
      { month: 'Apr', count: 11 },
      { month: 'May', count: 12 },
      { month: 'Jun', count: 14 }
    ],
    quotes: [
      {
        interviewId: 'int-3',
        interviewee: 'Elena Rostova',
        company: 'VercelLabs',
        quote: 'One PM literally told me: "This is beautiful, but I have no idea what action I am supposed to take from it." They are suffering from dashboard overwhelm.',
        timestamp: '15:40'
      },
      {
        interviewId: 'int-3',
        interviewee: 'Elena Rostova',
        company: 'VercelLabs',
        quote: 'We realized that instead of showing more charts, we need to synthesize the data. Instead of showing 10 graphs of system errors, we should just show one text line.',
        timestamp: '22:15'
      }
    ],
    similarityWithOthers: [
      { conceptId: 'concept-6', score: 0.68 },
      { conceptId: 'concept-2', score: 0.51 }
    ],
    markdownInsight: `### Synthesis: Chart Fatigue and Dashboard Overwhelm

Modern SaaS companies have over-indexed on showing charts and graphs. Data density is often treated as a proxy for product value, resulting in dashboards that users active avoid.

#### Patterns of Overwhelm:
- **Blank Stares in Testing**: Users are fascinated by shiny graphs initially but are unable to extract decisions from them.
- **Data Exhaustion**: Users complain that dashboards feel like "another screen of work" rather than a supportive copilot.
- **Need for Written Directives**: The highly-rated features in user trials are not the graphs, but rather the single-sentence bullet summaries explaining *why* the metrics changed.

#### Architectural Action Plan:
Adopt a "Text-First, Chart-Second" philosophy. Introduce a daily AI briefing widget that summarizes complex data anomalies into conversational, human sentences.`
  },
  {
    id: 'concept-5',
    name: 'Onboarding Activation Barrier',
    description: 'Dropoff occurring in the first session when a product demands high-friction configurations (like DNS mapping, SDK installation, credit cards) before providing any value.',
    frequency: 9,
    category: 'need',
    timeline: [
      { month: 'Feb', count: 2 },
      { month: 'Mar', count: 4 },
      { month: 'Apr', count: 6 },
      { month: 'May', count: 7 },
      { month: 'Jun', count: 9 }
    ],
    quotes: [
      {
        interviewId: 'int-5',
        interviewee: 'Chloe Dubois',
        company: 'StripeCraft',
        quote: 'They haven\'t even experienced the product value yet, and we are asking them to do IT administration! They hit onboarding friction because they don\'t trust us enough yet.',
        timestamp: '14:30'
      }
    ],
    similarityWithOthers: [
      { conceptId: 'concept-3', score: 0.74 },
      { conceptId: 'concept-6', score: 0.55 }
    ],
    markdownInsight: `### Synthesis: Friction in the Initial 10 Minutes

The "First Time User Experience" is the most vulnerable phase of a customer's lifecycle. Demanding administrative tasks early on kills momentum.

#### Observations:
- **Trust Deficit**: Customers are wary of spending 20 minutes setting up a tool they might delete in 5.
- **The Sandbox Solution**: High-converting applications let users play with fully populated mock templates first, showing them "what their future looks like" with the tool.
- **Progressive Disclosure**: Push technical setups (DNS, billing, integrations) to later sessions after the initial "Aha!" moment is achieved.

#### Proposed UX Redesign:
Create a "Simulated Playground" route where new signups can click through mock analytics and perform edits, establishing the emotional value before requiring technical set-up.`
  },
  {
    id: 'concept-6',
    name: 'Need for Written Syntheses',
    description: 'A growing user demand for quick, natural language summaries of complex system activities or feedback, as opposed to having to interpret dense metrics or raw timelines.',
    frequency: 7,
    category: 'delighter',
    timeline: [
      { month: 'Feb', count: 1 },
      { month: 'Mar', count: 3 },
      { month: 'Apr', count: 4 },
      { month: 'May', count: 5 },
      { month: 'Jun', count: 7 }
    ],
    quotes: [
      {
        interviewId: 'int-3',
        interviewee: 'Elena Rostova',
        company: 'VercelLabs',
        quote: 'Instead of showing 10 graphs of system errors, we should just show one text line that says: "Your database latency spiked by 12% because of the 9:00 AM cron job."',
        timestamp: '22:15'
      }
    ],
    similarityWithOthers: [
      { conceptId: 'concept-4', score: 0.68 },
      { conceptId: 'concept-5', score: 0.55 }
    ],
    markdownInsight: `### Synthesis: Shift from Visual Charts to Natural Language Insights

As systems grow in complexity, the primary bottleneck becomes cognitive bandwidth. Users no longer want to analyze graphs; they want answers.

#### Core Customer Requests:
- **"Tell me what to fix"**: Users prefer a conversational diagnostic to a high-fidelity line chart.
- **Daily Digest Emails**: A single paragraph summarizing major updates is read 10x more than a full interactive dashboard.
- **Semantic Overlaps**: Users want to know how the current feedback correlates with events from two months ago.

#### UX Guidelines:
Leverage natural language generation to provide contextual alerts. Ensure every chart has a "TL;DR" caption that summarizes its primary trend in plain English.`
  }
];

export const billingPlans: BillingPlan[] = [
  {
    name: 'Sandbox',
    price: '₹0',
    interval: 'month',
    features: [
      '3 Customer Interviews',
      'Interactive Knowledge Graph (Basic)',
      '3 Core Concept Extractions',
      'Slack Notification Previews',
      '7-day Retention Limit'
    ],
    isPro: false,
    limitText: '3 interviews limit'
  },
  {
    name: 'Synthesizer Pro',
    price: '₹2,000',
    interval: 'month',
    features: [
      'Unlimited Customer Interviews',
      'Advanced 3D Knowledge Graph',
      'Unlimited Concept Clustering',
      'Automatic Linear & Jira Syncing',
      'Semantic Similarity Filters',
      'Team Collaboration Workspace',
      'Full History Backups',
      'Custom GPT/Claude Workspace Export'
    ],
    isPro: true,
    limitText: 'Unlimited synthesis'
  }
];

export const defaultProfile: UserProfile = {
  name: 'Alex Rivera',
  email: 'alex@debrief.ai',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&h=256&auto=format&fit=crop',
  role: 'Product Designer & Solo Founder',
  company: 'SynapseLabs',
  notificationSettings: {
    weeklyDigest: true,
    realtimeAlerts: true,
    workspaceActivity: false
  }
};
