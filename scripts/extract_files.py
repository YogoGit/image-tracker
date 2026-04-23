#!/usr/bin/env python3
"""
Extract fenced code blocks from an agent output markdown file into real files.
Each block must start with a comment on its first line in one of these forms:
  // FILE: path/to/file.ext
  # FILE: path/to/file.ext
  /* FILE: path/to/file.ext */
  <!-- FILE: path/to/file.ext -->
"""
import re
import sys
from pathlib import Path

def extract(md_path: str, output_dir: str = "."):
    text = Path(md_path).read_text(encoding="utf-8")
    blocks = re.findall(r"```[^\n]*\n(.*?)```", text, re.DOTALL)
    written = []
    for block in blocks:
        lines = block.split("\n")
        if not lines:
            continue
        first = lines[0].strip()
        match = re.search(r"FILE:\s*(\S+)", first)
        if not match:
            continue
        rel_path = match.group(1).rstrip("*/").rstrip()
        content = "\n".join(lines[1:])
        dest = Path(output_dir) / rel_path
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(content, encoding="utf-8")
        written.append(str(dest))
    for f in written:
        print(f"  wrote {f}")
    print(f"\n{len(written)} files extracted from {md_path}")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python3 extract_files.py <output.md> [output_dir]")
        sys.exit(1)
    md = sys.argv[1]
    out = sys.argv[2] if len(sys.argv) > 2 else "."
    extract(md, out)
