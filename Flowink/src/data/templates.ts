import {
  CustomPalette,
  DiagramMode,
  DiagramTheme,
  DiagramThemeId,
  EdgeRouting,
  FloatingText,
  GroupBox,
  LayoutDirection,
  NodeStyleOverride,
} from '../types/diagram';

export type TemplateCategory =
  | 'all'
  | 'it-system'
  | 'algorithms'
  | 'business'
  | 'erd-uml'
  | 'mindmaps';

export interface StarterTemplate {
  id: string;
  name: string;
  description: string;
  category: Exclude<TemplateCategory, 'all'>;
  mode: DiagramMode;
  direction?: LayoutDirection;
  routing?: EdgeRouting;
  code: string;
  nodeStyles?: Record<string, NodeStyleOverride>;
  groups?: GroupBox[];
  texts?: FloatingText[];
}

export const DEFAULT_FLOWCHART_CODE = `([Start]) -> [/Enter Email & Password/]
[/Enter Email & Password/] -> {Valid Credentials?}
{Valid Credentials?} -- Yes --> [Generate JWT Session]
{Valid Credentials?} -- No --> [Show Auth Error]
[Show Auth Error] -. Retry .-> [/Enter Email & Password/]
[Generate JWT Session] -> [(Audit Log DB)]
[Generate JWT Session] ==> ([Open Dashboard])`;

export const DEFAULT_MINDMAP_CODE = `Semester Exam Plan
  Core Subjects
    Data Structures
    Operating Systems
    Computer Networks
  Active Recall
    Flashcards Deck
    Teach-Back Notes
  Practice Drills
    Past Exam Papers
    Timed Mock Tests`;

export const STARTER_TEMPLATES: StarterTemplate[] = [
  /* ===================== IT & SYSTEM ===================== */
  {
    id: 'user-auth',
    name: 'User Authentication Flow',
    description: 'Login form, credential verification, session token, and error retry loop.',
    category: 'it-system',
    mode: 'flowchart',
    direction: 'TB',
    code: `([Start]) -> [/Enter Email & Password/]
[/Enter Email & Password/] -> {Valid Credentials?}
{Valid Credentials?} -- Yes --> [Generate JWT Session]
{Valid Credentials?} -- No --> [Show Auth Error]
[Show Auth Error] -. Retry .-> [/Enter Email & Password/]
[Generate JWT Session] -> [(Audit Log DB)]
[Generate JWT Session] ==> ([Open Dashboard])`,
  },
  {
    id: 'crud-api',
    name: 'REST CRUD API Lifecycle',
    description: 'Client request through auth middleware, validation, database write, and JSON response.',
    category: 'it-system',
    mode: 'flowchart',
    direction: 'TB',
    code: `([API Request]) -> [[Auth Middleware]]
[[Auth Middleware]] -> {Authorized?}
{Authorized?} -- No --> ([401 Unauthorized])
{Authorized?} -- Yes --> [Validate Payload]
[Validate Payload] -> {Schema Valid?}
{Schema Valid?} -- No --> ([400 Bad Request])
{Schema Valid?} -- Yes --> [(Primary Database)]
[(Primary Database)] -> [/Serialize JSON/]
[/Serialize JSON/] ==> ([200 OK Response])`,
  },
  {
    id: 'cicd-pipeline',
    name: 'CI/CD Deployment Pipeline',
    description: 'Automated lint, test, container build, staging verification, and production rollout.',
    category: 'it-system',
    mode: 'flowchart',
    direction: 'LR',
    code: `([Git Push]) -> {{Install & Lint}}
{{Install & Lint}} -> [Run Unit Tests]
[Run Unit Tests] -> {Tests Pass?}
{Tests Pass?} -- No --> [Notify Slack]
{Tests Pass?} -- Yes --> [Build Docker Image]
[Build Docker Image] -> [[Deploy Staging]]
[[Deploy Staging]] -> {Smoke Tests OK?}
{Smoke Tests OK?} == Yes ==> ([Release Production])
{Smoke Tests OK?} -. No / Rollback .-> [Notify Slack]`,
  },
  {
    id: 'microservices-arch',
    name: 'Microservices Architecture',
    description: 'Web & mobile clients routed through API gateway to backend services and data stores.',
    category: 'it-system',
    mode: 'flowchart',
    direction: 'TB',
    code: `[Web Client] -> [API Gateway]
[Mobile App] -> [API Gateway]
[API Gateway] -> [Auth Shield]
[Auth Shield] -> [Order Service]
[Auth Shield] -> [Payment Service]
[Order Service] -> [(Orders DB)]
[Payment Service] -> [Cloud Queue]`,
    nodeStyles: {
      'web-client': { shape: 'browser', fill: '#A5E3FF' },
      'mobile-app': { shape: 'mobile', fill: '#FFD17A' },
      'api-gateway': { shape: 'uml-component', fill: '#C6F662' },
      'auth-shield': { shape: 'shield', fill: '#FF7A59', textColor: '#111111' },
      'order-service': { shape: 'cloud-server', fill: '#FFFDF7' },
      'payment-service': { shape: 'cloud-server', fill: '#FFFDF7' },
      'cloud-queue': { shape: 'cloud', fill: '#B6A1FF' },
    },
  },
  {
    id: 'incident-response',
    name: 'Incident Response Runbook',
    description: 'Alert triage, severity classification, mitigation, and postmortem documentation.',
    category: 'it-system',
    mode: 'flowchart',
    direction: 'TB',
    code: `([Alert Triggered]) -> [/Inspect Metrics/]
[/Inspect Metrics/] -> {Severity P1?}
{Severity P1?} -- Yes --> [Page On-Call Lead]
{Severity P1?} -- No --> [Assign Sprint Ticket]
[Page On-Call Lead] -> [[Run Mitigation]]
[[Run Mitigation]] -> {Service Healthy?}
{Service Healthy?} -. No / Escalate .-> [Page On-Call Lead]
{Service Healthy?} -- Yes --> [Write Postmortem]
[Write Postmortem] ==> ([Incident Closed])`,
    nodeStyles: {
      'write-postmortem': { shape: 'document', fill: '#FFD17A' },
    },
  },

  /* ===================== ALGORITHMS ===================== */
  {
    id: 'binary-search',
    name: 'Binary Search Algorithm',
    description: 'Divide-and-conquer lookup on a sorted array with O(log n) step tracing.',
    category: 'algorithms',
    mode: 'flowchart',
    direction: 'TB',
    code: `([Start]) -> {{low = 0, high = n - 1}}
{{low = 0, high = n - 1}} -> {low <= high?}
{low <= high?} -- No --> ([Return -1])
{low <= high?} -- Yes --> [mid = (low + high) / 2]
[mid = (low + high) / 2] -> {arr[mid] == target?}
{arr[mid] == target?} == Yes ==> ([Return mid])
{arr[mid] == target?} -- No --> {arr[mid] < target?}
{arr[mid] < target?} -- Yes --> [low = mid + 1]
{arr[mid] < target?} -- No --> [high = mid - 1]
[low = mid + 1] -. Loop .-> {low <= high?}
[high = mid - 1] -. Loop .-> {low <= high?}`,
  },
  {
    id: 'merge-sort',
    name: 'Merge Sort Recursion',
    description: 'Split array into halves, recursively sort subarrays, and merge in linear time.',
    category: 'algorithms',
    mode: 'flowchart',
    direction: 'TB',
    code: `([MergeSort(arr)]) -> {len(arr) <= 1?}
{len(arr) <= 1?} -- Yes --> ([Return arr])
{len(arr) <= 1?} -- No --> [Split Left & Right]
[Split Left & Right] -> [[Sort Left Half]]
[Split Left & Right] -> [[Sort Right Half]]
[[Sort Left Half]] -> [Merge Sorted Halves]
[[Sort Right Half]] -> [Merge Sorted Halves]
[Merge Sorted Halves] ==> ([Return Merged])`,
  },
  {
    id: 'backoff-retry',
    name: 'Exponential Backoff Retry',
    description: 'Resilient API retry loop with jitter delay and dead-letter queue fallback.',
    category: 'algorithms',
    mode: 'flowchart',
    direction: 'TB',
    code: `([Send Request]) -> {{attempt = 1}}
{{attempt = 1}} -> [Call Upstream API]
[Call Upstream API] -> {HTTP 2xx?}
{HTTP 2xx?} == Yes ==> ([Return Payload])
{HTTP 2xx?} -- No --> {attempt < maxRetries?}
{attempt < maxRetries?} -- No --> [(Dead Letter Queue)]
{attempt < maxRetries?} -- Yes --> [Wait 2^attempt + Jitter]
[Wait 2^attempt + Jitter] -. Retry .-> [Call Upstream API]`,
    nodeStyles: {
      'wait-2-attempt-jitter': { shape: 'delay', fill: '#FFD17A' },
    },
  },

  /* ===================== BUSINESS ===================== */
  {
    id: 'ecommerce-checkout',
    name: 'E-Commerce Checkout',
    description: 'Cart review, coupon check, payment authorization, inventory lock, and shipping.',
    category: 'business',
    mode: 'flowchart',
    direction: 'TB',
    code: `([Review Cart]) -> [/Shipping Address/]
[/Shipping Address/] -> {Coupon Applied?}
{Coupon Applied?} -- Yes --> [Apply Discount]
{Coupon Applied?} -- No --> [Calculate Total]
[Apply Discount] -> [Calculate Total]
[Calculate Total] -> [[Charge Payment]]
[[Charge Payment]] -> {Approved?}
{Approved?} -. No / Retry .-> [/Shipping Address/]
{Approved?} -- Yes --> [(Reserve Stock)]
[(Reserve Stock)] -> [Generate Invoice]
[Generate Invoice] ==> ([Order Confirmed])`,
    nodeStyles: {
      'generate-invoice': { shape: 'document', fill: '#FFD17A' },
    },
  },
  {
    id: 'saas-onboarding',
    name: 'SaaS User Onboarding',
    description: 'Self-serve signup funnel with workspace setup, activation check, and lifecycle nudges.',
    category: 'business',
    mode: 'flowchart',
    direction: 'LR',
    code: `([Sign Up]) -> [Create Workspace]
[Create Workspace] -> [Interactive Tour]
[Interactive Tour] -> {First Project Created?}
{First Project Created?} == Yes ==> ([Activated User])
{First Project Created?} -- No --> [Wait 24 Hours]
[Wait 24 Hours] -. Nudge .-> [Send Tips Email]
[Send Tips Email] -> ([Re-engage])`,
    nodeStyles: {
      'wait-24-hours': { shape: 'delay', fill: '#FFD17A' },
    },
  },
  {
    id: 'support-escalation',
    name: 'Customer Support Triage',
    description: 'Incoming ticket routing across self-service docs, Tier-1 agents, and Engineering.',
    category: 'business',
    mode: 'flowchart',
    direction: 'TB',
    code: `([Ticket Opened]) -> [/Classify Issue/]
[/Classify Issue/] -> {Billing or Bug?}
{Billing or Bug?} -- Billing --> [Billing Desk]
{Billing or Bug?} -- Bug --> [Tier-1 Support]
[Tier-1 Support] -> {Reproducible?}
{Reproducible?} -- Yes --> [Engineering Escalation]
{Reproducible?} -- No --> [Request Logs]
[Billing Desk] ==> ([Ticket Resolved])
[Engineering Escalation] ==> ([Ticket Resolved])`,
    nodeStyles: {
      'billing-desk': { shape: 'user-card', fill: '#A5E3FF' },
      'tier-1-support': { shape: 'user-card', fill: '#FFD17A' },
      'engineering-escalation': { shape: 'user-card', fill: '#B6A1FF' },
    },
  },

  /* ===================== ERD & UML ===================== */
  {
    id: 'erd-ecommerce',
    name: 'E-Commerce ERD Schema',
    description: 'Entity-Relationship diagram with entities, weak entities, key attributes, and relations.',
    category: 'erd-uml',
    mode: 'flowchart',
    direction: 'LR',
    code: `[CUSTOMER] --- 1:N --- [places]
[places] --- N:1 --- [ORDER]
[CUSTOMER] --- [customer_id]
[CUSTOMER] --- [email]
[ORDER] --- 1:N --- [contains]
[contains] --- N:1 --- [ORDER_ITEM]
[ORDER_ITEM] --- [qty]`,
    nodeStyles: {
      customer: { shape: 'erd-entity', fill: '#C6F662' },
      order: { shape: 'erd-entity', fill: '#A5E3FF' },
      'order-item': { shape: 'erd-weak-entity', fill: '#FFD17A' },
      places: { shape: 'erd-relationship', fill: '#B6A1FF' },
      contains: { shape: 'erd-relationship', fill: '#B6A1FF' },
      'customer-id': { shape: 'erd-key-attribute', fill: '#FFFDF7' },
      email: { shape: 'erd-attribute', fill: '#FFFDF7' },
      qty: { shape: 'erd-attribute', fill: '#FFFDF7' },
    },
  },
  {
    id: 'uml-class-library',
    name: 'Library UML Class Diagram',
    description: 'Object-oriented domain classes, interfaces, and service package boundaries.',
    category: 'erd-uml',
    mode: 'flowchart',
    direction: 'TB',
    code: `[LibraryPackage] -> [BookService]
[BookService] -> [IPaymentGateway]
[BookService] -> [Member]
[BookService] -> [LoanRecord]
[LoanRecord] -> [Book]`,
    nodeStyles: {
      librarypackage: { shape: 'uml-package', fill: '#FFD17A' },
      bookservice: { shape: 'uml-class', fill: '#C6F662' },
      ipaymentgateway: { shape: 'uml-interface', fill: '#B6A1FF' },
      member: { shape: 'uml-class', fill: '#A5E3FF' },
      loanrecord: { shape: 'uml-class', fill: '#FFFDF7' },
      book: { shape: 'uml-class', fill: '#FFFDF7' },
    },
  },
  {
    id: 'uml-usecase-shop',
    name: 'Online Store UML Use Cases',
    description: 'Actors interacting with core storefront and admin use cases.',
    category: 'erd-uml',
    mode: 'flowchart',
    direction: 'LR',
    code: `[Shopper] --- [Browse Catalog]
[Shopper] --- [Checkout Order]
[Shopper] --- [Track Shipment]
[Admin] --- [Manage Inventory]
[Admin] --- [Process Refunds]`,
    nodeStyles: {
      shopper: { shape: 'uml-actor', fill: '#C6F662' },
      admin: { shape: 'uml-actor', fill: '#FF7A59' },
      'browse-catalog': { shape: 'uml-usecase', fill: '#A5E3FF' },
      'checkout-order': { shape: 'uml-usecase', fill: '#FFD17A' },
      'track-shipment': { shape: 'uml-usecase', fill: '#B6A1FF' },
      'manage-inventory': { shape: 'uml-usecase', fill: '#FFFDF7' },
      'process-refunds': { shape: 'uml-usecase', fill: '#FFFDF7' },
    },
  },

  /* ===================== MIND MAPS ===================== */
  {
    id: 'mindmap-roadmap',
    name: 'Web Dev Learning Roadmap',
    description: 'Structured full-stack learning branches from fundamentals to deployment.',
    category: 'mindmaps',
    mode: 'mindmap',
    direction: 'LR',
    routing: 'curved',
    code: `Full-Stack Web Roadmap
  Frontend Foundations
    HTML5 & Accessibility
    Modern CSS & Tailwind
    TypeScript & React
  Backend Systems
    REST & GraphQL APIs
    PostgreSQL & Indexing
    Auth & Security
  DevOps & Shipping
    Docker Containers
    CI/CD Pipelines
    Observability`,
  },
  {
    id: 'mindmap-study',
    name: 'Exam Study Planner',
    description: 'Weekly study breakdown across core subjects, active recall, and mock drills.',
    category: 'mindmaps',
    mode: 'mindmap',
    direction: 'LR',
    routing: 'curved',
    code: `Semester Exam Plan
  Core Subjects
    Data Structures
    Operating Systems
    Computer Networks
  Active Recall
    Flashcards Deck
    Teach-Back Notes
  Practice Drills
    Past Exam Papers
    Timed Mock Tests`,
  },
  {
    id: 'mindmap-launch',
    name: 'Product Launch Strategy',
    description: 'Cross-functional launch checklist covering product, marketing, and community.',
    category: 'mindmaps',
    mode: 'mindmap',
    direction: 'LR',
    routing: 'curved',
    code: `Product Launch
  Product Readiness
    Beta Bug Bash
    Docs & Changelog
    Onboarding Tour
  Marketing Assets
    Demo Video
    Landing Page
    Press Kit
  Community & Growth
    Early Access List
    Launch Day Posts
    Feedback Loop`,
  },
];

export const DEFAULT_CUSTOM_PALETTE: CustomPalette = {
  canvasBg: '#FFFDF7',
  transparentCanvas: false,
  primaryFill: '#FFFFFF',
  decisionFill: '#FFD17A',
  accentFill: '#C6F662',
  strokeColor: '#111111',
  textColor: '#111111',
  hardShadow: true,
};

export const DIAGRAM_THEMES: Record<Exclude<DiagramThemeId, 'custom'>, DiagramTheme> = {
  'neo-pop': {
    id: 'neo-pop',
    name: 'Neo-Brutalist Pop',
    canvasBg: '#FFFDF7',
    gridColor: '#D6D1C4',
    nodeFill: '#FFFFFF',
    nodeAltFills: {
      process: '#FFFFFF',
      terminator: '#C6F662',
      decision: '#FFD17A',
      io: '#A5E3FF',
      database: '#B6A1FF',
      subroutine: '#FFE5B4',
      preparation: '#D8F999',
      connector: '#FF9E80',
    },
    mindmapLevelFills: ['#C6F662', '#FFD17A', '#B6A1FF', '#A5E3FF', '#FFFFFF'],
    nodeStroke: '#111111',
    nodeStrokeWidth: 2.25,
    nodeText: '#111111',
    edgeStroke: '#111111',
    edgeLabelBg: '#FFFDF7',
    edgeLabelBorder: '#111111',
    edgeLabelText: '#111111',
    hardShadow: true,
    shadowColor: '#111111',
  },
  'clean-ink': {
    id: 'clean-ink',
    name: 'Clean Ink',
    canvasBg: '#FFFFFF',
    gridColor: '#E5E7EB',
    nodeFill: '#FFFFFF',
    nodeAltFills: {
      process: '#FFFFFF',
      terminator: '#F4F4F5',
      decision: '#FAFAFA',
      io: '#F4F4F5',
      database: '#F4F4F5',
      subroutine: '#FFFFFF',
      preparation: '#F4F4F5',
      connector: '#E4E4E7',
    },
    mindmapLevelFills: ['#111111', '#F4F4F5', '#FFFFFF', '#FAFAFA'],
    nodeStroke: '#111111',
    nodeStrokeWidth: 2,
    nodeText: '#111111',
    edgeStroke: '#111111',
    edgeLabelBg: '#FFFFFF',
    edgeLabelBorder: '#111111',
    edgeLabelText: '#111111',
    hardShadow: false,
    shadowColor: '#111111',
  },
  'warm-paper': {
    id: 'warm-paper',
    name: 'Warm Paper',
    canvasBg: '#F9F3E5',
    gridColor: '#DFD4BC',
    nodeFill: '#FFFBF0',
    nodeAltFills: {
      process: '#FFFBF0',
      terminator: '#F2C97D',
      decision: '#F5B097',
      io: '#DCE6C8',
      database: '#D9CDEB',
      subroutine: '#F7E1B5',
      preparation: '#E6DEC8',
      connector: '#F5B097',
    },
    mindmapLevelFills: ['#F2C97D', '#DCE6C8', '#F5B097', '#D9CDEB', '#FFFBF0'],
    nodeStroke: '#29221B',
    nodeStrokeWidth: 2,
    nodeText: '#29221B',
    edgeStroke: '#29221B',
    edgeLabelBg: '#FFFBF0',
    edgeLabelBorder: '#29221B',
    edgeLabelText: '#29221B',
    hardShadow: true,
    shadowColor: '#29221B',
  },
  blueprint: {
    id: 'blueprint',
    name: 'Technical Blueprint',
    canvasBg: '#0E2439',
    gridColor: '#1E4266',
    nodeFill: '#143352',
    nodeAltFills: {
      process: '#143352',
      terminator: '#1B4973',
      decision: '#183F66',
      io: '#143352',
      database: '#1B4973',
      subroutine: '#143352',
      preparation: '#183F66',
      connector: '#1B4973',
    },
    mindmapLevelFills: ['#1E5385', '#173E63', '#133252', '#102A45'],
    nodeStroke: '#7DD3FC',
    nodeStrokeWidth: 2,
    nodeText: '#F0F9FF',
    edgeStroke: '#7DD3FC',
    edgeLabelBg: '#0E2439',
    edgeLabelBorder: '#7DD3FC',
    edgeLabelText: '#F0F9FF',
    hardShadow: true,
    shadowColor: '#071421',
  },
  'slate-dark': {
    id: 'slate-dark',
    name: 'Slate Dark',
    canvasBg: '#141416',
    gridColor: '#2B2B30',
    nodeFill: '#1E1E22',
    nodeAltFills: {
      process: '#1E1E22',
      terminator: '#2D3A16',
      decision: '#3F3014',
      io: '#163140',
      database: '#2B2242',
      subroutine: '#27272C',
      preparation: '#25331E',
      connector: '#42221A',
    },
    mindmapLevelFills: ['#2D3A16', '#3F3014', '#2B2242', '#163140', '#1E1E22'],
    nodeStroke: '#F4F1EA',
    nodeStrokeWidth: 2,
    nodeText: '#FFFDF7',
    edgeStroke: '#E5E0D5',
    edgeLabelBg: '#1E1E22',
    edgeLabelBorder: '#F4F1EA',
    edgeLabelText: '#FFFDF7',
    hardShadow: true,
    shadowColor: '#000000',
  },
  'matcha-editorial': {
    id: 'matcha-editorial',
    name: 'Matcha Editorial',
    canvasBg: '#F4F7EE',
    gridColor: '#D5DEC5',
    nodeFill: '#FFFFFF',
    nodeAltFills: {
      process: '#FFFFFF',
      terminator: '#A3D977',
      decision: '#E9F2C9',
      io: '#D4E9C2',
      database: '#C2DEC8',
      subroutine: '#EFF6DF',
      preparation: '#DDF0B8',
      connector: '#A3D977',
    },
    mindmapLevelFills: ['#A3D977', '#DDF0B8', '#E9F2C9', '#FFFFFF'],
    nodeStroke: '#1E331A',
    nodeStrokeWidth: 2,
    nodeText: '#1A2B16',
    edgeStroke: '#1E331A',
    edgeLabelBg: '#F4F7EE',
    edgeLabelBorder: '#1E331A',
    edgeLabelText: '#1A2B16',
    hardShadow: true,
    shadowColor: '#1E331A',
  },
  'sunset-clay': {
    id: 'sunset-clay',
    name: 'Sunset Clay',
    canvasBg: '#FFF6F0',
    gridColor: '#EBD3C5',
    nodeFill: '#FFFFFF',
    nodeAltFills: {
      process: '#FFFFFF',
      terminator: '#FF9A76',
      decision: '#FFD17A',
      io: '#FFE1C6',
      database: '#F7B5CA',
      subroutine: '#FFECDB',
      preparation: '#FFBE98',
      connector: '#FF7A59',
    },
    mindmapLevelFills: ['#FF9A76', '#FFD17A', '#F7B5CA', '#FFE1C6', '#FFFFFF'],
    nodeStroke: '#2B1810',
    nodeStrokeWidth: 2.2,
    nodeText: '#2B1810',
    edgeStroke: '#2B1810',
    edgeLabelBg: '#FFF6F0',
    edgeLabelBorder: '#2B1810',
    edgeLabelText: '#2B1810',
    hardShadow: true,
    shadowColor: '#2B1810',
  },
  'mint-terminal': {
    id: 'mint-terminal',
    name: 'Mint Terminal',
    canvasBg: '#0B1612',
    gridColor: '#18362B',
    nodeFill: '#10241D',
    nodeAltFills: {
      process: '#10241D',
      terminator: '#174232',
      decision: '#1D3B28',
      io: '#12332D',
      database: '#16382E',
      subroutine: '#122921',
      preparation: '#1A4535',
      connector: '#174232',
    },
    mindmapLevelFills: ['#1A4D3A', '#153B2D', '#122E24', '#10241D'],
    nodeStroke: '#5EEAD4',
    nodeStrokeWidth: 2,
    nodeText: '#ECFEF8',
    edgeStroke: '#5EEAD4',
    edgeLabelBg: '#0B1612',
    edgeLabelBorder: '#5EEAD4',
    edgeLabelText: '#ECFEF8',
    hardShadow: true,
    shadowColor: '#040A08',
  },
  'lavender-studio': {
    id: 'lavender-studio',
    name: 'Lavender Studio',
    canvasBg: '#F8F5FF',
    gridColor: '#DDD5F5',
    nodeFill: '#FFFFFF',
    nodeAltFills: {
      process: '#FFFFFF',
      terminator: '#B6A1FF',
      decision: '#F5C2E7',
      io: '#D8CCFF',
      database: '#C4D7FF',
      subroutine: '#ECE6FF',
      preparation: '#E0D4FF',
      connector: '#B6A1FF',
    },
    mindmapLevelFills: ['#B6A1FF', '#D8CCFF', '#F5C2E7', '#C4D7FF', '#FFFFFF'],
    nodeStroke: '#1D1633',
    nodeStrokeWidth: 2.1,
    nodeText: '#1D1633',
    edgeStroke: '#1D1633',
    edgeLabelBg: '#F8F5FF',
    edgeLabelBorder: '#1D1633',
    edgeLabelText: '#1D1633',
    hardShadow: true,
    shadowColor: '#1D1633',
  },
  'academic-print': {
    id: 'academic-print',
    name: 'Academic Print',
    canvasBg: '#FFFFFF',
    gridColor: '#EAEAEA',
    nodeFill: '#FFFFFF',
    nodeAltFills: {
      process: '#FFFFFF',
      terminator: '#F3F4F6',
      decision: '#FFFFFF',
      io: '#F9FAFB',
      database: '#F3F4F6',
      subroutine: '#FFFFFF',
      preparation: '#F9FAFB',
      connector: '#E5E7EB',
    },
    mindmapLevelFills: ['#E5E7EB', '#F3F4F6', '#F9FAFB', '#FFFFFF'],
    nodeStroke: '#1F2937',
    nodeStrokeWidth: 1.6,
    nodeText: '#111827',
    edgeStroke: '#1F2937',
    edgeLabelBg: '#FFFFFF',
    edgeLabelBorder: '#9CA3AF',
    edgeLabelText: '#111827',
    hardShadow: false,
    shadowColor: '#1F2937',
  },
  'ocean-slate': {
    id: 'ocean-slate',
    name: 'Ocean Slate',
    canvasBg: '#F0F7FA',
    gridColor: '#C8DEE8',
    nodeFill: '#FFFFFF',
    nodeAltFills: {
      process: '#FFFFFF',
      terminator: '#6ED0F6',
      decision: '#FFE08A',
      io: '#B8E8FA',
      database: '#9AC6F7',
      subroutine: '#DFF4FC',
      preparation: '#A7E2F7',
      connector: '#6ED0F6',
    },
    mindmapLevelFills: ['#6ED0F6', '#B8E8FA', '#FFE08A', '#9AC6F7', '#FFFFFF'],
    nodeStroke: '#0F2537',
    nodeStrokeWidth: 2,
    nodeText: '#0F2537',
    edgeStroke: '#0F2537',
    edgeLabelBg: '#F0F7FA',
    edgeLabelBorder: '#0F2537',
    edgeLabelText: '#0F2537',
    hardShadow: true,
    shadowColor: '#0F2537',
  },
  'retro-newspaper': {
    id: 'retro-newspaper',
    name: 'Retro Newspaper',
    canvasBg: '#EFECE3',
    gridColor: '#CFC9B8',
    nodeFill: '#FAF8F2',
    nodeAltFills: {
      process: '#FAF8F2',
      terminator: '#E2D9C2',
      decision: '#EAD4A4',
      io: '#E5E0D0',
      database: '#D6D0BE',
      subroutine: '#F3EFE4',
      preparation: '#E2D9C2',
      connector: '#D98A6C',
    },
    mindmapLevelFills: ['#E2D9C2', '#EAD4A4', '#D6D0BE', '#FAF8F2'],
    nodeStroke: '#1A1917',
    nodeStrokeWidth: 2.2,
    nodeText: '#1A1917',
    edgeStroke: '#1A1917',
    edgeLabelBg: '#FAF8F2',
    edgeLabelBorder: '#1A1917',
    edgeLabelText: '#1A1917',
    hardShadow: true,
    shadowColor: '#1A1917',
  },
};

export const THEME_LIST: DiagramTheme[] = Object.values(DIAGRAM_THEMES);
export const DIAGRAM_THEME_LIST: DiagramTheme[] = THEME_LIST;

export const FILL_SWATCHES: Array<{ name: string; hex: string }> = [
  { name: 'Pure White', hex: '#FFFFFF' },
  { name: 'Warm Cream', hex: '#FFFDF7' },
  { name: 'Acid Lime', hex: '#C6F662' },
  { name: 'Warm Apricot', hex: '#FFD17A' },
  { name: 'Soft Lavender', hex: '#B6A1FF' },
  { name: 'Sky Blue', hex: '#A5E3FF' },
  { name: 'Coral Punch', hex: '#FF7A59' },
  { name: 'Mint Pop', hex: '#86EFAC' },
  { name: 'Soft Rose', hex: '#FBCFE8' },
  { name: 'Charcoal Ink', hex: '#1E1E22' },
];

export const STROKE_SWATCHES: Array<{ name: string; hex: string }> = [
  { name: 'Ink Black', hex: '#111111' },
  { name: 'Slate', hex: '#334155' },
  { name: 'Coral Red', hex: '#E11D48' },
  { name: 'Amber', hex: '#D97706' },
  { name: 'Forest Green', hex: '#15803D' },
  { name: 'Ocean Blue', hex: '#1D4ED8' },
  { name: 'Royal Purple', hex: '#6D28D9' },
  { name: 'Off White', hex: '#F4F1EA' },
];

export const NODE_SHAPE_META: Array<{
  shape: import('../types/diagram').NodeShape;
  label: string;
  open: string;
  close: string;
}> = [
  { shape: 'process', label: 'Process', open: '[', close: ']' },
  { shape: 'terminator', label: 'Start / End', open: '([', close: '])' },
  { shape: 'decision', label: 'Decision', open: '{', close: '}' },
  { shape: 'io', label: 'Input / Output', open: '[/', close: '/]' },
  { shape: 'database', label: 'Database', open: '[(', close: ')]' },
  { shape: 'subroutine', label: 'Subroutine', open: '[[', close: ']]' },
  { shape: 'preparation', label: 'Preparation', open: '{{', close: '}}' },
  { shape: 'connector', label: 'Connector', open: '((', close: '))' },
];

export function buildCustomTheme(palette: CustomPalette): DiagramTheme {
  const bg = palette.canvasBg || '#FFFDF7';
  const stroke = palette.strokeColor || '#111111';
  const text = palette.textColor || '#111111';
  const primary = palette.primaryFill || '#FFFFFF';
  const decision = palette.decisionFill || '#FFD17A';
  const accent = palette.accentFill || '#C6F662';

  return {
    id: 'custom',
    name: 'Custom Palette',
    canvasBg: bg,
    gridColor: '#9CA3AF',
    nodeFill: primary,
    nodeAltFills: {
      process: primary,
      terminator: accent,
      decision: decision,
      io: primary,
      database: accent,
      subroutine: primary,
      preparation: decision,
      connector: accent,
    },
    mindmapLevelFills: [accent, decision, primary, primary],
    nodeStroke: stroke,
    nodeStrokeWidth: 2.25,
    nodeText: text,
    edgeStroke: stroke,
    edgeLabelBg: bg,
    edgeLabelBorder: stroke,
    edgeLabelText: text,
    hardShadow: palette.hardShadow,
    shadowColor: stroke,
  };
}

export function resolveActiveTheme(
  themeId: DiagramThemeId,
  customPalette?: CustomPalette
): DiagramTheme {
  if (themeId === 'custom') {
    return buildCustomTheme(customPalette ?? DEFAULT_CUSTOM_PALETTE);
  }
  return DIAGRAM_THEMES[themeId] ?? DIAGRAM_THEMES['neo-pop'];
}
