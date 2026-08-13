---
name: Bangla text matching
description: Unicode normalization rules for matching Bangla and Banglish chatbot messages.
---

For Bangla chatbot matching, normalize with NFKC, remove emoji and punctuation, and preserve Unicode combining marks (`\p{M}`) alongside letters and numbers. Removing marks makes Bangla vowel signs disappear and breaks both exact and fuzzy matching.

**Why:** Bangla dependent vowels and other signs are combining marks rather than ordinary letters; a letters-and-numbers-only filter corrupted triggers such as “আমার নাম কী”.

**How to apply:** Use the normalized form only for comparison and trigger keys. Keep the original taught response text, then apply output formatting/emoji decoration at response time.