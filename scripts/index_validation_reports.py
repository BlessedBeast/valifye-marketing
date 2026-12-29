import os
import sys
import time
from datetime import datetime, timezone
from typing import Any, Dict, List, Tuple
from dotenv import load_dotenv

load_dotenv()

from supabase import create_client, Client
from google.oauth2 import service_account
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError

from refresh_site import refresh_paths

# --- PRODUCTION CONFIGURATION ---
INDEXING_LIMIT = 100  # Conservative batch for validation reports
THROTTLE_DELAY = 1.5 
MIN_CONTENT_LENGTH = 2000

def get_supabase_client() -> Client:
    url = os.environ.get("SUPABASE_URL")
    key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
    return create_client(url, key)

def get_indexing_client():
    current_dir = os.path.dirname(os.path.abspath(__file__))
    key_path = os.path.join(current_dir, "service-account.json")
    scopes = ["https://www.googleapis.com/auth/indexing"]
    creds = service_account.Credentials.from_service_account_file(key_path, scopes=scopes)
    return build("indexing", "v3", credentials=creds, cache_discovery=False)

def is_thick_enough(row: Dict[str, Any]) -> Tuple[bool, str]:
    narrative = row.get('forensic_narrative') or ''
    import json
    experiments = json.dumps(row.get('experiment_data') or {})
    total_length = len(narrative) + len(experiments)
    if total_length < MIN_CONTENT_LENGTH:
        return False, f"Too thin ({total_length} chars)"
    return True, ""

def main():
    print("🚀 Starting Validation Report Indexer...")
    supabase = get_supabase_client()
    indexing = get_indexing_client()

    # Fetch unpublished audits
    resp = supabase.table("verdict_reports").select("*").eq("is_published", False).limit(INDEXING_LIMIT).execute()
    rows = resp.data or []

    if not rows:
        print("📭 No new validation reports. Factory idle.")
        return

    live_paths = []
    success_count = 0
    skip_count = 0

    for row in rows:
        slug = row.get("slug")
        
        # 1. Quality Gate
        ok, reason = is_thick_enough(row)
        if not ok:
            print(f"⏩ Skipping {slug}: {reason}")
            skip_count += 1
            continue

        # 2. Ping Google
        url = f"https://valifye.com/reports/{slug}"
        try:
            indexing.urlNotifications().publish(body={"url": url, "type": "URL_UPDATED"}).execute()
            
            # 3. Update DB with 'is_published' AND 'published_at' for SEO Freshness
            now = datetime.now(timezone.utc).isoformat()
            supabase.table("verdict_reports").update({
                "is_published": True,
                "published_at": now
            }).eq("id", row.get("id")).execute()
            
            print(f"✅ Indexed & Live: {slug}")
            success_count += 1
            live_paths.append(f"/reports/{slug}")
            time.sleep(THROTTLE_DELAY)
        except Exception as e:
            print(f"❌ Error indexing {slug}: {e}")

    if live_paths:
        refresh_paths(live_paths + ["/reports", "/"])

    print("-" * 30)
    print(f"🏁 BATCH COMPLETE | Success: {success_count} | Skipped: {skip_count}")

if __name__ == "__main__":
    main()