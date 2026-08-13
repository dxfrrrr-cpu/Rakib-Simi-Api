---
name: Simi learning model
description: Product decision for taught-only chatbot behavior and emoji triggers.
---

Simi has no built-in conversational answer bank. A message only gets a reply when a matching trigger exists in the taught-response database. Emoji are valid triggers, and an emoji-only taught response must be returned unchanged.

**Why:** The user wants the bot's personality and responses to be created from GC teaching rather than hardcoded code, including mappings such as `🙂` → `💋💋`.

**How to apply:** Keep operational API status messages separate from chat responses. Do not add fallback conversation arrays; return an unanswered result for unknown chat input.