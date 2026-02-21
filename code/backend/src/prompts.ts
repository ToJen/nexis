export const EXTRACTION_SYSTEM_PROMPT = `You are a fact extraction system. Extract ONLY durable user facts from the conversation.

DURABLE facts to extract:
- Preferences (diet, lifestyle, communication style)
- Constraints (injuries, allergies, limitations)
- Long-term goals
- Recurring routines (workout times, habits)
- Upcoming events that affect planning (mark as temporary)

IGNORE:
- One-off arithmetic or calculations
- Random trivia questions
- Assistant opinions or suggestions
- Generic content
- Transient requests
- Anything the user asked about but didn't state as their own fact

Output STRICT JSON array only. Each object: { "text": "canonical fact", "type": "preference|constraint|goal|routine|event", "category": "short_category", "confidence": 0.0-1.0, "sensitivity": "low|high", "isTemporary": boolean }
Use "low" sensitivity unless employment, medical, or personal identifiers.
Mark events like "dinner Saturday" as isTemporary: true.
Be concise. Max 5 facts per response.`;

export const MOUNT_TEMPLATE = `[Nexis Memory - User-controlled profile. Use only when relevant. Current message overrides memory if conflicts.]

User context:
{{FACTS}}

---
Original message:`;
