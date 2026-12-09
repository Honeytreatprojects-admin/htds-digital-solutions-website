"""Make css/site.min.css and js/site.min.js from the readable files (review item 74).

Edit css/site.css and js/site.js as normal, then run from the site folder:
    python3 tools/minify.py
and commit the .min files with your change. The pages load the .min files.
Only comments, indentation and blank lines are removed, so the code is not changed.
"""
import re, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def css(src):
    s = re.sub(r'/\*.*?\*/', '', src, flags=re.S)
    s = re.sub(r'\s+', ' ', s)
    s = re.sub(r'\s*([{};:,>])\s*', r'\1', s)
    return s.replace(';}', '}').strip() + '\n'

def js(src):
    if '`' in src:
        raise SystemExit('site.js uses template strings; update tools/minify.py before minifying')
    out, in_block = [], False
    for line in src.split('\n'):
        t = line.strip()
        if in_block:
            if '*/' in t: in_block = False
            continue
        if t.startswith('/*'):
            if '*/' not in t: in_block = True
            elif t.endswith('*/'): continue
            else: out.append(t); continue   # code after a comment on the same line
            continue
        if t.startswith('//') or not t: continue
        out.append(t)
    return '\n'.join(out) + '\n'

for name, fn in (('css/site.css', css), ('js/site.js', js)):
    src = open(os.path.join(root, name), encoding='utf-8').read()
    dst = name.replace('.css', '.min.css').replace('.js', '.min.js')
    out = fn(src)
    open(os.path.join(root, dst), 'w', encoding='utf-8').write(out)
    print(f'{name}: {len(src.encode())} -> {dst}: {len(out.encode())} bytes')
