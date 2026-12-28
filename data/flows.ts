export type FlowStep = { label:string; detail:string };
export type CaseStudy = {problem:string; decision:string; consideration:string; steps:FlowStep[]};

// Scope is limited to interactions described by the project entries in data/projects.ts.
// Considerations identify engineering questions, not claims of deployed mitigations.
export const studies:Record<string, CaseStudy> = {
  'alpha-radar-alert-api':{
    problem:'A device must report radar events to people outside the device network.',
    decision:'The project uses a stateless Node.js and Express API, MongoDB and Telegram notifications.',
    consideration:'Repeated signals can produce duplicate notifications. The project identifies idempotency, webhook validation and bot token handling as challenges. Retry queues are listed as future work.',
    steps:[
      {label:'Device',detail:'A microcontroller submits a radar event.'},
      {label:'Alert API',detail:'Node.js and Express handle the event. MongoDB backs the service. The project description does not specify the order of writes and notifications.'},
      {label:'Telegram',detail:'The Telegram Bot API delivers the alert. The portfolio does not claim a delivery guarantee.'},
    ],
  },
  'recipehub':{
    problem:'Recipe authors share recipes and readers can purchase premium content.',
    decision:'RecipeHub combines a Next.js interface with authentication, role-based dashboards and premium memberships.',
    consideration:'A signed-in user may still lack a premium entitlement. Membership changes and authorization are separate engineering concerns.',
    steps:[
      {label:'Reader',detail:'A visitor browses published recipes.'},
      {label:'Membership',detail:'The product distinguishes free recipes from premium content and supports purchasing access.'},
      {label:'Premium recipe',detail:'Members can access paid content. This is a user flow, without assumptions about payment callbacks or database schemas.'},
    ],
  },
};
