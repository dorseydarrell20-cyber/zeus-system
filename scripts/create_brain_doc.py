#!/usr/bin/env python3
"""
SECOND BRAIN DOCUMENT CREATOR
=============================
Creates journal entries and concept documents from discussions.
Run: python scripts/create_brain_doc.py --type journal --title "Daily Notes"
Run: python scripts/create_brain_doc.py --type concept --title "New Concept"
"""

import os
import sys
import json
import argparse
from datetime import datetime
from pathlib import Path
from urllib.parse import quote

# Paths
CLAWD_DIR = Path(__file__).parent.parent
BRAIN_DIR = CLAWD_DIR / "second-brain" / "brain"
JOURNAL_DIR = BRAIN_DIR / "03_journal"
CONCEPTS_DIR = BRAIN_DIR / "01_systems"

def slugify(text):
    """Convert title to slug"""
    return text.lower().replace(' ', '-').replace('_', '-')

def extract_frontmatter(content):
    """Extract frontmatter from markdown"""
    if content.startswith('---'):
        parts = content.split('---', 2)
        if len(parts) >= 3:
            return parts[1]
    return None

def create_journal_entry(date_str=None, wins=None, loops=None, decisions=None, built=None, concepts=None, tomorrow=None, constraint=None):
    """Create a journal entry"""
    date = date_str or datetime.now().strftime('%Y-%m-%d')
    filepath = JOURNAL_DIR / f"{date}.md"
    
    if filepath.exists():
        print(f"Journal entry already exists: {filepath}")
        return filepath
    
    content = f"""---
title: "{date}"
type: journal
status: active
tags: [daily, journal]
state: 🧠
created: {date}
updated: {date}
source: "claude"
wins:
  - "{wins[0] if wins else 'Work completed'}"
{''.join(f'  - "{w}"\n' for w in wins[1:]) if wins else ''}loops:
{'' if loops else '  - "TBD"}
{''.join(f'  - "{l}"\n' for l in loops) if loops else ''}decisions:
{'' if decisions else '  - "TBD"}
{''.join(f'  - "{d}"\n' for d in decisions) if decisions else ''}built:
{'' if built else '  - "TBD"}
{''.join(f'  - "{b}"\n' for b in built) if built else ''}concepts:
{'' if concepts else '  - "TBD"}
{''.join(f'  - "{c}"\n' for c in concepts) if concepts else ''}tomorrow:
{'' if tomorrow else '  - "TBD"}
{''.join(f'  - "{t}"\n' for t in tomorrow) if tomorrow else ''}constraint: "{constraint or 'TBD'}"
---

## Discussion Summary

"""
    
    filepath.write_text(content)
    print(f"Created journal entry: {filepath}")
    return filepath

def create_concept(name, description, tags=None, rail=None, related=None):
    """Create a concept document"""
    slug = slugify(name)
    filepath = CONCEPTS_DIR / f"{slug}.md"
    
    if filepath.exists():
        print(f"Concept already exists: {filepath}")
        return filepath
    
    date = datetime.now().strftime('%Y-%m-%d')
    tags_str = ', '.join(f'"{t}"' for t in (tags or ['concept']))
    rail_str = f"\nrail: {rail}" if rail else ""
    related_str = ''
    if related:
        related_str = '\n\n## Related\n' + '\n'.join(f'- [{r}]({slugify(r)}.md)' for r in related)
    
    content = f"""---
title: "{name}"
type: concept
status: active
tags: [{tags_str}]
state: ♾️{rail_str}
created: {date}
updated: {date}
source: "claude"
---

# {name}

{description}

## Key Points

-

## Implementation

-

## Evolution

-

{related_str}
"""
    
    filepath.write_text(content)
    print(f"Created concept: {filepath}")
    return filepath

def main():
    parser = argparse.ArgumentParser(description='Second Brain Document Creator')
    parser.add_argument('--type', choices=['journal', 'concept'], required=True)
    parser.add_argument('--title', help='Document title')
    parser.add_argument('--date', help='Date for journal entries (YYYY-MM-DD)')
    parser.add_argument('--tags', help='Comma-separated tags')
    parser.add_argument('--rail', choices=['revenue', 'music', 'systems'], help='Rail category')
    parser.add_argument('--related', help='Comma-separated related docs')
    
    args = parser.parse_args()
    
    if args.type == 'journal':
        filepath = create_journal_entry(date_str=args.date)
    elif args.type == 'concept':
        if not args.title:
            print("ERROR: --title required for concept documents")
            sys.exit(1)
        filepath = create_concept(
            args.title,
            'TBD',
            tags=args.tags.split(',') if args.tags else None,
            rail=args.rail,
            related=args.related.split(',') if args.related else None
        )
    
    print(f"\nOpen in editor: {filepath}")

if __name__ == "__main__":
    main()
