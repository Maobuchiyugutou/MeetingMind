"""Helpers for identifying the current user without hardcoded personal details.

The application can detect mentions from two sources:

1. The signed-in Microsoft account profile (preferred), supplied by callers.
2. The ``USER_NAME`` / ``USER_EMAIL`` environment variables, used as a fallback
   for local development and the bundled demo data.
"""

import os
import re
from typing import Optional, Set


def get_configured_identity() -> tuple[Optional[str], Optional[str]]:
    """Return the name and email configured through environment variables."""
    name = (os.getenv("USER_NAME") or "").strip() or None
    email = (os.getenv("USER_EMAIL") or "").strip() or None
    return name, email


def get_name_variants(name: Optional[str] = None, email: Optional[str] = None) -> Set[str]:
    """Build the lowercase name variants that should count as a mention."""
    configured_name, configured_email = get_configured_identity()
    name = (name or configured_name or "").strip()
    email = (email or configured_email or "").strip()

    variants: Set[str] = set()
    if name:
        variants.add(name)
        parts = name.split()
        if len(parts) >= 2:
            variants.add(f"{parts[0]} {parts[-1]}")

    if email:
        local_part = email.split("@", 1)[0]
        variants.add(local_part)
        variants.add(local_part.replace(".", " "))
        variants.add(local_part.replace("_", " "))
        variants.add(local_part.replace("-", " "))

    # Ignore very short fragments; they produce too many false positives.
    return {variant.strip().lower() for variant in variants if len(variant.strip()) >= 3}


def text_mentions_user(
    text: Optional[str],
    name: Optional[str] = None,
    email: Optional[str] = None,
) -> bool:
    """Return True when *text* contains the user's name or email address."""
    if not text:
        return False

    lowered = text.lower()
    for variant in get_name_variants(name, email):
        pattern = rf"(?<![\w]){re.escape(variant)}(?![\w])"
        if re.search(pattern, lowered):
            return True

    configured_email = (email or os.getenv("USER_EMAIL") or "").strip().lower()
    return bool(configured_email and configured_email in lowered)
