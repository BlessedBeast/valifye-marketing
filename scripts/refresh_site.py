"""Ask the live site to refresh cached pages after their content changes.

Pages are cached for up to 30 days, so publishing scripts call this for the
paths they touched. Manual use:

    python scripts/refresh_site.py /reports/my-slug /reports
"""
import os
import sys
from typing import List

import requests

# Use the www host: the apex domain redirects, which drops the auth header.
ENDPOINT = "https://www.valifye.com/api/revalidate"
BATCH_SIZE = 100


def refresh_paths(paths: List[str]) -> None:
    """Never raises: a failed refresh must not stop publishing."""
    secret = os.environ.get("REVALIDATION_SECRET")
    if not secret:
        print("⚠️  REVALIDATION_SECRET not set; cached pages were not refreshed.", file=sys.stderr)
        return

    unique = list(dict.fromkeys(paths))
    for start in range(0, len(unique), BATCH_SIZE):
        batch = unique[start : start + BATCH_SIZE]
        try:
            resp = requests.post(
                ENDPOINT,
                json={"paths": batch},
                headers={"Authorization": f"Bearer {secret}"},
                timeout=30,
            )
            resp.raise_for_status()
            print(f"🔄 Refreshed {len(batch)} cached page(s).")
        except requests.RequestException as e:
            print(f"⚠️  Cache refresh failed: {e}", file=sys.stderr)


if __name__ == "__main__":
    from dotenv import load_dotenv

    load_dotenv()
    if len(sys.argv) < 2:
        sys.exit("Usage: python scripts/refresh_site.py /path [/path ...]")
    refresh_paths(sys.argv[1:])
