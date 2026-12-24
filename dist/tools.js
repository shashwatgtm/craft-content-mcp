// Run 19 (D80, problem 4): the business models the tools can write for, the same list as src/verticals.ts.
const BUSINESS_MODEL_FIELD = {
    type: "string",
    description: "Optional: how you charge, so the advice fits it. If omitted, it is read from your text and the answer says how. Format is text using one of the listed labels. For example, \"saas\".",
    enum: ["saas", "services", "connectivity", "transactions", "marketplace", "hardware_software", "investment"]
};
// Run 42B: the seller's own industry, chosen by the user; it decides the sector notes. Never the customers' industry.
const YOUR_SECTOR_FIELD = {
    type: "string",
    description: "Optional: your company's own industry (not your customers'). When given, it decides the sector notes; when left out, the tool reads it from your words and stays neutral if they are unclear. Format is text using one of the listed labels. For example, \"logistics_tech\".",
    enum: ["logistics_tech", "fintech", "saas", "vertical_saas", "ai_native", "ites", "telecom", "software", "cybersecurity", "other"]
};
const YOUR_PRODUCT_FIELD = { type: "string", description: "Optional: your product or service name, used in the answer. Without it the answer says so and shows a placeholder. Format is text. For example, \"invoice review service\"." };
export const tools = [
    {
        name: "case_study_generator",
        description: "Creates a case study from the customer name and product. Full mode needs the challenge, solution and results. Optional interview notes can fill gaps. Returns a headline, the story, social and email copy in full mode or interview questions in discovery mode. It reads business data without changing it. No sign in is needed. It stores no inputs or outputs. Hosted usage metadata is recorded. Missing required fields or invalid values return an error naming what to supply or correct. Use this instead of testimonial_capture when you need a full challenge, solution and results story.",
        inputSchema: {
            type: "object",
            properties: {
                customer_name: { type: "string", description: "Customer or company name. Format is text. For example, \"an approved anonymous manufacturer\"." },
                customer_industry: { type: "string", description: "The customer's industry, used for context. Format is text. For example, \"manufacturing\"." },
                mode: {
                    type: "string",
                    description: "full builds the case study and needs the challenge, solution and results; discovery returns interview questions for collecting them. Format is text using one of the listed labels. For example, \"full\".",
                    enum: ["full", "discovery"]
                },
                interview_notes: {
                    type: "string",
                    description: "Optional: raw interview notes or a transcript. In full mode they fill a missing challenge, solution or results; the answer says they were not used when you gave all three. Format is text. For example, \"Finance lead reports invoice delays and plans a pilot.\"."
                },
                challenge: { type: "string", description: "The customer's challenge or problem (needed in full mode). Format is text. For example, \"invoice exceptions delay month-end close\"." },
                solution: { type: "string", description: "How your product solved it (needed in full mode). Format is text. For example, \"invoice review service\"." },
                results: { type: "string", description: "Measurable outcomes for full mode. Format is text. Put each outcome on a separate line or separate them with semicolons. Include the measure and the period it covers." },
                customer_quote: { type: "string", description: "Optional: a direct quote from the customer. Format is text. For example, \"We now approve invoices before the weekly close.\"" },
                your_product: { type: "string", description: "Your product or service name. Format is text. For example, \"invoice review service\"." },
                business_model: BUSINESS_MODEL_FIELD,
                your_sector: YOUR_SECTOR_FIELD
            },
            required: ["customer_name", "your_product"]
        }
    },
    {
        name: "newsletter_builder",
        description: "Builds a newsletter issue from your topic and desired reader action. Optional key points, audience, tone and past topics shape the draft. Returns subject lines to test, preview text, opening hooks, sections, a call to action and sector notes. It reads business data without changing it. No sign in is needed. It stores no inputs or outputs. Hosted usage metadata is recorded. Missing required fields or invalid values return an error naming what to supply or correct. Use this instead of thought_leadership_series when you need a newsletter issue with a reader action.",
        inputSchema: {
            type: "object",
            properties: {
                topic: { type: "string", description: "The main topic or theme of the newsletter. Format is text. For example, \"Reducing invoice approval delays\"." },
                key_points: { type: "string", description: "Optional: key points to cover, one per line, per semicolon or comma-separated. If not provided, points are suggested from the topic and newsletter type. Format is text. For example, \"exception queue and approval history\"." },
                cta_goal: { type: "string", description: "The action readers should take, in your own words (for example 'register for the webinar', 'book a call', 'read the guide'); it becomes the button. Format is text." },
                audience_segment: {
                    type: "string",
                    description: "Who the newsletter is for; sets tone and depth. Format is text using one of the listed labels. For example, \"executives\".",
                    enum: ["executives", "practitioners", "technical", "general", "prospects", "customers"]
                },
                newsletter_type: {
                    type: "string",
                    description: "The kind of newsletter. Format is text using one of the listed labels. For example, \"educational\".",
                    enum: ["educational", "product_update", "industry_news", "thought_leadership", "curated_links"]
                },
                tone: {
                    type: "string",
                    description: "The writing tone. Format is text using one of the listed labels. For example, \"professional\".",
                    enum: ["professional", "conversational", "authoritative", "friendly", "urgent"]
                },
                previous_topics: {
                    type: "string",
                    description: "Optional: recent newsletter topics, to avoid repetition and suggest connections. Format is text. For example, \"month-end reconciliation\"."
                },
                your_product: YOUR_PRODUCT_FIELD,
                your_sector: YOUR_SECTOR_FIELD
            },
            required: ["topic", "cta_goal"]
        }
    },
    {
        name: "webinar_script",
        description: "Plans a webinar from your topic, audience and webinar type. Optional duration, takeaways, speakers and product details guide the session. Returns a run of show, spoken script, screen cues, polls, likely questions and answers, follow up emails and sector notes. It reads business data without changing it. No sign in is needed. It stores no inputs or outputs. Hosted usage metadata is recorded. Missing required fields or invalid values return an error naming what to supply or correct. Use this instead of thought_leadership_series when you need a live session script, polls and follow up emails.",
        inputSchema: {
            type: "object",
            properties: {
                topic: { type: "string", description: "The webinar topic or title. Format is text. For example, \"Reducing invoice approval delays\"." },
                target_audience: { type: "string", description: "Who will attend (for example 'Support leaders at consumer apps'). Format is text." },
                webinar_type: {
                    type: "string",
                    description: "The kind of webinar; sets the structure. Format is text using one of the listed labels. For example, \"educational\".",
                    enum: ["educational", "product_demo", "panel_discussion", "customer_story", "workshop", "ama"]
                },
                duration: {
                    type: "string",
                    description: "The webinar length. Format is text using a listed duration label.",
                    enum: ["30_min", "45_min", "60_min", "90_min"]
                },
                key_takeaways: { type: "string", description: "Optional: what attendees should learn, one per line, per semicolon or comma-separated. If not provided, takeaways are suggested from the topic. Format is text. For example, \"exception queue and approval history\"." },
                speakers: { type: "string", description: "Optional: speakers as you want them listed. Separate speakers with semicolons or line breaks ('Name, Title; Name, Title'), or with commas if each is one phrase. Format is text. For example, \"procurement lead and security reviewer\"." },
                include_polls: { type: "boolean", description: "Include poll suggestions with answer options. Format is true or false. For example, true." },
                product_mention_level: {
                    type: "string",
                    description: "Whether to add product tie-in placeholders to the script ('none' leaves them out). Format is text using one of the listed labels. For example, \"none\".",
                    enum: ["none", "subtle", "moderate", "heavy"]
                },
                your_product: YOUR_PRODUCT_FIELD,
                business_model: BUSINESS_MODEL_FIELD,
                your_sector: YOUR_SECTOR_FIELD
            },
            required: ["topic", "target_audience", "webinar_type"]
        }
    },
    {
        name: "content_repurposer",
        description: "Adapts content from the source text and its type. Optional formats, brand voice and key message guide the drafts. Returns a LinkedIn post, an X thread, an email, a blog summary or quote cards. Flags unsupported claims and unknown formats. It reads business data without changing it. No sign in is needed. It stores no inputs or outputs. Hosted usage metadata is recorded. Missing required fields or invalid values return an error naming what to supply or correct. Use this instead of thought_leadership_series when you already have source copy to adapt into other formats.",
        inputSchema: {
            type: "object",
            properties: {
                source_content: { type: "string", description: "The original content to repurpose (a blog post, article or transcript, for example). Format is text." },
                source_type: {
                    type: "string",
                    description: "The kind of content the source is. Format is text using one of the listed labels. For example, \"blog_post\".",
                    enum: ["blog_post", "webinar_transcript", "podcast_transcript", "whitepaper", "case_study", "research_report", "presentation"]
                },
                target_formats: {
                    type: "string",
                    description: "Optional: formats to generate, comma-separated. Defaults to: linkedin_post, twitter_thread, email, blog_summary, quote_cards. Other options: infographic_outline, video_script, podcast_talking_points, slide_deck_outline, newsletter_section. A name outside this list is reported, not written. Format is text. For example, \"linkedin_post, email\"."
                },
                brand_voice: {
                    type: "string",
                    description: "The brand voice to keep. Format is text using one of the listed labels. For example, \"professional\".",
                    enum: ["professional", "casual", "authoritative", "friendly", "bold"]
                },
                key_message: { type: "string", description: "Optional: the core message to emphasize in every format. Format is text. For example, \"Reducing invoice approval delays\"." },
                your_sector: YOUR_SECTOR_FIELD
            },
            required: ["source_content", "source_type"]
        }
    },
    {
        name: "thought_leadership_series",
        description: "Plans a thought leadership series from your topic, point of view and target reader. Optional proof points, author background, article count and style guide the series. Returns headlines, article drafts, promotional posts, a publishing order and sector notes. It reads business data without changing it. No sign in is needed. It stores no inputs or outputs. Hosted usage metadata is recorded. Missing required fields or invalid values return an error naming what to supply or correct. Use this instead of newsletter_builder when you need a sequence of articles developing a supplied point of view.",
        inputSchema: {
            type: "object",
            properties: {
                topic: { type: "string", description: "The topic you want to build authority on. Format is text. For example, \"Reducing invoice approval delays\"." },
                your_take: { type: "string", description: "Your own view on this topic: what you believe that others do not, or your contrarian view. Format is text. For example, \"Finance teams need a clear owner for each invoice exception.\"." },
                target_reader: { type: "string", description: "Who should read this. Format is text. Name a specific audience, such as heads of information technology at companies with many branches." },
                proof_points: { type: "string", description: "Optional: evidence supporting your take, such as client examples, personal stories or data. Format is text. Separate items with line breaks, semicolons or commas. If omitted, the tool suggests evidence to gather." },
                author_background: { type: "string", description: "Optional: your role and why you are credible (for example 'a long career in enterprise sales'). Format is text." },
                num_articles: {
                    type: "integer",
                    description: "How many articles to outline. Format is a whole number from 1 to 5. If omitted, the series has three articles.",
                    minimum: 1,
                    maximum: 5
                },
                article_type: {
                    type: "string",
                    description: "The style of the articles. Format is text using one of the listed labels. For example, \"contrarian\".",
                    enum: ["contrarian", "how_to", "lessons_learned", "prediction", "framework"]
                },
                your_sector: YOUR_SECTOR_FIELD
            },
            required: ["topic", "your_take", "target_reader"]
        }
    },
    {
        name: "testimonial_capture",
        description: "Needs the customer name, company, success story and testimonial type. Optional role, relationship, incentive and intended use guide the request. Returns a request email, interview questions, quote drafts for customer review and a written approval checklist. It reads business data without changing it. No sign in is needed. It stores no inputs or outputs. Hosted usage metadata is recorded. Missing required fields or invalid values return an error naming what to supply or correct. Use this instead of case_study_generator when you need a testimonial request, interview questions and quote approval.",
        inputSchema: {
            type: "object",
            properties: {
                customer_status: { type: "string", enum: ["active", "cancelled", "unknown"], description: "Ask whether the customer is active or cancelled before a testimonial request. A confirmed typed fact takes precedence over cancellation wording. Format is text using one of the listed labels. For example, \"active\"." },
                customer_name: { type: "string", description: "The customer's name. Format is text. For example, \"an approved anonymous manufacturer\"." },
                customer_company: { type: "string", description: "The customer's company. Format is text. For example, \"an approved anonymous manufacturer\"." },
                customer_role: { type: "string", description: "The customer's job title. Format is text. For example, \"finance director\"." },
                relationship_context: { type: "string", description: "How long they have been a customer and the key interactions. Format is text. For example, \"quarterly review completed with the finance lead\"." },
                success_story: { type: "string", description: "What changed for the customer after using your product. Format is text. For example, \"The finance team cleared its invoice backlog before close.\"" },
                testimonial_type: {
                    type: "string",
                    description: "The kind of testimonial you need. Format is text using one of the listed labels. For example, \"written_quote\".",
                    enum: ["written_quote", "video_interview", "case_study_interview", "g2_review", "reference_call"]
                },
                use_case: { type: "string", description: "Where the testimonial will be used (the website or a sales deck, for example). Format is text." },
                incentive: { type: "string", description: "Optional: what you are offering in return. Format is text. For example, \"no incentive offered\"." },
                your_product: YOUR_PRODUCT_FIELD,
                business_model: BUSINESS_MODEL_FIELD,
                your_sector: YOUR_SECTOR_FIELD
            },
            required: ["customer_name", "customer_company", "success_story", "testimonial_type"]
        }
    },
    {
        name: "sales_enablement_content",
        description: "Prepares seller messaging from your product, target persona and proof points. Optional objections, pricing and deal stage guide the pitch. Returns a pitch outline, objection and competitor responses, discovery questions and follow up templates. It reads business data without changing it. No sign in is needed. It stores no inputs or outputs. Hosted usage metadata is recorded. Missing required fields or invalid values return an error naming what to supply or correct. Use this instead of email_sequence_generator when you need seller messaging, objection responses and discovery prompts. The Revenue Enablement connector provides email_sequence_generator.",
        inputSchema: {
            type: "object",
            properties: {
                product: { type: "string", description: "The product name and what it does. Format is text. For example, \"invoice review service\"." },
                target_persona: { type: "string", description: "Who sales is pitching to (role and company type). Format is text. For example, \"finance director\"." },
                proof_points: { type: "string", description: "Evidence for your claims, such as case studies, metrics or customer quotes. Format is text. Separate items with line breaks, semicolons or commas." },
                common_objections: { type: "string", description: "Optional: sales objections you hear, one per line, per semicolon or comma-separated. If not provided, likely objections for your sector are suggested. Format is text. For example, \"The reviewer asked who owns unresolved exceptions.\"." },
                value_props: { type: "string", description: "Optional: key value propositions, one per line, per semicolon or comma-separated. Taken from the proof points if not provided. Format is text. For example, \"resolve invoice exceptions before month-end\"." },
                competitor_objections: { type: "string", description: "Optional: 'why not [competitor]' objections. Format is text. For example, \"The reviewer asked who owns unresolved exceptions.\"." },
                price_context: { type: "string", description: "Optional: your pricing against the market (for example 'Premium, above market', 'Budget option' or 'Mid-market'). Format is text." },
                sales_stage: {
                    type: "string",
                    description: "The stage of the sales funnel. Format is text using one of the listed labels. For example, \"prospecting\".",
                    enum: ["prospecting", "discovery", "demo", "negotiation", "closing"]
                },
                business_model: BUSINESS_MODEL_FIELD,
                your_sector: YOUR_SECTOR_FIELD
            },
            required: ["product", "target_persona", "proof_points"]
        }
    },
    {
        name: "craft_content_improver",
        description: "Reviews a draft for publication. Needs the copy and content type. Optional goal, audience and tone guide the review. Returns scores, quotes the wording behind each deduction and flags unsupported claims, buzzwords and missing information. Returns an edited draft only when it makes changes. It reads business data without changing it. No sign in is needed. It stores no inputs or outputs. Hosted usage metadata is recorded. Missing required fields or invalid values return an error naming what to supply or correct. Use this instead of content_repurposer when you need to review and edit an existing draft for quality.",
        inputSchema: {
            type: "object",
            properties: {
                content: { type: "string", description: "The content to review. Format is text. For example, \"Invoice exceptions delay close. Review unresolved exceptions weekly with finance.\"." },
                content_type: {
                    type: "string",
                    description: "The kind of content; it changes which checks apply. Format is text using one of the listed labels. For example, \"blog_post\".",
                    enum: ["blog_post", "email", "landing_page", "social_post", "sales_email", "product_description", "press_release", "case_study"]
                },
                goal: { type: "string", description: "Optional: what the content should achieve (for example 'book a first meeting' or 'educate readers'). If not given, a goal is chosen from the content type. Format is text." },
                audience: { type: "string", description: "Optional: who the content is for. The review reports when the text never mentions them. Format is text. For example, \"finance leaders at manufacturers\"." },
                tone_preference: {
                    type: "string",
                    description: "The tone you want. Only more_formal and more_casual are checked in the text; any other value is named in the answer as not used. Format is text using one of the listed labels. For example, \"more_formal\".",
                    enum: ["more_formal", "more_casual", "more_urgent", "more_friendly", "more_authoritative", "keep_same"]
                },
                your_sector: YOUR_SECTOR_FIELD
            },
            required: ["content", "content_type"]
        }
    }
];
//# sourceMappingURL=tools.js.map