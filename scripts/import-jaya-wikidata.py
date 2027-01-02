#!/usr/bin/env python3
"""Stream a local official Wikidata JSON dump (CC0) into an isolated Brain corpus.
Dry-run default, bounded attempts per invocation. Never downloads anything, never changes existing tables.
"""
import argparse
import bz2
import datetime
import gzip
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

LANGS = ("fr", "en", "es", "de", "it", "nl", "pt", "pl", "ja")

def clean(value, size):
    return " ".join(str(value or "").split())[:size].strip()

def rows_for(entity, languages, snapshot):
    qid = entity.get("id", "")
    if entity.get("type") != "item" or not re.fullmatch(r"Q[1-9][0-9]{0,14}", qid):
        return
    for language in languages:
        label = clean(entity.get("labels", {}).get(language, {}).get("value"), 150)
        description = clean(entity.get("descriptions", {}).get(language, {}).get("value"), 300)
        if label and description:
            yield dict(qid=qid, language=language, label=label, description=description, snapshot_date=snapshot)

def dump_rows(path, start_line):
    opener = bz2.open if path.suffix == ".bz2" else gzip.open if path.suffix == ".gz" else open
    with opener(path, "rt", encoding="utf-8") as file:
        for line_num, line in enumerate(file, 1):
            if line_num <= start_line: continue
            line = line.strip().rstrip(",")
            if not line or line in ("[", "]"): continue
            try:
                obj = json.loads(line)
            except json.JSONDecodeError as exc:
                raise ValueError(f"Invalid record on line {line_num}") from exc
            if not isinstance(obj, dict):
                raise ValueError(f"Not an entity at line {line_num}")
            yield line_num, obj

def serialize(rows):
    return json.dumps(rows, ensure_ascii=False, separators=(",", ":")).encode("utf-8")

def write_batch(url, key, payload):
    req = urllib.request.Request(
        url.rstrip("/") + "/rest/v1/rpc/jaya_corpus_ingest_v1",
        data=b'{"entries":'+payload+b'}', method="POST",
        headers={"apikey":key, "Authorization":"Bearer "+key, "Content-Type":"application/json",
                 "Accept":"application/json"})
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            if not 200 <= resp.status < 300: raise RuntimeError(f"Database HTTP {resp.status}")
            result=json.load(resp)
            if result.get("state")!="ok": raise RuntimeError("Corpus stopped: "+str(result.get("state","unknown")))
    except urllib.error.HTTPError as exc:
        # Never print tokens, response data or infrastructure details.
        raise RuntimeError(f"Database HTTP {exc.code}; stopped, retry from last committed line") from None

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("dump", type=Path, help="Local official Wikidata JSON dump, optionally .gz or .bz2")
    parser.add_argument("--snapshot-date", required=True, type=datetime.date.fromisoformat)
    parser.add_argument("--languages", default="fr", help="Comma-separated language codes")
    parser.add_argument("--limit", type=int, default=1000, help="Maximum rows attempted this run")
    parser.add_argument("--max-payload-mb", type=int, default=3, help="Maximum cumulative JSON payload (not DB disk usage)")
    parser.add_argument("--max-lines", type=int, default=100000, help="Maximum source lines scanned this execution")
    parser.add_argument("--start-after-line", type=int, default=0, help="Resume after last fully committed line; 0 starts from beginning")
    parser.add_argument("--batch-size", type=int, default=250)
    parser.add_argument("--apply", action="store_true", help="Opt in to database writes; without this only dry run")
    a = parser.parse_args()
    languages = tuple(dict.fromkeys(a.languages.split(",")))
    if not languages or any(x not in LANGS for x in languages):
        parser.error("Unsupported language")
    if not (1 <= a.limit <= 1000000 and 1 <= a.max_payload_mb <= 512 and len(languages) <= a.batch_size <= 400 and a.start_after_line >= 0 and a.max_lines > 0):
        parser.error("Limits out of range")
    url = os.environ.get("SUPABASE_URL", "")
    key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "")
    parts = urllib.parse.urlparse(url)
    if a.apply and (parts.scheme != "https" or parts.hostname != "jjctozqgxyicqbfhblfb.supabase.co" or parts.path not in ("", "/") or parts.query or parts.fragment or parts.username or not key):
        parser.error("The exact technorizon-brain URL and server service role key are required for writes")
    batch, total_rows, total_bytes = [], 0, 0
    last_line = batch_end = a.start_after_line
    max_bytes = a.max_payload_mb * 1024 * 1024
    def flush():
        nonlocal batch, total_rows, total_bytes, last_line
        if not batch: return
        payload = serialize(batch)
        if a.apply: write_batch(url, key, payload)
        total_bytes += len(payload)
        total_rows += len(batch)
        last_line = batch_end
        batch = []
        print(json.dumps({"mode":"apply" if a.apply else "dry-run", "rows_attempted":total_rows, "payload_bytes":total_bytes, "resume_after_line":last_line}), flush=True)

    for line_num, entity in dump_rows(a.dump, a.start_after_line):
        if line_num - a.start_after_line > a.max_lines: break
        new = list(rows_for(entity, languages, a.snapshot_date.isoformat()))
        if not new:
            if not batch: last_line = line_num
            else: batch_end = line_num
            continue
        if len(batch) + len(new) > a.batch_size:
            flush()
        # Never partially import a multilingual entity: checkpoint resumes at entity boundaries.
        if total_rows + len(batch) + len(new) > a.limit or total_bytes + len(serialize(batch + new)) > max_bytes:
            flush()
            break
        batch.extend(new)
        batch_end = line_num
    flush()
    print(json.dumps({"complete":True, "mode":"apply" if a.apply else "dry-run", "rows_attempted":total_rows,
                      "payload_bytes":total_bytes, "resume_after_line":last_line,
                      "note":"Payload is not a storage quota estimate. Rows attempted are not net-new rows."}))
    return 0
if __name__ == "__main__":
    try: sys.exit(main())
    except (ValueError, RuntimeError, OSError) as exc:
        print(str(exc), file=sys.stderr)
        sys.exit(1)
