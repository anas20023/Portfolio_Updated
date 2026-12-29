export const eventNames = [
  'page_view', 'resume_download', 'github_click', 'linkedin_click', 'contact_submit',
  'project_view', 'project_demo_click', 'meeting_booked', 'article_view', 'article_read_complete',
  'article_share', 'article_search', 'ai_assistant_opened', 'recruiter_mode_used',
  'lab_experiment_started', 'developer_tool_used', 'affiliate_link_click', 'product_view',
  'purchase_completed', 'engagement', 'LCP', 'CLS', 'INP', 'frontend_error', 'article_cta_click',
] as const;

export type EventName = typeof eventNames[number];
