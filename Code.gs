// ─── Mock recommendations ─────────────────────────────────────────────────────

var MOCK_RECOMMENDATIONS = {
  DECIDE: {
    verdict: "keep",
    reasoning:
      "Some decisions genuinely need everyone in a room — async stalls because no one feels empowered to call it. Use this meeting to make a real choice, not gather more opinions.",
    agenda: [
      "Name the decision-maker (1 min) — who actually has the authority to decide?",
      "List the options on the table — no new ones added during the meeting",
      "Define your decision criteria — what does 'good' look like here?",
      "Stress-test the top option — what would have to be true for this to be wrong?",
      "Commit: state the decision out loud and write it in the notes before leaving"
    ],
    attendee_notes:
      "Ask yourself: who will actively shape this decision vs. who just wants to be informed? The second group can get an email after. Ideal size is 3–5. If someone senior is in the room 'just to listen', they'll end up deciding — give them the role explicitly or leave them off.",
    draft_email: null
  },

  SOLVE: {
    verdict: "keep",
    reasoning:
      "Debugging and unblocking benefit from synchronous conversation — you can't replicate 'wait, what did you mean by that?' over Slack. Keep it, but keep it tight and focused on the problem.",
    agenda: [
      "Define the problem in one sentence — everyone agrees on what 'solved' looks like",
      "What's been tried already? (5 min max — no re-litigating past attempts)",
      "Surface the real constraints — what can't change?",
      "Identify the most promising next step and assign a clear owner",
      "Set a check-in: when will the owner report back?"
    ],
    attendee_notes:
      "Keep this to 3–4 people maximum. More than that and it becomes a status meeting. You want the person who knows the most about the problem, the person who has to live with the solution, and maybe one outside perspective.",
    draft_email: null
  },

  GENERATE: {
    verdict: "shrink",
    reasoning:
      "Brainstorms feel productive but often aren't — people anchor on the first idea, louder voices dominate. The research is clear: async idea generation followed by a short synthesis session outperforms live brainstorming almost every time.",
    agenda: [
      "Quick share-out: each person names their strongest pre-submitted idea (2 min each)",
      "Find the themes — cluster similar ideas on a shared doc or whiteboard",
      "Build on the top 2–3 ideas as a group (not evaluate — build)",
      "Assign someone to write up the shortlist and share by EOD"
    ],
    attendee_notes:
      "Send a prompt to attendees at least 24 hours before: 'Please write down 2–3 ideas for [topic]. Bring them to the session.' This levels the playing field. The meeting becomes a synthesis session, which is far more valuable.",
    draft_email: null
  },

  ALIGN: {
    verdict: "shrink",
    reasoning:
      "Alignment meetings often happen because nothing's been written down yet — talking through something unwritten rarely produces alignment, it produces conversation. Write it down first, then meet briefly to address disagreements.",
    agenda: [
      "Confirm everyone has read the one-pager (if not, 5 min silent reading now)",
      "What's not clear? (questions only, no debate — 5 min)",
      "What do people actively disagree with? (10 min)",
      "Resolve or park each disagreement with a clear owner",
      "State what we're aligned on before leaving"
    ],
    attendee_notes:
      "Only invite people who might actively disagree or whose buy-in is genuinely required. People who 'should know' can be looped in via the doc or a follow-up email. A 4-person alignment conversation is far more effective than an 8-person one.",
    draft_email: null
  },

  UPDATE: {
    verdict: "async",
    reasoning:
      "Status updates are the most common reason for meetings that shouldn't be meetings — everyone sits through 45 minutes for 5 minutes of relevant information. A well-written email gives people exactly what they need and creates a record.",
    agenda: null,
    attendee_notes: "No meeting needed — send the email below.",
    draft_email:
      "Subject: Update: [EVENT_TITLE]\n\nHi all,\n\nInstead of meeting, I'm sharing this update in writing so you can read it when it works for you.\n\n[Write your update here — 3–5 bullet points: what happened, what decisions were made, what's coming next, what you need from the group.]\n\nIf you have questions or concerns, please reply by [DATE — suggest 2 business days]. If I don't hear pushback, I'll take that as a green light to move forward.\n\nThanks,\n[Your name]"
  },

  RELATIONSHIP: {
    verdict: "keep",
    reasoning:
      "This might be the most important meeting type on your calendar — and the one most likely to get cancelled when things get busy. Trust and rapport don't happen through Slack threads.",
    agenda: [
      "No agenda — just talk"
    ],
    attendee_notes:
      "Keep this 1:1 or at most 3 people. The moment it becomes a group, it turns into a meeting. If you're doing this as a team ritual, ask whether it's actually functioning as a relationship-builder or quietly become a status update in disguise.",
    draft_email: null
  }
};

// ─── Form options ─────────────────────────────────────────────────────────────

var ACHIEVE_OPTIONS = [
  { value: "decision",     label: "Make a decision",      goal: "DECIDE" },
  { value: "align",        label: "Align on a plan",      goal: "ALIGN" },
  { value: "update",       label: "Share an update",      goal: "UPDATE" },
  { value: "solve",        label: "Solve a problem",      goal: "SOLVE" },
  { value: "generate",     label: "Generate ideas",       goal: "GENERATE" },
  { value: "relationship", label: "Build a relationship", goal: "RELATIONSHIP" }
];

var ROLE_OPTIONS = [
  { value: "decision_maker", label: "Decision maker" },
  { value: "contributor",    label: "Active contributor" },
  { value: "fyi",            label: "FYI only" }
];

var DURATION_OPTIONS = [
  { value: "15", label: "15 min" },
  { value: "30", label: "30 min" },
  { value: "45", label: "45 min" },
  { value: "60", label: "60 min" }
];

var DEADLINE_OPTIONS = [
  { value: "today",  label: "Today" },
  { value: "week",   label: "This week" },
  { value: "month",  label: "This month" },
  { value: "none",   label: "No hard deadline" }
];

var VERDICT_LABELS = {
  keep:   "🟢 Keep this meeting",
  shrink: "🟡 Shrink it",
  async:  "🔴 Go async instead"
};

// ─── Entry point ──────────────────────────────────────────────────────────────

function onEventOpen(e) {
  return buildFormCard(e, null);
}

// ─── Form card ────────────────────────────────────────────────────────────────

function buildFormCard(e, state) {
  state = state || {};
  var attendees = (state.attendees && state.attendees.length > 0)
    ? state.attendees
    : [{ email: "", role: "contributor" }];

  var header = CardService.newCardHeader()
    .setTitle("Justify the meeting.")
    .setSubtitle("Five quick questions. Then a verdict on whether it should happen — or go async.");

  // Q1 — What do you need to achieve?
  var achieveSection = CardService.newCardSection().setHeader("What do you need to achieve?");
  var achieveSelect = CardService.newSelectionInput()
    .setType(CardService.SelectionInputType.DROPDOWN)
    .setFieldName("achieve")
    .setTitle("");
  ACHIEVE_OPTIONS.forEach(function(opt) {
    achieveSelect.addItem(opt.label, opt.value, state.achieve === opt.value);
  });
  achieveSection.addWidget(achieveSelect);

  // Q2 — What's the expected outcome?
  var outcomeSection = CardService.newCardSection().setHeader("What's the expected outcome?");
  outcomeSection.addWidget(
    CardService.newTextInput()
      .setFieldName("outcome")
      .setTitle("e.g. agree on Q3 budget")
      .setValue(state.outcome || "")
  );

  // Q3 — Who needs to be there?
  var attendeeSection = CardService.newCardSection().setHeader("Who needs to be there?");

  attendees.forEach(function(att, i) {
    attendeeSection.addWidget(
      CardService.newTextInput()
        .setFieldName("attendeeEmail_" + i)
        .setTitle("Email or name")
        .setValue(att.email || "")
        .setSuggestionsAction(
          CardService.newAction().setFunctionName("getEmailSuggestions")
        )
    );

    var roleSelect = CardService.newSelectionInput()
      .setType(CardService.SelectionInputType.DROPDOWN)
      .setFieldName("attendeeRole_" + i)
      .setTitle("");
    ROLE_OPTIONS.forEach(function(r) {
      roleSelect.addItem(r.label, r.value, (att.role || "contributor") === r.value);
    });
    attendeeSection.addWidget(roleSelect);

    if (attendees.length > 1) {
      var removeAction = CardService.newAction()
        .setFunctionName("handleRemoveAttendee")
        .setParameters({
          removeIndex:   String(i),
          attendeeCount: String(attendees.length)
        });
      attendeeSection.addWidget(
        CardService.newButtonSet().addButton(
          CardService.newTextButton()
            .setText("✕  Remove")
            .setOnClickAction(removeAction)
        )
      );
    }
  });

  var addAction = CardService.newAction()
    .setFunctionName("handleAddAttendee")
    .setParameters({ attendeeCount: String(attendees.length) });
  attendeeSection.addWidget(
    CardService.newButtonSet().addButton(
      CardService.newTextButton()
        .setText("+ Add attendee")
        .setOnClickAction(addAction)
    )
  );

  // Q4 — How long?
  var durationSection = CardService.newCardSection().setHeader("How long do you need?");
  var durationSelect = CardService.newSelectionInput()
    .setType(CardService.SelectionInputType.RADIO_BUTTON)
    .setFieldName("duration")
    .setTitle("");
  var defaultDuration = state.duration || "30";
  DURATION_OPTIONS.forEach(function(d) {
    durationSelect.addItem(d.label, d.value, d.value === defaultDuration);
  });
  durationSection.addWidget(durationSelect);

  // Q5 — When does this need to be resolved?
  var deadlineSection = CardService.newCardSection().setHeader("When does this need to be resolved by?");
  var deadlineSelect = CardService.newSelectionInput()
    .setType(CardService.SelectionInputType.DROPDOWN)
    .setFieldName("deadline")
    .setTitle("");
  DEADLINE_OPTIONS.forEach(function(d) {
    deadlineSelect.addItem(d.label, d.value, state.deadline === d.value);
  });
  deadlineSection.addWidget(deadlineSelect);

  // Submit
  var submitSection = CardService.newCardSection();
  submitSection.addWidget(
    CardService.newButtonSet().addButton(
      CardService.newTextButton()
        .setText("✦  Get the verdict")
        .setOnClickAction(CardService.newAction().setFunctionName("handleEvaluate"))
        .setTextButtonStyle(CardService.TextButtonStyle.FILLED)
    )
  );

  return CardService.newCardBuilder()
    .setHeader(header)
    .addSection(achieveSection)
    .addSection(outcomeSection)
    .addSection(attendeeSection)
    .addSection(durationSection)
    .addSection(deadlineSection)
    .addSection(submitSection)
    .build();
}

// ─── Attendee management ──────────────────────────────────────────────────────

function handleAddAttendee(e) {
  var count = parseInt(e.parameters.attendeeCount) || 1;
  var state = extractState(e, count);
  state.attendees.push({ email: "", role: "contributor" });
  return buildFormCard(e, state);
}

function handleRemoveAttendee(e) {
  var count      = parseInt(e.parameters.attendeeCount) || 1;
  var removeIdx  = parseInt(e.parameters.removeIndex);
  var state      = extractState(e, count);
  state.attendees.splice(removeIdx, 1);
  return buildFormCard(e, state);
}

// ─── Email autocomplete ───────────────────────────────────────────────────────

function getEmailSuggestions(e) {
  var query       = (e.input || "").toLowerCase();
  var suggestions = CardService.newSuggestions();

  try {
    if (e.calendar && e.calendar.attendees) {
      e.calendar.attendees.forEach(function(att) {
        if (att.email && (!query || att.email.toLowerCase().indexOf(query) !== -1)) {
          suggestions.addSuggestion(att.email);
        }
      });
    }
  } catch (err) {}

  return CardService.newSuggestionsResponseBuilder()
    .setSuggestions(suggestions)
    .build();
}

// ─── Evaluate ─────────────────────────────────────────────────────────────────

function handleEvaluate(e) {
  var f       = e.formInputs || {};
  var achieve = getFirst(f, "achieve");

  if (!achieve) {
    return errorCard("Please select what you need to achieve.");
  }

  var goalOption = null;
  for (var i = 0; i < ACHIEVE_OPTIONS.length; i++) {
    if (ACHIEVE_OPTIONS[i].value === achieve) { goalOption = ACHIEVE_OPTIONS[i]; break; }
  }
  if (!goalOption) return errorCard("Unknown goal selection.");

  // Collect attendee rows until the field no longer appears in formInputs
  var attendees = [];
  for (var j = 0; j < 10; j++) {
    if (!f.hasOwnProperty("attendeeEmail_" + j)) break;
    var email = getFirst(f, "attendeeEmail_" + j);
    var role  = getFirst(f, "attendeeRole_" + j) || "contributor";
    if (email) attendees.push({ email: email, role: role });
  }

  var state = {
    achieve:   achieve,
    achieveLabel: goalOption.label,
    outcome:   getFirst(f, "outcome") || "",
    duration:  getFirst(f, "duration") || "30",
    deadline:  getFirst(f, "deadline") || "",
    attendees: attendees
  };

  var rec = MOCK_RECOMMENDATIONS[goalOption.goal];
  return buildRecommendationCard(goalOption.goal, rec, state);
}

// ─── Recommendation card ──────────────────────────────────────────────────────

function buildRecommendationCard(goal, rec, state) {
  var verdictLabel = VERDICT_LABELS[rec.verdict];
  var goalLabel    = goal.charAt(0) + goal.slice(1).toLowerCase();

  // Verdict
  var verdictSection = CardService.newCardSection();
  verdictSection.addWidget(
    CardService.newKeyValue()
      .setTopLabel(goalLabel)
      .setContent(verdictLabel)
      .setIcon(CardService.Icon.DESCRIPTION)
  );

  // Context summary
  var contextSection = CardService.newCardSection().setHeader("Your meeting");
  var contextLines = [];
  if (state.achieveLabel) contextLines.push("Goal: " + state.achieveLabel);
  if (state.outcome)      contextLines.push("Outcome: " + state.outcome);
  if (state.duration)     contextLines.push("Duration: " + state.duration + " min");
  if (state.deadline) {
    var deadlineLabel = state.deadline;
    DEADLINE_OPTIONS.forEach(function(d) { if (d.value === state.deadline) deadlineLabel = d.label; });
    contextLines.push("Deadline: " + deadlineLabel);
  }
  if (state.attendees && state.attendees.length > 0) {
    state.attendees.forEach(function(att) {
      var roleLabel = att.role;
      ROLE_OPTIONS.forEach(function(r) { if (r.value === att.role) roleLabel = r.label; });
      contextLines.push("• " + att.email + " (" + roleLabel + ")");
    });
  }
  contextSection.addWidget(
    CardService.newTextParagraph().setText(contextLines.join("\n"))
  );

  // Reasoning
  var reasoningSection = CardService.newCardSection().setHeader("Why");
  reasoningSection.addWidget(
    CardService.newTextParagraph().setText(rec.reasoning)
  );

  var card = CardService.newCardBuilder()
    .addSection(verdictSection)
    .addSection(contextSection)
    .addSection(reasoningSection);

  // Suggested agenda
  if (rec.agenda && rec.agenda.length > 0) {
    var agendaSection = CardService.newCardSection().setHeader("Suggested agenda");
    agendaSection.addWidget(
      CardService.newTextParagraph().setText(
        rec.agenda.map(function(item) { return "• " + item; }).join("\n")
      )
    );
    card.addSection(agendaSection);
  }

  // Attendee note
  var attendeeSection = CardService.newCardSection().setHeader("Attendee note");
  attendeeSection.addWidget(
    CardService.newTextParagraph().setText(rec.attendee_notes)
  );
  card.addSection(attendeeSection);

  // Draft email (UPDATE only)
  if (rec.draft_email) {
    var emailTitle = state.achieveLabel || "this meeting";
    var emailBody  = rec.draft_email.replace("[EVENT_TITLE]", emailTitle);
    var emailSection = CardService.newCardSection().setHeader("Send as email instead");
    emailSection.addWidget(
      CardService.newTextParagraph().setText(emailBody)
    );
    card.addSection(emailSection);
  }

  // Date/time picker + Create event (keep/shrink only)
  if (rec.verdict !== "async" && rec.agenda && rec.agenda.length > 0) {
    var tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(9, 0, 0, 0);

    var scheduleSection = CardService.newCardSection().setHeader("Schedule it");
    scheduleSection.addWidget(
      CardService.newDateTimePicker()
        .setFieldName("eventDateTime")
        .setTitle("Date & time")
        .setValueInMsSinceEpoch(tomorrow.getTime())
    );
    scheduleSection.addWidget(
      CardService.newButtonSet().addButton(
        CardService.newTextButton()
          .setText("Create event")
          .setOnClickAction(
            CardService.newAction()
              .setFunctionName("handleApplyAgenda")
              .setParameters({
                agenda: JSON.stringify(rec.agenda),
                state:  JSON.stringify(state)
              })
          )
          .setTextButtonStyle(CardService.TextButtonStyle.FILLED)
      )
    );
    card.addSection(scheduleSection);
  }

  // Back button
  var footerSection = CardService.newCardSection();
  footerSection.addWidget(
    CardService.newButtonSet().addButton(
      CardService.newTextButton()
        .setText("← Back")
        .setOnClickAction(CardService.newAction().setFunctionName("backToGoalPicker"))
    )
  );
  card.addSection(footerSection);

  return card.build();
}

// ─── Back navigation ──────────────────────────────────────────────────────────

function backToGoalPicker(e) {
  return buildFormCard(e, null);
}

// ─── Create event ─────────────────────────────────────────────────────────────

function handleApplyAgenda(e) {
  var agenda, state;
  try {
    agenda = JSON.parse(e.parameters.agenda);
    state  = JSON.parse(e.parameters.state || "{}");
  } catch (err) {
    return errorCard("Couldn't parse meeting data. Please try again.");
  }

  try {
    var durationMins = parseInt(state.duration || "30");

    // Use picker value if provided, else default to tomorrow 9 AM
    var start;
    var pickedMs = e.formInputs && e.formInputs["eventDateTime"] && e.formInputs["eventDateTime"][0];
    if (pickedMs) {
      start = new Date(parseInt(pickedMs));
    } else {
      start = new Date();
      start.setDate(start.getDate() + 1);
      start.setHours(9, 0, 0, 0);
    }
    var end = new Date(start.getTime() + durationMins * 60 * 1000);

    var title = state.outcome || state.achieveLabel || "New Meeting";

    var description = agenda.map(function(item) { return "• " + item; }).join("\n");
    if (state.outcome) description = "Goal: " + state.outcome + "\n\n" + description;

    var guestEmails = [];
    if (state.attendees && state.attendees.length > 0) {
      state.attendees.forEach(function(a) {
        if (a.email && a.email.indexOf("@") !== -1) guestEmails.push(a.email);
      });
    }

    var options = { description: description };
    if (guestEmails.length > 0) options.guests = guestEmails.join(",");

    var newEvent = CalendarApp.createEvent(title, start, end, options);

    var dateStr = Utilities.formatDate(start, Session.getScriptTimeZone(), "EEE, MMM d 'at' h:mm a");
    var summary = "\"" + newEvent.getTitle() + "\"\n" + dateStr + " · " + durationMins + " min";
    if (guestEmails.length > 0) summary += "\nInvited: " + guestEmails.join(", ");

    var section = CardService.newCardSection();
    section.addWidget(CardService.newTextParagraph().setText(summary));
    section.addWidget(
      CardService.newButtonSet().addButton(
        CardService.newTextButton()
          .setText("← Back")
          .setOnClickAction(CardService.newAction().setFunctionName("backToGoalPicker"))
          .setTextButtonStyle(CardService.TextButtonStyle.FILLED)
      )
    );

    return CardService.newCardBuilder()
      .setHeader(CardService.newCardHeader().setTitle("Event created ✓"))
      .addSection(section)
      .build();

  } catch (err) {
    return errorCard("Couldn't create the event: " + err.message);
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function extractState(e, attendeeCount) {
  var f = e.formInputs || {};
  var state = {
    achieve:   getFirst(f, "achieve"),
    outcome:   getFirst(f, "outcome"),
    duration:  getFirst(f, "duration"),
    deadline:  getFirst(f, "deadline"),
    attendees: []
  };
  for (var i = 0; i < attendeeCount; i++) {
    state.attendees.push({
      email: getFirst(f, "attendeeEmail_" + i) || "",
      role:  getFirst(f, "attendeeRole_" + i) || "contributor"
    });
  }
  return state;
}

function getFirst(formInputs, field) {
  var val = formInputs[field];
  return (val && val.length > 0) ? val[0] : "";
}

function errorCard(message) {
  var section = CardService.newCardSection();
  section.addWidget(CardService.newTextParagraph().setText("⚠️ " + message));
  section.addWidget(
    CardService.newButtonSet().addButton(
      CardService.newTextButton()
        .setText("← Back")
        .setOnClickAction(CardService.newAction().setFunctionName("backToGoalPicker"))
    )
  );
  return CardService.newCardBuilder()
    .setHeader(CardService.newCardHeader().setTitle("Something went wrong"))
    .addSection(section)
    .build();
}
