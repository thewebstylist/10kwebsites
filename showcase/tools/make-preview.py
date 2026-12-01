# Make an Artifact-ready copy of index.html (no doctype/head wrapper) and list the files it needs.
import re, json, sys
s = open('index.html').read()
s = re.sub(r'<!doctype html>\s*<html[^>]*>\s*<head>\s*', '', s)
s = re.sub(r'<meta charset="utf-8">\s*<meta name="viewport"[^>]*>\s*', '', s)
s = re.sub(r'<title>[^<]*</title>', '<title>Sterling Showcase</title>', s, count=1)
s = s.replace('</head>\n<body>\n', '').replace('</body>\n</html>\n', '')
open('preview-artifact.html', 'w').write(s)
d = json.load(open('sites.json'))
files = {'sites.json': 'showcase/sites.json', 'i18n.json': 'showcase/i18n.json', 'assets/sc-logo.webp': 'showcase/assets/sc-logo.webp'}
for x in d['sites']:
    for k in ('poster', 'video'):
        if x.get(k): files[x[k]] = 'showcase/' + x[k]
json.dump(files, open(sys.argv[1], 'w'))
print(len(files), 'files')
