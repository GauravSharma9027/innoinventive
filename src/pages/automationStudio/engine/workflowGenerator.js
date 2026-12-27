export const NODE_CARD_WIDTH = 252;
export const NODE_CARD_HEIGHT = 128;

export const APPROVED_NODE_TYPES = [
  "trigger",
  "input",
  "validation",
  "classification",
  "decision",
  "transformation",
  "routing",
  "notification",
  "output",
];

export const AUTOMATION_CATEGORIES = [
  { id: "lead-management", label: "Lead Management" },
  { id: "sales-crm", label: "Sales & CRM Automation" },
  { id: "customer-support", label: "Customer Support" },
  { id: "marketing-automation", label: "Marketing Automation" },
  { id: "email-automation", label: "Email Automation" },
  { id: "whatsapp-workflow", label: "WhatsApp Workflows" },
  { id: "data-processing", label: "Data & Spreadsheets" },
  { id: "ecommerce-orders", label: "E-Commerce & Orders" },
  { id: "website-automation", label: "Website & Forms" },
  { id: "business-process", label: "Business Process Automation" },
  { id: "custom-process", label: "Custom Automation" },
];

export const AUTOMATION_DATA_TYPES = [
  { id: "contact-details", label: "Name & Contact Details" },
  { id: "email-addresses", label: "Email Addresses" },
  { id: "phone-numbers", label: "Phone Numbers" },
  { id: "customer-inquiries", label: "Customer Inquiries" },
  { id: "form-submissions", label: "Form Submissions" },
  { id: "product-info", label: "Product Information" },
  { id: "orders-transactions", label: "Orders & Transactions" },
  { id: "spreadsheet-records", label: "Spreadsheet Records" },
  { id: "support-messages", label: "Support Messages" },
  { id: "business-documents", label: "Business Documents" },
  { id: "custom-data", label: "Custom Business Data" },
];

export const STUDIO_EXAMPLE_PROMPTS = [
  {
    id: "website-leads",
    label: "Website Lead Triage",
    category: "lead-management",
    dataTypes: ["contact-details", "email-addresses", "customer-inquiries", "form-submissions"],
    prompt:
      "Whenever someone submits our website contact form, validate their details, classify the project inquiry type, assign priority, route it to the right team, and prepare a personalized follow-up draft.",
    sourceInput: "Website contact form submission",
    processingGoal: "Validate fields, classify service interest, and score urgency",
    desiredOutput: "Structured CRM lead record and ready-to-review follow-up email",
  },
  {
    id: "support-triage",
    label: "Support Ticket Routing",
    category: "customer-support",
    dataTypes: ["contact-details", "email-addresses", "support-messages"],
    prompt:
      "When a customer sends a support inquiry, classify the issue category, detect urgency, route billing or technical requests to the right specialist, and draft an acknowledgement reply.",
    sourceInput: "Incoming customer support email or portal message",
    processingGoal: "Detect topic, urgency level, and matching department",
    desiredOutput: "Categorized support ticket preview and suggested first response",
  },
  {
    id: "spreadsheet-cleanup",
    label: "Spreadsheet Cleanup",
    category: "data-processing",
    dataTypes: ["spreadsheet-records", "contact-details", "email-addresses"],
    prompt:
      "Automatically inspect incoming spreadsheet rows, standardize phone and email formatting, flag missing or duplicate entries, and output a clean summary report ready for our dashboard.",
    sourceInput: "Uploaded CSV or spreadsheet batch",
    processingGoal: "Normalize formatting, detect duplicates, and validate required columns",
    desiredOutput: "Clean structured dataset and exception log preview",
  },
  {
    id: "email-workflow",
    label: "Email Workflow Triage",
    category: "email-automation",
    dataTypes: ["contact-details", "email-addresses", "customer-inquiries", "business-documents"],
    prompt:
      "Monitor incoming business emails, categorize client inquiries versus billing requests, detect time-sensitive messages, route them to the right owner, and prepare a draft reply for review.",
    sourceInput: "Shared business inbox email received",
    processingGoal: "Categorize email topic, extract action items, and draft reply",
    desiredOutput: "Routed inbox summary and approval-ready response draft",
  },
  {
    id: "business-process",
    label: "Business Process Approval",
    category: "business-process",
    dataTypes: ["business-documents", "contact-details", "custom-data"],
    prompt:
      "Automate internal purchase and vendor approval requests by validating submitted details, checking budget thresholds, routing to department managers for sign-off, and logging an audit-ready record.",
    sourceInput: "Internal operations request form",
    processingGoal: "Validate required fields, check budget policy, and route approvals",
    desiredOutput: "Audit-ready approval log and simulated stakeholder status notice",
  },
];

export const GENERATION_STAGES = [
  "Understanding your requirement",
  "AI designing workflow steps",
  "Mapping dummy input & output data",
  "Generating simulated step code",
  "Building your interactive visual flow",
];

export function sanitizeText(value, maxLength = 500) {
  if (typeof value !== "string") {
    return "";
  }
  const withoutControl = Array.from(value, (ch) => {
    const code = ch.charCodeAt(0);
    return code < 32 || code === 127 ? " " : ch;
  }).join("");
  return withoutControl
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

const INTENT_KEYWORDS = {
  "customer-support": [
    "support",
    "ticket",
    "helpdesk",
    "complaint",
    "issue",
    "refund",
    "bug",
    "customer care",
    "reply",
    "triage",
  ],
  "data-processing": [
    "spreadsheet",
    "excel",
    "sheet",
    "csv",
    "duplicate",
    "clean",
    "report",
    "record",
    "row",
    "pdf",
    "document",
    "invoice",
    "extract",
    "sync data",
  ],
  "ecommerce-orders": [
    "order",
    "shop",
    "store",
    "shopify",
    "cart",
    "checkout",
    "product",
    "inventory",
    "shipping",
    "fulfillment",
    "ecommerce",
    "e-commerce",
    "payment",
  ],
  "whatsapp-workflow": [
    "whatsapp",
    "chat",
    "messaging",
    "message",
    "bot",
    "dm",
    "sms",
  ],
  "email-automation": [
    "email",
    "inbox",
    "gmail",
    "outlook",
    "newsletter",
    "drip",
    "follow-up",
    "follow up",
    "digest",
  ],
  "sales-crm": [
    "crm",
    "sales",
    "deal",
    "pipeline",
    "hubspot",
    "quote",
    "proposal",
    "prospect",
    "demo",
    "booking",
    "meeting",
  ],
  "marketing-automation": [
    "marketing",
    "campaign",
    "ad",
    "ads",
    "social",
    "segment",
    "audience",
    "onboarding",
    "signup",
    "subscriber",
  ],
  "business-process": [
    "approval",
    "approve",
    "purchase",
    "vendor",
    "budget",
    "expense",
    "onboarding",
    "hr",
    "operations",
    "internal",
    "policy",
    "audit",
    "department",
    "sign-off",
  ],
  "lead-management": [
    "lead",
    "contact form",
    "form",
    "inquiry",
    "enquiry",
    "website",
    "submission",
    "assign",
  ],
};

function detectDomain(prompt, selectedCategory) {
  if (
    selectedCategory &&
    selectedCategory !== "custom-process" &&
    selectedCategory !== "website-automation"
  ) {
    return { domain: selectedCategory, inferred: false };
  }

  const lower = prompt.toLowerCase();
  let bestDomain = selectedCategory === "website-automation" ? "lead-management" : "custom-process";
  let bestScore = 0;

  for (const [domain, keywords] of Object.entries(INTENT_KEYWORDS)) {
    let score = 0;
    for (const kw of keywords) {
      if (lower.includes(kw)) {
        score += kw.includes(" ") ? 2 : 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestDomain = domain;
    }
  }

  return {
    domain: bestScore > 0 ? bestDomain : "custom-process",
    inferred: bestScore === 0,
  };
}

function buildSyntheticSampleInput(domain, selectedDataTypes, customSource) {
  const types = new Set(
    selectedDataTypes.length > 0
      ? selectedDataTypes
      : defaultDataTypesForDomain(domain),
  );

  const sample = {
    simulationTag: "SYNTHETIC_SAMPLE_RECORD",
    sourceChannel: customSource || defaultSourceForDomain(domain),
    receivedAt: "2026-12-26T10:15:00Z",
  };

  if (types.has("contact-details")) {
    sample.contactName = "Alex Morgan";
    sample.company = "Northstar Retail (Sample)";
  }
  if (types.has("email-addresses")) {
    sample.email = "alex.morgan@example.com";
  }
  if (types.has("phone-numbers")) {
    sample.phone = "+1 (555) 014-8921";
  }
  if (types.has("form-submissions")) {
    sample.formId = "web-inquiry-v2";
    sample.pageSource = "/contact";
  }
  if (types.has("customer-inquiries")) {
    sample.inquirySummary =
      domain === "sales-crm"
        ? "Looking for a custom web portal and CRM workflow sync for a 15-person team."
        : "Need help automating incoming client requests and follow-up tracking.";
  }
  if (types.has("support-messages")) {
    sample.ticketSubject = "Order export CSV not updating in admin dashboard";
    sample.messageBody =
      "Hi team, our weekly order export stopped refreshing after yesterday's update. Can someone check before Friday?";
  }
  if (types.has("orders-transactions")) {
    sample.orderId = "ORD-4829";
    sample.orderTotal = "$420.00 (sample)";
    sample.paymentState = "Authorized (simulated)";
  }
  if (types.has("product-info")) {
    sample.productSku = "PRO-BUNDLE-04";
    sample.quantity = 3;
  }
  if (types.has("spreadsheet-records")) {
    sample.batchName = "monthly_records_sample.csv";
    sample.rowsDetected = 48;
    sample.sampleRow = {
      rowId: "ROW-142",
      rawPhone: "555.014.8921",
      duplicateFlag: "Check pending",
    };
  }
  if (types.has("business-documents")) {
    sample.documentName = "vendor_request_sample.pdf";
    sample.pageCount = 3;
  }
  if (types.has("custom-data")) {
    sample.customPayload = {
      referenceCode: "REF-904",
      status: "Pending review",
    };
  }

  return sample;
}

function defaultDataTypesForDomain(domain) {
  switch (domain) {
    case "customer-support":
      return ["contact-details", "email-addresses", "support-messages"];
    case "data-processing":
      return ["spreadsheet-records", "contact-details", "email-addresses"];
    case "ecommerce-orders":
      return ["orders-transactions", "product-info", "contact-details"];
    case "whatsapp-workflow":
      return ["contact-details", "phone-numbers", "customer-inquiries"];
    case "email-automation":
      return ["contact-details", "email-addresses", "customer-inquiries"];
    case "sales-crm":
      return ["contact-details", "email-addresses", "customer-inquiries"];
    case "marketing-automation":
      return ["contact-details", "email-addresses", "form-submissions"];
    case "business-process":
      return ["business-documents", "contact-details", "custom-data"];
    default:
      return ["contact-details", "email-addresses", "customer-inquiries", "form-submissions"];
  }
}

function defaultSourceForDomain(domain) {
  const map = {
    "lead-management": "Website Contact Form",
    "sales-crm": "Inbound Demo & Proposal Request",
    "customer-support": "Support Inbox / Help Portal",
    "whatsapp-workflow": "Simulated WhatsApp Business Thread",
    "email-automation": "Incoming Shared Mailbox",
    "data-processing": "Uploaded Spreadsheet / CSV Batch",
    "ecommerce-orders": "Online Storefront Checkout Event",
    "marketing-automation": "Campaign Landing Page Signup",
    "business-process": "Internal Operations Request Form",
    "custom-process": "Business Trigger / Webhook Event",
  };
  return map[domain] || "Business Input Event";
}

function summarizePrompt(prompt, fallback) {
  if (!prompt) {
    return fallback;
  }
  return prompt.length > 140 ? `${prompt.slice(0, 137)}...` : prompt;
}

const DOMAIN_TEMPLATES = {
  "lead-management": ({ sampleInput, source, processing, output, promptSummary }) => ({
    title: "Website Lead Intake & Routing Blueprint",
    categoryLabel: "Lead Management",
    triggerSummary: source || "New website form or client inquiry received",
    decisionLogic: "Classify inquiry topic and prioritize high-intent project briefs for fast follow-up",
    outputSummary: output || "Organized CRM lead record & personalized follow-up draft preview",
    manualTasksSimplified: [
      "Manually copying form details into tracking sheets or CRM",
      "Sorting which team member should review each inquiry",
      "Drafting repetitive first-response acknowledgement messages",
    ],
    nodes: [
      {
        id: "node-trigger",
        type: "trigger",
        label: "Website Form Trigger",
        shortLabel: "Trigger",
        purpose: "Captures incoming inquiry fields the moment a visitor submits your form.",
        rules: ["Listen for structured inquiry payload", "Attach timestamp and source channel metadata"],
        inputPreview: { event: "form.submitted", source: source || "Website Contact Form" },
        outputPreview: sampleInput,
        logMessage: "Received synthetic website inquiry payload from simulated form trigger.",
      },
      {
        id: "node-validate",
        type: "validation",
        label: "Data Validation",
        shortLabel: "Validate",
        purpose: "Verifies required fields are present and formats contact details cleanly.",
        rules: ["Confirm contact name and email format", "Normalize whitespace and strip invalid characters"],
        inputPreview: sampleInput,
        outputPreview: { ...sampleInput, validationStatus: "Passed", completeness: "100% required fields present" },
        logMessage: "Validated required fields and normalized contact record format.",
      },
      {
        id: "node-classify",
        type: "classification",
        label: "Lead Classification",
        shortLabel: "Classify",
        purpose: processing || "Categorizes the inquiry topic and service line based on submitted details.",
        rules: ["Detect service category from inquiry context", "Tag commercial vs general inquiry intent"],
        inputPreview: { inquiry: sampleInput.inquirySummary || promptSummary },
        outputPreview: { category: "Web & Automation Project", intent: "Commercial Inquiry" },
        logMessage: "Classified inquiry under Web & Automation Project.",
      },
      {
        id: "node-priority",
        type: "decision",
        label: "Priority Detection",
        shortLabel: "Priority",
        purpose: "Evaluates urgency signals, timeline cues, and project scope to set response priority.",
        rules: ["High-intent project brief -> High Priority SLA", "General question -> Standard Review queue"],
        inputPreview: { category: "Web & Automation Project", intent: "Commercial Inquiry" },
        outputPreview: { priority: "High Priority", targetResponse: "Within 4 business hours (illustrative)" },
        logMessage: "Scored lead priority as High Priority based on commercial intent.",
      },
      {
        id: "node-route",
        type: "routing",
        label: "Team Assignment",
        shortLabel: "Route",
        purpose: "Routes the qualified lead to the right specialist queue based on service type.",
        rules: ["Match Web/Automation category -> Solutions Team", "Attach SLA reminder target (24h response)"],
        inputPreview: { category: "Web & Automation Project", priority: "High Priority" },
        outputPreview: { assignedQueue: "Solutions Consulting Queue", owner: "Lead Solutions Specialist (Sample)", followUpTarget: "Within 24 hours" },
        logMessage: "Routed qualified lead to Solutions Consulting Queue.",
      },
      {
        id: "node-notify",
        type: "notification",
        label: "Follow-Up Preparation",
        shortLabel: "Draft Reply",
        purpose: "Prepares a tailored follow-up draft for human review before anything is sent.",
        rules: ["Insert visitor name and topic context", "Hold in draft queue — no live email sent in simulation"],
        inputPreview: { recipient: sampleInput.email || "alex.morgan@example.com", topic: "Web & Automation Project" },
        outputPreview: {
          mode: "Draft Preview Only (Simulated)",
          subject: "Thanks for reaching out about your project — InnoInventive",
          previewBody: "Hi Alex, thanks for sharing your workflow goals. Our team has reviewed your inquiry and can walk through next steps.",
        },
        logMessage: "Generated personalized follow-up draft preview (simulated, not sent).",
      },
      {
        id: "node-output",
        type: "output",
        label: "CRM Record Preview",
        shortLabel: "Output",
        purpose: output || "Assembles a clean, ready-to-store CRM record for your sales pipeline.",
        rules: ["Combine validated contact + classification + owner", "Mark status as New — Ready for Review"],
        inputPreview: { assignedQueue: "Solutions Consulting Queue", draftReady: true },
        outputPreview: {
          recordId: "LEAD-2026-041",
          contact: sampleInput.contactName || "Alex Morgan",
          email: sampleInput.email || "alex.morgan@example.com",
          segment: "Web & Automation Project",
          priority: "High Priority",
          assignedTo: "Solutions Consulting Queue",
          followUpDraftStatus: "Prepared for review",
          simulatedOnly: true,
        },
        logMessage: "Completed simulated CRM lead record preview (LEAD-2026-041).",
      },
    ],
  }),

  "customer-support": ({ sampleInput, source, processing, output, promptSummary }) => ({
    title: "Customer Support Triage & Response Blueprint",
    categoryLabel: "Customer Support",
    triggerSummary: source || "New customer support email or help request received",
    decisionLogic: "Classify request topic, evaluate urgency, and route to the right support queue",
    outputSummary: output || "Prioritized support ticket preview & suggested response draft",
    manualTasksSimplified: [
      "Reading every incoming email manually to determine urgency",
      "Forwarding tickets between technical, billing, and account queues",
      "Typing repeated acknowledgement and troubleshooting replies",
    ],
    nodes: [
      {
        id: "node-trigger",
        type: "trigger",
        label: "Incoming Support Request",
        shortLabel: "Trigger",
        purpose: "Receives customer messages from your support inbox or web help form.",
        rules: ["Capture sender metadata and message body", "Assign temporary tracking token"],
        inputPreview: { channel: source || "Support Inbox", event: "message.received" },
        outputPreview: sampleInput,
        logMessage: "Captured synthetic customer support message.",
      },
      {
        id: "node-classify",
        type: "classification",
        label: "Issue Classification",
        shortLabel: "Classify",
        purpose: processing || "Identifies whether the request relates to technical help, billing, or general guidance.",
        rules: ["Extract topic signals from message text", "Tag affected module or product area"],
        inputPreview: { message: sampleInput.messageBody || promptSummary },
        outputPreview: { topic: "Technical / Data Export", sentiment: "Time-sensitive", confidence: "Rule-matched (sample)" },
        logMessage: "Classified support ticket under Technical / Data Export.",
      },
      {
        id: "node-decision",
        type: "decision",
        label: "Priority Detection",
        shortLabel: "Decision",
        purpose: "Evaluates urgency indicators such as deadlines, outages, or account blockers.",
        rules: ["Deadline keyword detected -> Escalate to Urgent", "Standard questions -> Normal queue"],
        inputPreview: { topic: "Technical / Data Export", deadlineMentioned: true },
        outputPreview: { priority: "Urgent (P2)", slaWindow: "Target 4-hour review (illustrative)" },
        logMessage: "Detected deadline mention; assigned Urgent (P2) priority.",
      },
      {
        id: "node-route",
        type: "routing",
        label: "Department Routing",
        shortLabel: "Route",
        purpose: "Assigns the ticket to the right specialist team with full context attached.",
        rules: ["Technical / Data Export -> Engineering Support Desk", "Attach customer profile context"],
        inputPreview: { topic: "Technical / Data Export", priority: "Urgent (P2)" },
        outputPreview: { department: "Technical Support Desk", queuePosition: "#1 Urgent Queue" },
        logMessage: "Routed ticket to Technical Support Desk.",
      },
      {
        id: "node-notify",
        type: "notification",
        label: "Suggested Reply Draft",
        shortLabel: "Draft Reply",
        purpose: "Drafts a clear, helpful acknowledgement for an agent to approve.",
        rules: ["Reference customer issue specifically", "Keep as draft only — no external message sent"],
        inputPreview: { customer: sampleInput.contactName || "Alex Morgan", topic: "Data Export" },
        outputPreview: {
          mode: "Agent Review Draft (Simulated)",
          suggestedReply: "Hi Alex, we've logged your CSV export issue under priority review (TKT-2041) and our technical team is checking the refresh job now.",
        },
        logMessage: "Prepared suggested agent reply draft (simulated).",
      },
      {
        id: "node-output",
        type: "output",
        label: "Support Ticket Preview",
        shortLabel: "Output",
        purpose: output || "Outputs a complete, structured support ticket ready for resolution.",
        rules: ["Store ticket ID, priority, queue, and draft reply", "Expose status in simulated helpdesk log"],
        inputPreview: { department: "Technical Support Desk", priority: "Urgent (P2)" },
        outputPreview: {
          ticketId: "TKT-2041",
          requester: sampleInput.contactName || "Alex Morgan",
          category: "Technical / Data Export",
          priority: "Urgent (P2)",
          department: "Technical Support Desk",
          draftReplyReady: true,
          simulatedOnly: true,
        },
        logMessage: "Created simulated support ticket preview TKT-2041.",
      },
    ],
  }),

  "data-processing": ({ sampleInput, source, processing, output }) => ({
    title: "Automated Spreadsheet & Record Processing Blueprint",
    categoryLabel: "Data & Spreadsheets",
    triggerSummary: source || "New spreadsheet upload or scheduled sheet sync",
    decisionLogic: "Separate clean normalized records from incomplete or duplicate rows automatically",
    outputSummary: output || "Clean standardized dataset & exception summary preview",
    manualTasksSimplified: [
      "Manually reformatting phone numbers, dates, and emails row by row",
      "Hunting for duplicate records across multiple spreadsheets",
      "Compiling weekly cleanup and exception summaries by hand",
    ],
    nodes: [
      {
        id: "node-trigger",
        type: "trigger",
        label: "Spreadsheet Input",
        shortLabel: "Trigger",
        purpose: "Detects newly added spreadsheet rows or uploaded CSV batches.",
        rules: ["Watch designated input sheet or file drop", "Read column headers and row count"],
        inputPreview: { source: source || "CSV / Spreadsheet Batch" },
        outputPreview: sampleInput,
        logMessage: "Loaded synthetic spreadsheet batch (48 sample rows).",
      },
      {
        id: "node-validate",
        type: "validation",
        label: "Schema & Field Validation",
        shortLabel: "Validate",
        purpose: "Checks required columns and identifies malformed emails, phones, or blanks.",
        rules: ["Verify required fields exist per row", "Flag rows missing mandatory identifiers"],
        inputPreview: { rowsDetected: 48, sampleRow: sampleInput.sampleRow || { rowId: "ROW-142" } },
        outputPreview: { validRows: 45, flaggedRows: 3, schemaMatch: "Verified" },
        logMessage: "Validated 48 rows: 45 passed schema checks, 3 flagged for review.",
      },
      {
        id: "node-decision",
        type: "decision",
        label: "Duplicate Detection",
        shortLabel: "Deduplicate",
        purpose: "Compares email and key identifiers to prevent duplicate records entering downstream tools.",
        rules: ["Match normalized email + reference key", "Separate 2 duplicate rows into review log"],
        inputPreview: { validRows: 45 },
        outputPreview: { uniqueRows: 43, duplicatesIsolated: 2 },
        logMessage: "Isolated 2 duplicate entries; 43 unique records ready for formatting.",
      },
      {
        id: "node-transform",
        type: "transformation",
        label: "Data Standardization",
        shortLabel: "Transform",
        purpose: processing || "Formats phone numbers, casing, dates, and categories into a consistent structure.",
        rules: ["Convert phone to E.164 display style", "Trim whitespace and standardize capitalization"],
        inputPreview: { rawPhone: "555.014.8921", email: "ALEX.MORGAN@EXAMPLE.COM" },
        outputPreview: { formattedPhone: "+1 (555) 014-8921", email: "alex.morgan@example.com", normalized: true },
        logMessage: "Standardized formatting across 43 unique sample records.",
      },
      {
        id: "node-output",
        type: "output",
        label: "Processed Output Preview",
        shortLabel: "Output",
        purpose: output || "Delivers clean records ready for reporting dashboards plus a clear exception log.",
        rules: ["Export structured summary record", "Keep flagged/duplicate rows visible for human check"],
        inputPreview: { uniqueRows: 43, exceptions: 5 },
        outputPreview: {
          batchId: "BATCH-2026-12",
          totalProcessed: 48,
          cleanRecordsReady: 43,
          duplicatesRemoved: 2,
          incompleteFlagged: 3,
          status: "Ready for export (simulated)",
          simulatedOnly: true,
        },
        logMessage: "Generated clean output dataset and exception summary preview.",
      },
    ],
  }),

  "ecommerce-orders": ({ sampleInput, source, processing, output }) => ({
    title: "E-Commerce Order Verification & Fulfillment Blueprint",
    categoryLabel: "E-Commerce & Orders",
    triggerSummary: source || "New storefront order submitted",
    decisionLogic: "Verify order details and branch high-value or custom orders for priority review",
    outputSummary: output || "Fulfillment-ready order record & customer status notification preview",
    manualTasksSimplified: [
      "Manually checking each new order for complete shipping info",
      "Spotting priority or multi-item orders for special handling",
      "Updating internal fulfillment logs and drafting customer updates",
    ],
    nodes: [
      {
        id: "node-trigger",
        type: "trigger",
        label: "Order Event Trigger",
        shortLabel: "Trigger",
        purpose: "Receives order line items and buyer details immediately after checkout.",
        rules: ["Capture order ID, SKU list, and buyer details", "Ensure idempotent event key"],
        inputPreview: { event: "order.created", store: source || "Online Storefront" },
        outputPreview: sampleInput,
        logMessage: "Captured simulated storefront order ORD-4829.",
      },
      {
        id: "node-validate",
        type: "validation",
        label: "Order & Address Check",
        shortLabel: "Validate",
        purpose: "Confirms SKU availability, quantities, and required delivery contact details.",
        rules: ["Validate SKU and quantity > 0", "Verify shipping email/phone present"],
        inputPreview: { orderId: sampleInput.orderId || "ORD-4829", quantity: sampleInput.quantity || 3 },
        outputPreview: { stockStatus: "In stock (simulated)", contactVerified: true },
        logMessage: "Verified product availability and buyer contact completeness.",
      },
      {
        id: "node-decision",
        type: "decision",
        label: "Order Priority Rule",
        shortLabel: "Decision",
        purpose: processing || "Applies business thresholds to identify priority or bulk shipments.",
        rules: ["Order total > $300 -> Priority Fulfillment Tag", "Standard orders -> Regular queue"],
        inputPreview: { orderTotal: sampleInput.orderTotal || "$420.00 (sample)" },
        outputPreview: { fulfillmentTier: "Priority Fulfillment", reviewNeeded: false },
        logMessage: "Tagged order ORD-4829 for Priority Fulfillment.",
      },
      {
        id: "node-notify",
        type: "notification",
        label: "Order Confirmation Preview",
        shortLabel: "Notify",
        purpose: "Prepares a clear order confirmation summary without sending live messages.",
        rules: ["Include order ID and item count", "Display preview only inside sandbox"],
        inputPreview: { recipient: sampleInput.email || "alex.morgan@example.com", orderId: "ORD-4829" },
        outputPreview: {
          mode: "Notification Preview (Simulated)",
          message: "Order ORD-4829 is confirmed and queued for priority fulfillment.",
        },
        logMessage: "Prepared simulated customer confirmation message.",
      },
      {
        id: "node-output",
        type: "output",
        label: "Fulfillment Record Preview",
        shortLabel: "Output",
        purpose: output || "Produces a synchronized fulfillment record ready for packing and tracking.",
        rules: ["Combine verified order + tier + dispatch status", "Log in simulated operations feed"],
        inputPreview: { fulfillmentTier: "Priority Fulfillment" },
        outputPreview: {
          orderId: sampleInput.orderId || "ORD-4829",
          customer: sampleInput.contactName || "Alex Morgan",
          tier: "Priority Fulfillment",
          fulfillmentStatus: "Queued for packing (simulated)",
          simulatedOnly: true,
        },
        logMessage: "Completed simulated fulfillment record for ORD-4829.",
      },
    ],
  }),

  "whatsapp-workflow": ({ sampleInput, source, processing, output, promptSummary }) => ({
    title: "WhatsApp Business Inquiry & Handoff Blueprint",
    categoryLabel: "WhatsApp Workflows",
    triggerSummary: source || "Incoming WhatsApp business inquiry received",
    decisionLogic: "Detect inquiry type, prepare instant structured reply preview, and escalate complex questions",
    outputSummary: output || "Structured chat summary, reply preview & CRM contact entry",
    manualTasksSimplified: [
      "Answering the same introductory questions repeatedly on WhatsApp",
      "Copying phone numbers and inquiries manually from chat threads",
      "Missing follow-ups when multiple team members share inquiries",
    ],
    nodes: [
      {
        id: "node-trigger",
        type: "trigger",
        label: "Incoming Chat Message",
        shortLabel: "Trigger",
        purpose: "Captures incoming WhatsApp inquiry details and sender phone metadata.",
        rules: ["Parse sender name, phone number, and text", "Attach conversation thread ID"],
        inputPreview: { channel: source || "Simulated WhatsApp Business" },
        outputPreview: sampleInput,
        logMessage: "Received synthetic WhatsApp inquiry payload.",
      },
      {
        id: "node-classify",
        type: "classification",
        label: "Intent Detection",
        shortLabel: "Classify",
        purpose: processing || "Recognizes whether the sender is asking for pricing, services, booking, or support.",
        rules: ["Analyze inquiry keywords", "Assign service interest tag"],
        inputPreview: { text: sampleInput.inquirySummary || promptSummary },
        outputPreview: { detectedIntent: "Service & Project Inquiry", needsHumanFollowUp: true },
        logMessage: "Detected Service & Project Inquiry intent.",
      },
      {
        id: "node-decision",
        type: "decision",
        label: "Auto-Reply vs Handoff",
        shortLabel: "Decision",
        purpose: "Decides whether a quick informational reply suffices or a human specialist should join.",
        rules: ["Custom project inquiry -> Prepare welcome reply + notify specialist", "FAQ query -> Suggest quick answer"],
        inputPreview: { needsHumanFollowUp: true },
        outputPreview: { action: "Send welcome preview + escalate to specialist queue" },
        logMessage: "Decision branch selected: Welcome preview + human handoff.",
      },
      {
        id: "node-notify",
        type: "notification",
        label: "Chat Response Preview",
        shortLabel: "Reply Preview",
        purpose: "Drafts a polite, concise WhatsApp acknowledgement inside the simulation sandbox.",
        rules: ["Keep reply friendly and brief", "Never send real WhatsApp messages"],
        inputPreview: { to: sampleInput.phone || "+1 (555) 014-8921" },
        outputPreview: {
          mode: "Simulated WhatsApp Preview",
          replyText: "Hi Alex! Thanks for messaging InnoInventive. We've noted your automation inquiry and a specialist will follow up shortly.",
        },
        logMessage: "Prepared simulated WhatsApp response preview.",
      },
      {
        id: "node-output",
        type: "output",
        label: "Logged Inquiry Preview",
        shortLabel: "Output",
        purpose: output || "Stores a structured contact & chat summary so no WhatsApp lead slips through.",
        rules: ["Save phone, intent, and handoff owner", "Mark status as Awaiting Team Follow-Up"],
        inputPreview: { owner: "Client Solutions Team" },
        outputPreview: {
          threadId: "WA-SIM-318",
          contact: sampleInput.contactName || "Alex Morgan",
          phone: sampleInput.phone || "+1 (555) 014-8921",
          intent: "Service & Project Inquiry",
          handoffStatus: "Assigned for specialist reply",
          simulatedOnly: true,
        },
        logMessage: "Logged simulated WhatsApp lead record WA-SIM-318.",
      },
    ],
  }),

  "email-automation": ({ sampleInput, source, processing, output, promptSummary }) => ({
    title: "Smart Email Triage & Follow-Up Blueprint",
    categoryLabel: "Email Automation",
    triggerSummary: source || "Incoming email detected in shared business mailbox",
    decisionLogic: "Extract sender context, classify email purpose, and prepare tailored draft reply",
    outputSummary: output || "Labeled inbox item, structured summary & follow-up draft preview",
    manualTasksSimplified: [
      "Manually reading and sorting mixed emails in a shared inbox",
      "Forgetting to follow up on important client threads",
      "Writing repetitive first-touch responses from scratch",
    ],
    nodes: [
      {
        id: "node-trigger",
        type: "trigger",
        label: "Mailbox Trigger",
        shortLabel: "Trigger",
        purpose: "Watches for new business emails matching configured inbox rules.",
        rules: ["Ignore automated newsletters and bounce notices", "Capture sender, subject, and body"],
        inputPreview: { mailbox: source || "hello@innoinventive.com (simulated)" },
        outputPreview: sampleInput,
        logMessage: "Detected synthetic incoming business email.",
      },
      {
        id: "node-classify",
        type: "classification",
        label: "Topic & Urgency Triage",
        shortLabel: "Classify",
        purpose: processing || "Categorizes the email into Sales, Support, Partnership, or General.",
        rules: ["Extract core topic and action requested", "Apply inbox label and urgency marker"],
        inputPreview: { summary: sampleInput.inquirySummary || promptSummary },
        outputPreview: { label: "Project Inquiry", urgency: "Standard — Reply < 24h" },
        logMessage: "Labeled email as Project Inquiry with 24h reply target.",
      },
      {
        id: "node-transform",
        type: "transformation",
        label: "Key Details Extraction",
        shortLabel: "Extract",
        purpose: "Pulls contact info and project requirements into clean structured fields.",
        rules: ["Extract sender name, company, and requested outcome", "Generate two-line internal summary"],
        inputPreview: sampleInput,
        outputPreview: {
          sender: sampleInput.contactName || "Alex Morgan",
          email: sampleInput.email || "alex.morgan@example.com",
          briefSummary: summarizePrompt(promptSummary, "Client requested workflow automation discussion."),
        },
        logMessage: "Extracted structured contact and brief summary fields.",
      },
      {
        id: "node-notify",
        type: "notification",
        label: "Follow-Up Draft Preview",
        shortLabel: "Draft",
        purpose: "Composes a personalized reply draft ready for quick approval.",
        rules: ["Reference sender's question naturally", "Keep strictly in simulated draft state"],
        inputPreview: { to: sampleInput.email || "alex.morgan@example.com" },
        outputPreview: {
          mode: "Draft Preview Only (Simulated)",
          subject: "Re: Your Automation Inquiry",
          body: "Hi Alex, thanks for reaching out. We reviewed your email and would be glad to share how we can simplify this workflow.",
        },
        logMessage: "Created simulated email draft preview.",
      },
      {
        id: "node-output",
        type: "output",
        label: "Organized Thread Output",
        shortLabel: "Output",
        purpose: output || "Logs the categorized email summary and follow-up reminder in your tracker.",
        rules: ["Link draft ID with contact record", "Schedule internal follow-up reminder"],
        inputPreview: { label: "Project Inquiry", draftCreated: true },
        outputPreview: {
          threadRef: "MAIL-2026-884",
          label: "Project Inquiry",
          draftReady: true,
          followUpReminder: "48 hours if no reply (illustrative)",
          simulatedOnly: true,
        },
        logMessage: "Completed simulated email triage record MAIL-2026-884.",
      },
    ],
  }),

  "sales-crm": ({ sampleInput, source, processing, output, promptSummary }) => ({
    title: "Sales Pipeline & CRM Sync Blueprint",
    categoryLabel: "Sales & CRM Automation",
    triggerSummary: source || "New prospect inquiry or demo booking received",
    decisionLogic: "Qualify prospect signals, assign deal stage, and trigger internal prep tasks",
    outputSummary: output || "Enriched CRM deal card & next-step task checklist preview",
    manualTasksSimplified: [
      "Manually creating contact, company, and deal records in CRM",
      "Forgetting follow-up tasks after discovery inquiries",
      "Inconsistent pipeline stages across sales team members",
    ],
    nodes: [
      {
        id: "node-trigger",
        type: "trigger",
        label: "Prospect Capture",
        shortLabel: "Trigger",
        purpose: "Captures prospect contact details and stated goals from your intake channel.",
        rules: ["Standardize lead source attribution", "Check existing CRM contact match"],
        inputPreview: { source: source || "Demo / Inquiry Intake" },
        outputPreview: sampleInput,
        logMessage: "Captured synthetic sales prospect record.",
      },
      {
        id: "node-validate",
        type: "validation",
        label: "Contact Deduplication",
        shortLabel: "Validate",
        purpose: "Verifies whether the prospect already exists to avoid duplicate CRM entries.",
        rules: ["Match on email address", "Confirm required sales qualification fields"],
        inputPreview: { email: sampleInput.email || "alex.morgan@example.com" },
        outputPreview: { duplicateFound: false, action: "Create new simulated CRM record" },
        logMessage: "Verified no duplicate CRM contact exists.",
      },
      {
        id: "node-decision",
        type: "decision",
        label: "Qualification & Stage",
        shortLabel: "Qualify",
        purpose: processing || "Assigns initial fit tier and starting pipeline stage from stated requirements.",
        rules: ["Clear project scope -> Qualified Discovery stage", "General inquiry -> Nurture stage"],
        inputPreview: { brief: sampleInput.inquirySummary || promptSummary },
        outputPreview: { stage: "Qualified Discovery", fitTier: "Strong Fit (Sample)" },
        logMessage: "Assigned deal to Qualified Discovery stage.",
      },
      {
        id: "node-route",
        type: "routing",
        label: "Account Owner Routing",
        shortLabel: "Route",
        purpose: "Assigns the opportunity and creates a discovery call prep reminder.",
        rules: ["Assign to Solutions Account Lead", "Create 24-hour outreach task"],
        inputPreview: { stage: "Qualified Discovery" },
        outputPreview: { owner: "Solutions Lead (Sample)", nextTask: "Review brief & schedule discovery call" },
        logMessage: "Assigned deal owner and queued discovery follow-up task.",
      },
      {
        id: "node-output",
        type: "output",
        label: "CRM Deal Preview",
        shortLabel: "Output",
        purpose: output || "Displays the structured CRM deal record ready for your sales pipeline.",
        rules: ["Link contact, company, stage, and task list", "Record audit trail entry"],
        inputPreview: { stage: "Qualified Discovery", owner: "Solutions Lead (Sample)" },
        outputPreview: {
          dealId: "DEAL-2026-109",
          contact: sampleInput.contactName || "Alex Morgan",
          company: sampleInput.company || "Northstar Retail (Sample)",
          stage: "Qualified Discovery",
          nextTask: "Schedule discovery call",
          simulatedOnly: true,
        },
        logMessage: "Created simulated CRM deal DEAL-2026-109.",
      },
    ],
  }),

  "marketing-automation": ({ sampleInput, source, processing, output, promptSummary }) => ({
    title: "Audience Segmentation & Campaign Workflow Blueprint",
    categoryLabel: "Marketing Automation",
    triggerSummary: source || "New subscriber or campaign landing page signup",
    decisionLogic: "Tag audience interest segment and prepare matching onboarding sequence preview",
    outputSummary: output || "Segmented contact profile & scheduled onboarding content preview",
    manualTasksSimplified: [
      "Manually tagging signups by campaign source or service interest",
      "Sending welcome resources one by one to new leads",
      "Tracking campaign engagement across separate spreadsheets",
    ],
    nodes: [
      {
        id: "node-trigger",
        type: "trigger",
        label: "Signup Event Trigger",
        shortLabel: "Trigger",
        purpose: "Captures new campaign signups alongside source page and interest signals.",
        rules: ["Record consent flag and signup source", "Normalize email address"],
        inputPreview: { channel: source || "Campaign Landing Page" },
        outputPreview: sampleInput,
        logMessage: "Captured synthetic campaign signup record.",
      },
      {
        id: "node-classify",
        type: "classification",
        label: "Audience Segmentation",
        shortLabel: "Segment",
        purpose: processing || "Groups the subscriber into the most relevant topic track.",
        rules: ["Match inquiry/page interest to content segment", "Avoid duplicate overlapping tracks"],
        inputPreview: { interest: sampleInput.inquirySummary || promptSummary },
        outputPreview: { segment: "Business Automation Interest", track: "Educational Overview Track" },
        logMessage: "Assigned contact to Business Automation Interest segment.",
      },
      {
        id: "node-notify",
        type: "notification",
        label: "Welcome Sequence Preview",
        shortLabel: "Preview",
        purpose: "Prepares the introductory welcome resource preview inside the sandbox.",
        rules: ["Personalize greeting with first name", "Simulation only — no real email dispatched"],
        inputPreview: { segment: "Business Automation Interest" },
        outputPreview: {
          mode: "Sequence Step 1 Preview (Simulated)",
          subject: "Welcome — Practical ideas for automating repetitive workflows",
        },
        logMessage: "Generated simulated Step 1 welcome email preview.",
      },
      {
        id: "node-output",
        type: "output",
        label: "Audience Record Output",
        shortLabel: "Output",
        purpose: output || "Outputs the updated audience profile and attribution summary.",
        rules: ["Log campaign source + segment tag", "Update simulated conversion digest"],
        inputPreview: { segment: "Business Automation Interest" },
        outputPreview: {
          subscriberId: "SUB-2026-512",
          email: sampleInput.email || "alex.morgan@example.com",
          segment: "Business Automation Interest",
          sequenceState: "Step 1 Preview Prepared",
          simulatedOnly: true,
        },
        logMessage: "Finalized simulated segmented subscriber profile SUB-2026-512.",
      },
    ],
  }),

  "business-process": ({ sampleInput, source, processing, output, promptSummary }) => ({
    title: "Business Process & Approval Automation Blueprint",
    categoryLabel: "Business Process Automation",
    triggerSummary: source || "Internal operations or approval request submitted",
    decisionLogic: "Validate request details, evaluate policy thresholds, and route approvals automatically",
    outputSummary: output || "Audit-ready approval log & simulated stakeholder status update",
    manualTasksSimplified: [
      "Chasing managers across email threads for manual sign-off",
      "Checking policy limits and missing documentation by hand",
      "Maintaining scattered approval spreadsheets for compliance audits",
    ],
    nodes: [
      {
        id: "node-trigger",
        type: "trigger",
        label: "Process Request Trigger",
        shortLabel: "Trigger",
        purpose: "Captures internal operational requests such as vendor onboarding, purchases, or policy reviews.",
        rules: ["Accept structured internal request payload", "Assign simulation tracking reference"],
        inputPreview: { source: source || "Internal Operations Form", event: "request.submitted" },
        outputPreview: sampleInput,
        logMessage: "Captured synthetic business process request payload.",
      },
      {
        id: "node-validate",
        type: "validation",
        label: "Submission Validation",
        shortLabel: "Validate",
        purpose: "Confirms cost center, requester details, and supporting fields are complete before review.",
        rules: ["Check mandatory requester and document reference fields", "Reject incomplete payloads before manager routing"],
        inputPreview: sampleInput,
        outputPreview: { ...sampleInput, completeness: "100% verified", validationPassed: true },
        logMessage: "Validated request completeness and required operational fields.",
      },
      {
        id: "node-decision",
        type: "decision",
        label: "Policy & Threshold Check",
        shortLabel: "Policy Check",
        purpose: processing || `Evaluates business thresholds aligned to: "${summarizePrompt(promptSummary, "budget and approval rules")}".`,
        rules: ["Under threshold -> Standard team lead review", "Above threshold -> Department manager sign-off required"],
        inputPreview: { validationPassed: true, requestType: "Vendor / Operations Approval" },
        outputPreview: { policyTier: "Manager Review Tier", complianceFlag: "Compliant (Sample)" },
        logMessage: "Evaluated policy tier: assigned Manager Review Tier.",
      },
      {
        id: "node-route",
        type: "routing",
        label: "Approval Routing",
        shortLabel: "Route",
        purpose: "Assigns the request to the designated approver queue with full supporting context.",
        rules: ["Route Manager Review Tier -> Operations Approver Queue", "Attach escalation reminder if idle"],
        inputPreview: { policyTier: "Manager Review Tier" },
        outputPreview: { approverQueue: "Operations Management Desk (Simulated)", slaReminder: "24h review window" },
        logMessage: "Routed request to simulated Operations Management Desk.",
      },
      {
        id: "node-notify",
        type: "notification",
        label: "Stakeholder Status Preview",
        shortLabel: "Notify",
        purpose: "Prepares status update notifications for requester and approver without sending real messages.",
        rules: ["Draft concise status notification", "Keep strictly in simulated preview mode"],
        inputPreview: { approverQueue: "Operations Management Desk (Simulated)" },
        outputPreview: {
          mode: "Notification Preview Only (Simulated)",
          summary: "Request PROC-2026-318 validated and queued for Operations Management review.",
        },
        logMessage: "Prepared simulated stakeholder notification preview.",
      },
      {
        id: "node-output",
        type: "output",
        label: "Audit Record Preview",
        shortLabel: "Output",
        purpose: output || "Generates a clean, timestamped audit trail record for internal operations tracking.",
        rules: ["Bundle submission, policy decision, and approval queue", "Mark strictly as simulated preview"],
        inputPreview: { approverQueue: "Operations Management Desk (Simulated)", statusPrepared: true },
        outputPreview: {
          processId: "PROC-2026-318",
          requester: sampleInput.contactName || "Alex Morgan",
          policyTier: "Manager Review Tier",
          assignedQueue: "Operations Management Desk (Simulated)",
          auditReady: true,
          simulatedOnly: true,
        },
        logMessage: "Generated simulated audit-ready process record PROC-2026-318.",
      },
    ],
  }),

  "custom-process": ({ sampleInput, source, processing, output, promptSummary }) => ({
    title: "Custom Business Workflow Blueprint",
    categoryLabel: "Custom Automation",
    triggerSummary: source || "Incoming business event or structured request",
    decisionLogic: "Validate incoming data, apply tailored business rules, and route structured outputs",
    outputSummary: output || "Clean processed record & internal notification preview",
    manualTasksSimplified: [
      "Manual data entry and copying between disconnected business tools",
      "Repeated rule-checking and status updates by team members",
      "Inconsistent record formatting across departments",
    ],
    nodes: [
      {
        id: "node-trigger",
        type: "trigger",
        label: "Workflow Trigger",
        shortLabel: "Trigger",
        purpose: `Starts the workflow when ${source ? `"${source}"` : "a new business event"} occurs.`,
        rules: ["Listen for structured input payload", "Tag event with unique simulation ID"],
        inputPreview: { triggerSource: source || "Business Input Event" },
        outputPreview: sampleInput,
        logMessage: "Triggered simulated custom workflow with synthetic payload.",
      },
      {
        id: "node-validate",
        type: "validation",
        label: "Input Validation",
        shortLabel: "Validate",
        purpose: "Ensures all expected fields are clean, formatted, and safe before processing.",
        rules: ["Verify required fields exist", "Sanitize and normalize values"],
        inputPreview: sampleInput,
        outputPreview: { ...sampleInput, validated: true },
        logMessage: "Validated and normalized incoming business data.",
      },
      {
        id: "node-transform",
        type: "transformation",
        label: "Business Rule Processing",
        shortLabel: "Process",
        purpose: processing || `Applies structured workflow rules based on your goal: "${summarizePrompt(promptSummary, "streamline repetitive steps")}".`,
        rules: ["Map raw input fields into standardized internal format", "Apply custom categorization and status flags"],
        inputPreview: { requirement: summarizePrompt(promptSummary, "Custom business process") },
        outputPreview: {
          processedState: "Structured & Classified",
          appliedGoal: processing || "Automated organization & routing",
          priority: "Standard",
        },
        logMessage: "Applied structured transformation and business rules.",
      },
      {
        id: "node-route",
        type: "routing",
        label: "Smart Routing & Preview",
        shortLabel: "Route",
        purpose: "Directs the processed record to the right internal team or target view.",
        rules: ["Match processed category to responsible queue", "Prepare optional status summary"],
        inputPreview: { processedState: "Structured & Classified" },
        outputPreview: { destination: "Operations Workspace (Simulated)", alertPrepared: true },
        logMessage: "Routed processed record to simulated Operations Workspace.",
      },
      {
        id: "node-output",
        type: "output",
        label: "Completed Output Preview",
        shortLabel: "Output",
        purpose: output || "Delivers a clean, audit-ready final record with zero manual copying.",
        rules: ["Bundle input summary, rules applied, and final state", "Keep strictly within browser simulation"],
        inputPreview: { destination: "Operations Workspace (Simulated)" },
        outputPreview: {
          workflowRef: "FLOW-2026-701",
          summary: summarizePrompt(promptSummary, "Custom automated workflow preview"),
          targetOutput: output || "Structured business record & alert preview",
          status: "Completed (Simulated)",
          simulatedOnly: true,
        },
        logMessage: "Completed simulated custom workflow preview FLOW-2026-701.",
      },
    ],
  }),
};

function inferEdgeLabel(fromNode, toNode) {
  const pairLabels = {
    trigger: "Payload",
    input: "Extracted",
    validation: "Validated",
    classification: "Classified",
    decision: "Evaluated",
    transformation: "Normalized",
    routing: "Routed",
    notification: "Draft Ready",
  };
  return pairLabels[fromNode.type] || toNode.shortLabel;
}

function adaptNodesToRequirement(baseNodes, prompt, processingGoal, desiredOutput) {
  const combined = `${prompt} ${processingGoal} ${desiredOutput}`.toLowerCase();
  const nodes = baseNodes.map((n) => ({ ...n, rules: [...(n.rules || [])] }));

  const hasDuplicateNode = nodes.some((n) => n.label.toLowerCase().includes("duplicate"));
  if (
    !hasDuplicateNode &&
    (combined.includes("duplicate") || combined.includes("dedup") || combined.includes("already exist"))
  ) {
    const insertAt = Math.min(2, Math.max(1, nodes.length - 1));
    nodes.splice(insertAt, 0, {
      id: "node-dedup-dynamic",
      type: "decision",
      label: "Duplicate Check",
      shortLabel: "Deduplicate",
      purpose: "Checks incoming identifiers against existing simulated records to prevent duplicate entries.",
      rules: ["Compare normalized email or record ID", "Flag matching records before downstream routing"],
      inputPreview: nodes[insertAt - 1]?.outputPreview || { checkStatus: "Pending" },
      outputPreview: { duplicateFound: false, uniquenessStatus: "Verified unique (sample)" },
      logMessage: "Verified incoming record has no duplicate match in simulated store.",
    });
  }

  const hasApprovalNode = nodes.some((n) => n.label.toLowerCase().includes("approval"));
  if (
    !hasApprovalNode &&
    (combined.includes("approval") || combined.includes("approve") || combined.includes("sign-off"))
  ) {
    const insertAt = Math.max(1, nodes.length - 1);
    nodes.splice(insertAt, 0, {
      id: "node-approval-dynamic",
      type: "decision",
      label: "Approval Gate Check",
      shortLabel: "Approval",
      purpose: "Checks whether the processed record requires human sign-off before final completion.",
      rules: ["Evaluate approval threshold rule", "Queue reviewer sign-off preview when triggered"],
      inputPreview: nodes[insertAt - 1]?.outputPreview || { stage: "Pre-approval" },
      outputPreview: { approvalRequired: true, status: "Queued for review (simulated)" },
      logMessage: "Evaluated approval gate; queued simulated reviewer sign-off.",
    });
  }

  const hasNotifyNode = nodes.some((n) => n.type === "notification");
  if (
    !hasNotifyNode &&
    (combined.includes("notify") || combined.includes("alert") || combined.includes("whatsapp") || combined.includes("slack"))
  ) {
    const insertAt = Math.max(1, nodes.length - 1);
    nodes.splice(insertAt, 0, {
      id: "node-notify-dynamic",
      type: "notification",
      label: "Alert Preview",
      shortLabel: "Alert",
      purpose: "Prepares an internal alert preview summarizing processed details without dispatching external messages.",
      rules: ["Assemble concise notification summary", "Hold strictly inside local simulation"],
      inputPreview: nodes[insertAt - 1]?.outputPreview || { ready: true },
      outputPreview: { mode: "Simulated Alert Preview", deliveredExternally: false },
      logMessage: "Prepared simulated alert preview (no external message sent).",
    });
  }

  return nodes;
}

export function computeNodePositions(nodes) {
  const count = nodes.length;
  if (count === 0) return [];

  // Scale cleanly across ANY dynamic AI node count:
  // 1-4 nodes -> 1 row | 5-8 nodes -> 2 rows | 9-12 nodes -> 3 rows
  const rowCount = count <= 4 ? 1 : count <= 8 ? 2 : 3;
  const colsPerRow = Math.ceil(count / rowCount);
  const gapX = 312;
  const rowGap = 190;
  const startX = 36;
  const startY = 48;

  return nodes.map((node, index) => {
    const row = Math.floor(index / colsPerRow);
    const col = index % colsPerRow;
    const isStartOrEnd = index === 0 || index === count - 1;
    // Subtle vertical rhythm gives horizontal cubic Beziers a gentle, organic flow.
    const staggerY = isStartOrEnd ? 0 : col % 2 === 1 ? -12 : 10;
    const baseY = startY + row * rowGap;

    return {
      ...node,
      position: {
        x: startX + col * gapX,
        y: baseY + staggerY,
      },
    };
  });
}

function toSafeFunctionName(label, index) {
  const cleaned = String(label || `step${index + 1}`)
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 4)
    .map((word, idx) =>
      idx === 0
        ? word.toLowerCase()
        : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(),
    )
    .join("");
  const base = cleaned && /^[a-zA-Z]/.test(cleaned) ? cleaned : `step${index + 1}`;
  return `step${String(index + 1).padStart(2, "0")}_${base}`;
}

function sanitizeCodeSnippet(rawCode, maxLen = 1400) {
  if (typeof rawCode !== "string") return "";
  return rawCode
    .replace(/\r\n/g, "\n")
    .replace(/<\/script/gi, "<\\/script")
    .trim()
    .slice(0, maxLen);
}

export function buildStepDummyCode(node, index) {
  const fnName = toSafeFunctionName(node?.label, index);
  const rulesComments = (node?.rules || [])
    .slice(0, 3)
    .map((rule) => `  // - ${sanitizeText(rule, 110)}`)
    .join("\n");
  const sampleOut = JSON.stringify(node?.outputPreview || { status: "simulated_ok" }, null, 2)
    .split("\n")
    .map((line, i) => (i === 0 ? line : `  ${line}`))
    .join("\n");

  return [
    `// Step ${index + 1}: ${node?.label || "Workflow Step"} (${node?.type || "transformation"})`,
    `// SAFE DUMMY SANDBOX — No live integrations or external requests.`,
    `export async function ${fnName}(input, sandbox) {`,
    rulesComments || "  // Apply simulated workflow rule",
    `  const simulatedOutput = ${sampleOut};`,
    `  sandbox.log("${sanitizeText(node?.logMessage || "Completed simulated step.", 140).replace(/"/g, '\\"')}");`,
    `  return { ...input, ...simulatedOutput, _simulated: true };`,
    `}`,
  ].join("\n");
}

function normalizeSnippetFunctionName(snippet, uniqueFnName, fallbackSnippet) {
  const src = (snippet || "").trim() || fallbackSnippet;
  const fnDeclRegex = /\b(export\s+)?(async\s+)?function\s+[a-zA-Z_$][\w$]*\s*\(/;
  if (fnDeclRegex.test(src)) {
    return src.replace(
      fnDeclRegex,
      (_, exp = "", asyncKw = "") => `${exp}${asyncKw}function ${uniqueFnName}(`,
    );
  }
  const indented = src
    .split("\n")
    .map((line) => `  ${line}`)
    .join("\n");
  return `export async function ${uniqueFnName}(input, sandbox) {\n${indented}\n}`;
}

export function buildWorkflowDummyCode(blueprint) {
  const nodes = blueprint?.nodes || [];
  const stepFns = nodes.map((node, index) => {
    const fnName = toSafeFunctionName(node.label, index);
    const fallbackSnippet = buildStepDummyCode(node, index);
    const snippet = normalizeSnippetFunctionName(node.codeSnippet, fnName, fallbackSnippet);
    return { fnName, node, snippet };
  });

  const sampleInputJson = JSON.stringify(blueprint?.sampleInput || {}, null, 2);

  const lines = [
    `/**`,
    ` * ${blueprint?.title || "InnoInventive Automation Workflow"}`,
    ` * Category: ${blueprint?.categoryLabel || "Business Automation"}`,
    ` * Generated: ${blueprint?.generationSource === "gemini-ai" ? `Gemini AI (${blueprint?.aiModel || "gemini"})` : "InnoInventive Smart Sandbox"}`,
    ` * Mode: SAFE DUMMY SIMULATION (No real emails, webhooks, or live databases are touched)`,
    ` */`,
    ``,
    `const SANDBOX_MODE = true;`,
    ``,
    `const sampleInput = ${sampleInputJson};`,
    ``,
    `const createDummySandbox = () => ({`,
    `  mode: SANDBOX_MODE ? "simulated" : "disabled",`,
    `  logs: [],`,
    `  log(message) {`,
    `    this.logs.push({ time: new Date().toISOString(), message });`,
    `  },`,
    `  mockResult(payload, extra = {}) {`,
    `    return { ...payload, ...extra, _simulated: true };`,
    `  },`,
    `});`,
    ``,
    `// --- Step Handlers (${nodes.length} steps) ---`,
    ...stepFns.flatMap((entry, idx) => [
      `// [${String(idx + 1).padStart(2, "0")}/${String(nodes.length).padStart(2, "0")}] ${entry.node.label}`,
      entry.snippet,
      ``,
    ]),
    `// --- End-to-End Dummy Pipeline Runner ---`,
    `export async function runSimulatedWorkflow(input = sampleInput) {`,
    `  const sandbox = createDummySandbox();`,
    `  let payload = { ...input };`,
    ...stepFns.map(
      (entry, idx) =>
        `  // Step ${idx + 1}: ${entry.node.label}\n  payload = await ${entry.fnName}(payload, sandbox);`,
    ),
    `  return { simulatedOnly: true, stepsExecuted: ${nodes.length}, finalOutput: payload, logs: sandbox.logs };`,
    `}`,
  ];

  return lines.join("\n");
}

function sanitizeJsonObject(value, fallbackObj = {}) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return fallbackObj;
  }
  const clean = {};
  const entries = Object.entries(value).slice(0, 10);
  for (const [rawKey, rawVal] of entries) {
    const key = sanitizeText(String(rawKey), 48);
    if (!key) continue;
    if (rawVal === null || rawVal === undefined) {
      clean[key] = "—";
    } else if (typeof rawVal === "boolean" || typeof rawVal === "number") {
      clean[key] = rawVal;
    } else if (typeof rawVal === "string") {
      clean[key] = sanitizeText(rawVal, 220);
    } else if (Array.isArray(rawVal)) {
      clean[key] = rawVal
        .slice(0, 6)
        .map((item) =>
          typeof item === "object" && item !== null
            ? sanitizeJsonObject(item, {})
            : sanitizeText(String(item), 120),
        );
    } else if (typeof rawVal === "object") {
      clean[key] = sanitizeJsonObject(rawVal, {});
    }
  }
  return Object.keys(clean).length > 0 ? clean : fallbackObj;
}

export function normalizeAiBlueprint(rawAiWorkflow, rawFormInput = {}, meta = {}) {
  const prompt = sanitizeText(rawFormInput?.prompt, 800);
  const selectedDataTypes = Array.isArray(rawFormInput?.dataTypes)
    ? rawFormInput.dataTypes.filter((id) => AUTOMATION_DATA_TYPES.some((item) => item.id === id))
    : [];

  const rawNodes = Array.isArray(rawAiWorkflow?.nodes) ? rawAiWorkflow.nodes.slice(0, 12) : [];
  if (rawNodes.length < 3) {
    throw new Error("AI workflow must include at least 3 valid steps.");
  }

  const sampleInput = sanitizeJsonObject(rawAiWorkflow?.sampleInput, {
    event: "workflow.triggered",
    source: sanitizeText(rawFormInput?.sourceInput, 120) || "Simulated business trigger",
    referenceId: "DEMO-2026-1001",
    mode: "Dummy Sample Payload",
  });

  let previousOutput = sampleInput;
  const cleanedNodes = rawNodes.map((rawNode, index) => {
    const isFirst = index === 0;
    const isLast = index === rawNodes.length - 1;
    let resolvedType = APPROVED_NODE_TYPES.includes(rawNode?.type)
      ? rawNode.type
      : "transformation";
    if (isFirst) resolvedType = "trigger";
    if (isLast) resolvedType = "output";

    const label = sanitizeText(rawNode?.label, 52) || `Workflow Step ${index + 1}`;
    const shortLabel =
      sanitizeText(rawNode?.shortLabel, 24) || label.split(" ").slice(0, 2).join(" ");
    const purpose =
      sanitizeText(rawNode?.purpose, 220) ||
      `Processes the simulated business record at step ${index + 1}.`;
    const rules = Array.isArray(rawNode?.rules)
      ? rawNode.rules
          .map((rule) => sanitizeText(String(rule), 160))
          .filter(Boolean)
          .slice(0, 4)
      : ["Evaluate simulated business rule", "Forward enriched dummy payload to next step"];

    const inputPreview = sanitizeJsonObject(rawNode?.inputPreview, previousOutput);
    const outputPreview = sanitizeJsonObject(rawNode?.outputPreview, {
      ...inputPreview,
      stepCompleted: label,
      simulatedOnly: true,
    });
    previousOutput = outputPreview;

    const logMessage =
      sanitizeText(rawNode?.logMessage, 220) ||
      `Completed simulated step "${label}" with sample payload.`;

    const nodeObj = {
      id: `ai-node-${index + 1}`,
      type: resolvedType,
      label,
      shortLabel,
      purpose,
      edgeLabel: sanitizeText(rawNode?.edgeLabel, 22),
      rules: rules.length > 0 ? rules : ["Execute simulated step rule"],
      inputPreview,
      outputPreview,
      logMessage,
    };

    const rawSnippet = sanitizeCodeSnippet(rawNode?.codeSnippet);
    nodeObj.codeSnippet = rawSnippet || buildStepDummyCode(nodeObj, index);

    return nodeObj;
  });

  const positionedNodes = computeNodePositions(cleanedNodes);

  const connections = positionedNodes.slice(0, -1).map((node, index) => {
    const nextNode = positionedNodes[index + 1];
    return {
      id: `edge-${index + 1}`,
      from: node.id,
      to: nextNode.id,
      label: node.edgeLabel || inferEdgeLabel(node, nextNode),
    };
  });

  const finalOutput = positionedNodes[positionedNodes.length - 1]?.outputPreview || {};
  const selectedDataLabels =
    selectedDataTypes.length > 0
      ? selectedDataTypes
          .map((id) => AUTOMATION_DATA_TYPES.find((item) => item.id === id)?.label)
          .filter(Boolean)
      : Object.keys(sampleInput).slice(0, 5).map((k) => k.replace(/([a-z])([A-Z])/g, "$1 $2"));

  const manualTasksSimplified = Array.isArray(rawAiWorkflow?.manualTasksSimplified)
    ? rawAiWorkflow.manualTasksSimplified
        .map((item) => sanitizeText(String(item), 140))
        .filter(Boolean)
        .slice(0, 5)
    : [
        "Eliminates repetitive manual data copying between tools",
        "Standardizes decision checks and routing automatically",
        "Generates ready-to-review outputs in seconds",
      ];

  const blueprint = {
    id: `ai-bp-${Date.now()}`,
    domain: sanitizeText(rawAiWorkflow?.domain, 48) || "ai-custom-workflow",
    title: sanitizeText(rawAiWorkflow?.title, 64) || "AI-Designed Automation Flow",
    categoryLabel: sanitizeText(rawAiWorkflow?.categoryLabel, 48) || "Custom AI Automation",
    requirementSummary:
      sanitizeText(rawAiWorkflow?.requirementSummary, 260) ||
      summarizePrompt(prompt, "Custom end-to-end simulated automation generated by Gemini AI."),
    originalPrompt: prompt,
    triggerSummary:
      sanitizeText(rawAiWorkflow?.triggerSummary, 200) ||
      positionedNodes[0]?.purpose ||
      "Triggered by simulated incoming event.",
    inputDataLabels: selectedDataLabels,
    processingSteps: positionedNodes.map((n) => n.label),
    decisionLogic:
      sanitizeText(rawAiWorkflow?.decisionLogic, 220) ||
      "Applies structured validation, classification, and routing checks using dummy data.",
    outputSummary:
      sanitizeText(rawAiWorkflow?.outputSummary, 220) ||
      positionedNodes[positionedNodes.length - 1]?.purpose ||
      "Produces final simulated output payload.",
    manualTasksSimplified,
    assumptions: [],
    sampleInput,
    inputSchema: buildDataSchema(sampleInput),
    outputSchema: buildDataSchema(finalOutput),
    nodes: positionedNodes,
    connections,
    executionSequence: positionedNodes.map((n) => n.id),
    finalOutput,
    simulatedOnly: true,
    generationSource: "gemini-ai",
    aiModel: sanitizeText(meta?.model, 60) || "gemini-2.5-flash",
  };

  blueprint.workflowCode = buildWorkflowDummyCode(blueprint);
  blueprint.validation = validateWorkflowConfiguration(blueprint);
  return blueprint;
}

function buildDataSchema(record) {
  if (!record || typeof record !== "object") {
    return [];
  }
  return Object.entries(record).map(([field, val]) => ({
    field,
    type: Array.isArray(val) ? "array" : typeof val,
    sample: typeof val === "object" && val !== null ? JSON.stringify(val) : String(val),
  }));
}

export function validateWorkflowConfiguration(config) {
  const issues = [];
  if (!config || typeof config !== "object") {
    return { valid: false, approvedNodeCount: 0, connectionCount: 0, simulatedOnly: true, issues: ["Missing configuration"] };
  }

  const seenIds = new Set();
  const safeNodes = [];
  for (const node of Array.isArray(config.nodes) ? config.nodes : []) {
    if (!APPROVED_NODE_TYPES.includes(node?.type)) {
      issues.push(`Rejected unsupported node type: ${String(node?.type)}`);
      continue;
    }
    if (!node.id || seenIds.has(node.id)) {
      issues.push(`Rejected duplicate or missing node id: ${String(node?.id)}`);
      continue;
    }
    seenIds.add(node.id);
    safeNodes.push(node);
  }

  const safeConnections = (Array.isArray(config.connections) ? config.connections : []).filter((edge) => {
    const ok = seenIds.has(edge.from) && seenIds.has(edge.to) && edge.from !== edge.to;
    if (!ok) {
      issues.push(`Dropped invalid connection: ${String(edge?.id)}`);
    }
    return ok;
  });

  return {
    valid: safeNodes.length >= 2 && issues.length === 0,
    approvedNodeCount: safeNodes.length,
    connectionCount: safeConnections.length,
    simulatedOnly: true,
    issues,
  };
}

export function generateAutomationBlueprint(rawInput) {
  const prompt = sanitizeText(rawInput?.prompt, 600);
  const selectedCategory = sanitizeText(rawInput?.category, 60);
  const selectedDataTypes = Array.isArray(rawInput?.dataTypes)
    ? rawInput.dataTypes.filter((id) => AUTOMATION_DATA_TYPES.some((item) => item.id === id))
    : [];
  const sourceInput = sanitizeText(rawInput?.sourceInput, 180);
  const processingGoal = sanitizeText(rawInput?.processingGoal, 200);
  const desiredOutput = sanitizeText(rawInput?.desiredOutput, 200);

  const { domain, inferred } = detectDomain(prompt, selectedCategory);
  const sampleInput = buildSyntheticSampleInput(domain, selectedDataTypes, sourceInput);
  const promptSummary = summarizePrompt(
    prompt,
    "Automate incoming business records, apply structured checks, and prepare organized outputs.",
  );

  const builder = DOMAIN_TEMPLATES[domain] || DOMAIN_TEMPLATES["custom-process"];
  const generated = builder({
    sampleInput,
    source: sourceInput,
    processing: processingGoal,
    output: desiredOutput,
    promptSummary,
  });

  const adaptedNodes = adaptNodesToRequirement(
    generated.nodes,
    prompt,
    processingGoal,
    desiredOutput,
  );

  // Ensure every generated node strictly belongs to APPROVED_NODE_TYPES, has coordinates, and has dummy code
  const safeNodes = computeNodePositions(
    adaptedNodes.filter((node) => APPROVED_NODE_TYPES.includes(node.type)),
  ).map((node, index) => ({
    ...node,
    codeSnippet: node.codeSnippet || buildStepDummyCode(node, index),
  }));

  const connections = safeNodes.slice(0, -1).map((node, index) => ({
    id: `edge-${index + 1}`,
    from: node.id,
    to: safeNodes[index + 1].id,
    label: inferEdgeLabel(node, safeNodes[index + 1]),
  }));

  const finalOutput = safeNodes[safeNodes.length - 1]?.outputPreview || {};

  const selectedDataLabels =
    selectedDataTypes.length > 0
      ? selectedDataTypes
          .map((id) => AUTOMATION_DATA_TYPES.find((item) => item.id === id)?.label)
          .filter(Boolean)
      : defaultDataTypesForDomain(domain)
          .map((id) => AUTOMATION_DATA_TYPES.find((item) => item.id === id)?.label)
          .filter(Boolean);

  const assumptions = [];
  if (!prompt || prompt.length < 20) {
    assumptions.push(
      "Your prompt was brief, so we used a representative business workflow structure you can customize further.",
    );
  }
  if (inferred) {
    assumptions.push(
      "No specific vertical keywords were detected, so a flexible general-purpose automation template was selected.",
    );
  }
  if (selectedDataTypes.length === 0) {
    assumptions.push(
      "No data types were explicitly selected, so representative synthetic sample fields were chosen automatically.",
    );
  }

  const blueprint = {
    id: `bp-${Date.now()}`,
    domain,
    title: generated.title,
    categoryLabel: generated.categoryLabel,
    requirementSummary: promptSummary,
    originalPrompt: prompt,
    triggerSummary: generated.triggerSummary,
    inputDataLabels: selectedDataLabels,
    processingSteps: safeNodes.map((n) => n.label),
    decisionLogic: generated.decisionLogic,
    outputSummary: generated.outputSummary,
    manualTasksSimplified: generated.manualTasksSimplified,
    assumptions,
    sampleInput,
    inputSchema: buildDataSchema(sampleInput),
    outputSchema: buildDataSchema(finalOutput),
    nodes: safeNodes,
    connections,
    executionSequence: safeNodes.map((n) => n.id),
    finalOutput,
    simulatedOnly: true,
    generationSource: "local-template",
    aiModel: null,
  };

  blueprint.workflowCode = buildWorkflowDummyCode(blueprint);
  blueprint.validation = validateWorkflowConfiguration(blueprint);
  return blueprint;
}

export function formatContactHandoffSummary(blueprint) {
  if (!blueprint) {
    return "";
  }

  const lines = [
    "Automation Studio Preview Summary",
    `Workflow: ${blueprint.title} (${blueprint.categoryLabel})`,
    blueprint.originalPrompt ? `Requirement: ${blueprint.originalPrompt}` : null,
    `Trigger: ${blueprint.triggerSummary}`,
    `Data Types: ${blueprint.inputDataLabels.join(", ")}`,
    `Proposed Steps: ${blueprint.processingSteps.join(" -> ")}`,
    `Desired Output: ${blueprint.outputSummary}`,
    "",
    "I'd like to discuss implementing a real version of this automation for my business.",
  ].filter((line) => line !== null);

  return lines.join("\n");
}
