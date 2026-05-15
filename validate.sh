#!/bin/bash
set -e

echo "=== Em dash check ==="
python3 <<'EOF'
import os, sys
bad = []
exts = ('.liquid', '.json', '.js', '.css', '.md')
for root, dirs, files in os.walk('.'):
    if '.git' in dirs:
        dirs.remove('.git')
    for f in files:
        if f.endswith(exts):
            path = os.path.join(root, f)
            try:
                txt = open(path, encoding='utf-8').read()
            except Exception:
                continue
            for i, line in enumerate(txt.splitlines(), 1):
                if '—' in line or '–' in line:
                    bad.append(f"{path}:{i}")
if bad:
    print("FAIL: em or en dashes found:")
    print("\n".join(bad))
    sys.exit(1)
print("PASS")
EOF

echo "=== JSON validity ==="
for f in $(find . -path ./.git -prune -o -name "*.json" -print); do
    python3 -c "import json; json.load(open('$f'))" 2>&1 || { echo "FAIL: $f"; exit 1; }
done
echo "PASS"

echo "=== Schema JSON in liquid files ==="
python3 <<'EOF'
import os, re, json, sys
for root, dirs, files in os.walk('.'):
    if '.git' in dirs:
        dirs.remove('.git')
    for f in files:
        if f.endswith('.liquid'):
            path = os.path.join(root, f)
            content = open(path).read()
            m = re.search(r'\{%\s*schema\s*%\}(.*?)\{%\s*endschema\s*%\}', content, re.DOTALL)
            if m:
                try:
                    json.loads(m.group(1))
                except Exception as e:
                    print(f"FAIL: {path} -> {e}")
                    sys.exit(1)
print("PASS")
EOF

echo "=== Shopify theme check ==="
if command -v shopify >/dev/null 2>&1; then
    shopify theme check . || exit 1
else
    echo "SKIP: shopify CLI not installed in this environment"
fi

echo ""
echo "All validation passed."
