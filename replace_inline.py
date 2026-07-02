import re
import os

path = '/Users/mj/.gemini/antigravity-ide/scratch/tax-notes'
html_file = os.path.join(path, 'index.html')

with open(html_file, 'r', encoding='utf-8') as f:
    content = f.read()

# Replace hardcoded backgrounds with CSS variables
content = content.replace('style="background:#eef0fd"', 'style="background:var(--primary-light)"')
content = content.replace('style="background:#e8faf0"', 'style="background:var(--green-light)"')
content = content.replace('style="background:#fff3e0"', 'style="background:var(--gold-light)"')
content = content.replace('style="background:#fde8e8"', 'style="background:var(--accent-light)"')
content = content.replace('style="background:#fff9e6"', 'style="background:var(--tip-bg)"')

with open(html_file, 'w', encoding='utf-8') as f:
    f.write(content)

print("Inline styles replaced.")
