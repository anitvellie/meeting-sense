// ─── Mock data ────────────────────────────────────────────────────────────────

var MOCK_RECOMMENDATIONS = {
  DECIDE: {
    verdict: "keep",
    reasoning:
      "You've got the right instinct — some decisions genuinely need everyone in a room. Async decision-making often stalls because no one feels empowered to call it. Use this meeting to make a real choice, not to gather more opinions.",
    agenda: [
      "Name the decision-maker (1 min) — who actually has the authority to decide?",
      "List the options on the table — no new ones added during the meeting",
      "Define your decision criteria — what does 'good' look like here?",
      "Stress-test the top option — what would have to be true for this to be wrong?",
      "Commit: state the decision out loud and write it in the notes before leaving"
    ],
    attendee_notes:
      "Before inviting everyone, ask yourself: who will actively shape this decision vs. who just wants to be informed? The second group can get an email after. Ideal size is 3–5. If someone senior is in the room 'just to listen', they'll end up deciding — so either give them the role explicitly or leave them off the invite.",
    draft_email: null
  },

  SOLVE: {
    verdict: "keep",
    reasoning:
      "Debugging and unblocking genuinely benefit from synchronous conversation — you can't easily replicate the back-and-forth of 'wait, what did you mean by that?' over Slack. Keep the meeting, but keep it tight and focused on the problem, not a project update.",
    agenda: [
      "Define the problem in one sentence — everyone agrees on what 'solved' looks like",
      "What's been tried already? (5 min max — no re-litigating past attempts)",
      "Surface the real constraints — what can't change?",
      "Identify the most promising next step and assign a clear owner",
      "Set a check-in: when will the owner report back?"
    ],
    attendee_notes:
      "Keep this to 3–4 people maximum. More than that and it becomes a status meeting. You want the person who knows the most about the problem, the person who has to live with the solution, and maybe one outside perspective. Everyone else can hear the outcome.",
    draft_email: null
  },

  GENERATE: {
    verdict: "shrink",
    reasoning:
      "Brainstorms feel productive but often aren't — people anchor on the first idea, louder voices dominate, and half the room is still thinking while someone else talks. The research is pretty clear: async idea generation followed by a short synthesis session outperforms live brainstorming almost every time. Try that instead.",
    agenda: [
      "Quick share-out: each person names their strongest pre-submitted idea (2 min each)",
      "Find the themes — cluster similar ideas on a shared doc or whiteboard",
      "Build on the top 2–3 ideas as a group (not evaluate, build)",
      "Assign someone to write up the shortlist and share by EOD"
    ],
    attendee_notes:
      "Send a prompt to all attendees at least 24 hours before: 'Before we meet, please write down 2–3 ideas for [topic]. Bring them to the session.' This levels the playing field and means you're not generating from scratch in the room. The meeting becomes a synthesis session, which is much more valuable.",
    draft_email: null
  },

  ALIGN: {
    verdict: "shrink",
    reasoning:
      "Alignment meetings often happen because the decision or direction hasn't been written down yet — and a 60-minute calendar block feels like the only way to get everyone on the same page. But talking through something unwritten rarely produces alignment; it produces conversation. Write it down first, even a rough one-pager, and then meet briefly to address the disagreements.",
    agenda: [
      "Confirm everyone has read the one-pager (if not, 5 min silent reading now)",
      "What's not clear? (questions only, no debate yet — 5 min)",
      "What do people actively disagree with? (10 min)",
      "Resolve or park each disagreement with a clear owner",
      "State what we're aligned on before leaving"
    ],
    attendee_notes:
      "Only invite people who might actively disagree or whose buy-in is genuinely required for this to move forward. People who 'should know' can be looped in via the doc or a follow-up email. A 4-person alignment conversation is far more effective than an 8-person one.",
    draft_email: null
  },

  UPDATE: {
    verdict: "async",
    reasoning:
      "Status updates are the most common reason for meetings that shouldn't be meetings. Everyone sits through 45 minutes to hear 5 minutes of information that's relevant to them. A well-written email gives people exactly what they need, lets them read it on their own schedule, and creates a record. Cancel the meeting and send this instead.",
    agenda: null,
    attendee_notes: "No meeting needed — send the email below.",
    draft_email:
      "Subject: Update: [EVENT_TITLE]\n\nHi all,\n\nInstead of meeting, I'm sharing this update in writing so you can read it when it works for you.\n\n[Write your update here — 3–5 bullet points covering: what happened, what decisions were made, what's coming next, and anything you need from the group.]\n\nIf you have questions or concerns, please reply by [DATE — suggest 2 business days]. If I don't hear pushback, I'll take that as a green light to move forward.\n\nThanks,\n[Your name]"
  },

  RELATIONSHIP: {
    verdict: "keep",
    reasoning:
      "This might be the most important meeting type on your calendar — and the one most likely to get cancelled when things get busy. Trust, rapport, and genuine connection don't happen through Slack threads. They happen in real conversation. Don't optimize this one for efficiency. The whole point is the time itself.",
    agenda: [
      "No agenda — just talk"
    ],
    attendee_notes:
      "Keep this 1:1 or at most 3 people. The moment it becomes a group, it turns into a meeting. If you're doing this as a team ritual, consider whether it's actually functioning as a relationship-builder or whether it's quietly become a status update in disguise.",
    draft_email: null
  }
};

var GOAL_BUTTONS = [
  { goal: "DECIDE",       color: "🔵", label: "Decide",       description: "Choose between options and commit" },
  { goal: "SOLVE",        color: "🟠", label: "Solve",        description: "Work through something stuck or broken" },
  { goal: "GENERATE",     color: "🟣", label: "Generate",     description: "Fresh thinking, new options" },
  { goal: "ALIGN",        color: "🟡", label: "Align",        description: "Make sure we're pointing the same direction" },
  { goal: "UPDATE",       color: "🔴", label: "Update",       description: "Let people know something" },
  { goal: "RELATIONSHIP", color: "🟢", label: "Relationship", description: "Human time, trust, rapport" }
];

var VERDICT_LABELS = {
  keep:  "🟢 Keep this meeting",
  shrink: "🟡 Shrink it",
  async: "🔴 Go async instead"
};

// ─── Entry point ──────────────────────────────────────────────────────────────

function onEventOpen(e) {
  return buildGoalPickerCard(e);
}

// ─── Goal picker (form) ───────────────────────────────────────────────────────

function buildGoalPickerCard(e) {
  var eventTitle = (e && e.calendar && e.calendar.title) ? e.calendar.title : "";

  var header = CardService.newCardHeader()
    .setTitle("Meeting Sense")
    .setSubtitle("New Meeting");

  // Name
  var nameSection = CardService.newCardSection().setHeader("Name");
  nameSection.addWidget(
    CardService.newTextInput()
      .setFieldName("meetingName")
      .setTitle("Meeting name")
      .setValue(eventTitle)
  );

  // Description
  var descSection = CardService.newCardSection().setHeader("Description");
  descSection.addWidget(
    CardService.newTextInput()
      .setFieldName("meetingDescription")
      .setTitle("What's it about?")
      .setMultiline(true)
  );

  // Goal selection
  var goalSection = CardService.newCardSection().setHeader("What is this meeting for?");
  var selection = CardService.newSelectionInput()
    .setType(CardService.SelectionInputType.RADIO_BUTTON)
    .setFieldName("meetingGoal");

  GOAL_BUTTONS.forEach(function(btn) {
    selection.addItem(
      btn.color + "  " + btn.label + " — " + btn.description,
      btn.goal,
      false
    );
  });
  goalSection.addWidget(selection);

  // Evaluate button
  var evaluateSection = CardService.newCardSection();
  var evaluateAction = CardService.newAction().setFunctionName("handleEvaluate");
  evaluateSection.addWidget(
    CardService.newButtonSet().addButton(
      CardService.newTextButton()
        .setText("Evaluate")
        .setOnClickAction(evaluateAction)
        .setTextButtonStyle(CardService.TextButtonStyle.FILLED)
    )
  );

  return CardService.newCardBuilder()
    .setHeader(header)
    .addSection(nameSection)
    .addSection(descSection)
    .addSection(goalSection)
    .addSection(evaluateSection)
    .build();
}

// ─── Evaluate ─────────────────────────────────────────────────────────────────

function handleEvaluate(e) {
  var formInputs = e.formInputs || {};
  var goalValues = formInputs["meetingGoal"];
  var goal = goalValues && goalValues.length > 0 ? goalValues[0] : null;

  if (!goal) {
    return errorCard("Please select a goal before evaluating.");
  }

  var nameValues = formInputs["meetingName"];
  var meetingName = (nameValues && nameValues[0]) ? nameValues[0] : "this meeting";

  var rec = MOCK_RECOMMENDATIONS[goal];
  return buildRecommendationCard(goal, rec, meetingName);
}

// ─── Recommendation card ──────────────────────────────────────────────────────

function buildRecommendationCard(goal, rec, eventTitle) {
  var goalLabel = goal.charAt(0) + goal.slice(1).toLowerCase();
  var verdictLabel = VERDICT_LABELS[rec.verdict];

  // Section 1 — Verdict
  var verdictSection = CardService.newCardSection();
  verdictSection.addWidget(
    CardService.newKeyValue()
      .setTopLabel(goalLabel)
      .setContent(verdictLabel)
      .setIcon(CardService.Icon.DESCRIPTION)
  );

  // Section 2 — Reasoning
  var reasoningSection = CardService.newCardSection()
    .setHeader("Why");
  reasoningSection.addWidget(
    CardService.newTextParagraph().setText(rec.reasoning)
  );

  var card = CardService.newCardBuilder()
    .addSection(verdictSection)
    .addSection(reasoningSection);

  // Section 3 — Suggested agenda (skip if null/empty)
  if (rec.agenda && rec.agenda.length > 0) {
    var agendaText = rec.agenda.map(function(item) {
      return "• " + item;
    }).join("\n");

    var agendaSection = CardService.newCardSection()
      .setHeader("Suggested agenda");
    agendaSection.addWidget(
      CardService.newTextParagraph().setText(agendaText)
    );
    card.addSection(agendaSection);
  }

  // Section 4 — Attendee note
  var attendeeSection = CardService.newCardSection()
    .setHeader("Attendee note");
  attendeeSection.addWidget(
    CardService.newTextParagraph().setText(rec.attendee_notes)
  );
  card.addSection(attendeeSection);

  // Section 5 — Draft email (UPDATE only)
  if (rec.draft_email) {
    var emailBody = rec.draft_email.replace("[EVENT_TITLE]", eventTitle);
    var emailSection = CardService.newCardSection()
      .setHeader("Send as email instead");
    emailSection.addWidget(
      CardService.newTextParagraph().setText(emailBody)
    );
    card.addSection(emailSection);
  }

  // Footer — Apply agenda + Back
  var footerSection = CardService.newCardSection();
  var footerButtons = CardService.newButtonSet();

  if (rec.verdict !== "async" && rec.agenda && rec.agenda.length > 0) {
    var applyAction = CardService.newAction()
      .setFunctionName("handleApplyAgenda")
      .setParameters({ agenda: JSON.stringify(rec.agenda) });

    footerButtons.addButton(
      CardService.newTextButton()
        .setText("Apply agenda")
        .setOnClickAction(applyAction)
        .setTextButtonStyle(CardService.TextButtonStyle.FILLED)
    );
  }

  var backAction = CardService.newAction()
    .setFunctionName("backToGoalPicker");

  footerButtons.addButton(
    CardService.newTextButton()
      .setText("← Back")
      .setOnClickAction(backAction)
  );

  footerSection.addWidget(footerButtons);
  card.addSection(footerSection);

  return card.build();
}

// ─── Back navigation ──────────────────────────────────────────────────────────

function backToGoalPicker(e) {
  return buildGoalPickerCard(e);
}

// ─── Apply agenda ─────────────────────────────────────────────────────────────

function handleApplyAgenda(e) {
  var agenda;
  try {
    agenda = JSON.parse(e.parameters.agenda);
  } catch (err) {
    return errorCard("Couldn't parse agenda data. Please try again.");
  }

  try {
    var eventId = e.calendar.id;
    var event   = CalendarApp.getEventById(eventId);

    if (!event) {
      return errorCard("Couldn't find this event. Make sure the add-on has permission to edit it.");
    }

    var agendaBlock = "\n\n--- Agenda ---\n" + agenda.map(function(item) {
      return "• " + item;
    }).join("\n");

    event.setDescription((event.getDescription() || "") + agendaBlock);
  } catch (err) {
    return errorCard("Couldn't update the event: " + err.message);
  }

  // Confirmation card
  var header = CardService.newCardHeader()
    .setTitle("Done ✓");

  var section = CardService.newCardSection();
  section.addWidget(
    CardService.newTextParagraph().setText("Agenda added to the event description.")
  );

  var backAction = CardService.newAction()
    .setFunctionName("backToGoalPicker");

  section.addWidget(
    CardService.newButtonSet().addButton(
      CardService.newTextButton()
        .setText("← Back")
        .setOnClickAction(backAction)
        .setTextButtonStyle(CardService.TextButtonStyle.FILLED)
    )
  );

  return CardService.newCardBuilder()
    .setHeader(header)
    .addSection(section)
    .build();
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function errorCard(message) {
  var section = CardService.newCardSection();
  section.addWidget(
    CardService.newTextParagraph().setText("⚠️ " + message)
  );

  var backAction = CardService.newAction()
    .setFunctionName("backToGoalPicker");

  section.addWidget(
    CardService.newButtonSet().addButton(
      CardService.newTextButton()
        .setText("← Back")
        .setOnClickAction(backAction)
    )
  );

  return CardService.newCardBuilder()
    .setHeader(CardService.newCardHeader().setTitle("Something went wrong"))
    .addSection(section)
    .build();
}
