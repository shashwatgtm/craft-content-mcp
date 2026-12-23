// Synthetic facts. The reserved URL is evidence text only and is never fetched.
const topic = 'Reviewing invoice delays';
const action = 'Read the review guide';
const product = 'Invoice review service';
const audience = 'Finance reviewers';
const problem = 'Invoices wait in an unassigned queue.';
const solution = 'A reviewer checks the queue each morning.';
const result = 'The pilot report recorded a fall from 12 to 9 days in October 2026.';
const view = 'Assign one reviewer to each queue.';
const article = [problem, solution, result, view, action].join(' ');
const url = 'https://example.invalid/evidence';
const date = '2026-11-02';
const customer = 'an anonymous team';
const publication = { publication_approval: 'approved', your_sector: 'other' };
const business = { ...publication, your_product: product, business_model: 'services' };

export const examples = {
  case_study_generator: {
    ...business, customer_name: customer, customer_industry: 'manufacturing', mode: 'full',
    interview_notes: solution, challenge: problem, solution, results: result, customer_quote: view,
  },
  content_repurposer: {
    ...publication, source_content: article, source_type: 'blog_post',
    target_formats: 'linkedin_post, newsletter_section', brand_voice: 'professional', key_message: view,
  },
  craft_content_improver: {
    content: article, content_type: 'blog_post', goal: action, audience,
    tone_preference: 'more_formal', your_sector: 'other',
  },
  customer_result_to_content: {
    exact_sentence: result, source_url: url, source_date: date, source_checked_date: date,
    source_kind: 'customer_record', source_label: 'pilot report', measured_result: true,
    buyer_role: 'vendor', relationship: 'own_customer', as_of_date: date,
    approval: { status: 'written', approver: 'Finance lead', date,
      uses: ['case study', 'post', 'newsletter section', 'newsletter issue'] },
    proof_details: { qualifier: 'in October 2026', counted: 'Invoice approvals',
      definition: 'Time to approval', denominator: 'All eligible invoices', period: 'October 2026',
      before: '12 days', fell_out: 'No exclusions', reporter: 'Finance lead', review_by: '2027-01-31' },
    story_published: false, published_story: article, customer_name: customer, product,
    challenge: problem, solution, buyer_view: view, call_to_action: action, headline: topic,
  },
  newsletter_builder: {
    ...publication, topic, cta_goal: action, key_points: solution, audience_segment: 'practitioners',
    newsletter_type: 'educational', tone: 'professional', previous_topics: 'Approval history', your_product: product,
  },
  sales_enablement_content: {
    product, target_persona: audience, proof_points: result, common_objections: 'Time to set up',
    value_props: solution, competitor_objections: 'Existing process', price_context: '$100 per month',
    sales_stage: 'prospecting', business_model: 'services', your_sector: 'other',
  },
  testimonial_capture: {
    ...business, customer_status: 'active', customer_name: 'Finance lead', customer_company: customer,
    customer_role: 'Reviewer', relationship_context: 'Pilot', success_story: result,
    testimonial_type: 'written_quote', use_case: 'Internal training', incentive: 'Early access',
  },
  thought_leadership_series: {
    ...publication, topic, your_take: view, target_reader: audience, proof_points: result,
    author_background: 'Finance operations', num_articles: 2, article_type: 'contrarian',
  },
  webinar_script: {
    ...business, topic, target_audience: audience, webinar_type: 'educational', duration: '30_min',
    key_takeaways: view, speakers: 'Finance lead', include_polls: true, product_mention_level: 'subtle',
  },
  launch_copy_check: {
    as_of: date, assets: [{ label: 'Headline', text: solution, character_limit: 80 }],
    claims: [{ id: 'A1', claim: result, source: url, source_type: 'url', source_date: date,
      excerpt: result, status: 'user_supplied' }],
    dates: [{ date, weekday: 'Monday' }],
    quotes: [{ text: view, approval: 'approved_by_speaker', source: 'Written record' }],
  },
  newsletter_source_check: {
    cutoff: '2026-11-01', issue_date: date, lead_index: 0,
    items: [{ title: topic, url, date, excerpt: article, quote: solution, take: view,
      why_it_matters: problem, status: 'user_supplied' }],
  },
  handcrafted_voice_check: {
    draft: article, audience: 'frontline', skip_quotes: true, allowed_words: ['reviewer'],
    proposed_revision: article,
  },
};

export const pastes = {
  launch_copy_check: { pasted_text: solution },
  newsletter_source_check: { pasted_text: '### Invoice review\n' + article },
};
