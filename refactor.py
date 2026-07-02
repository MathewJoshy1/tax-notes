import re
import os

path = '/Users/mj/.gemini/antigravity-ide/scratch/income-tax-notes'
html_file = os.path.join(path, 'index.html')

with open(html_file, 'r', encoding='utf-8') as f:
    content = f.read()

# Extract style
style_match = re.search(r'<style>(.*?)</style>', content, flags=re.DOTALL | re.IGNORECASE)
if style_match:
    style_content = style_match.group(1).strip()
    with open(os.path.join(path, 'style.css'), 'w', encoding='utf-8') as f:
        f.write(style_content)
    content = content[:style_match.start()] + '<link rel="stylesheet" href="style.css">' + content[style_match.end():]

# Extract script
script_match = re.search(r'<script>(.*?)</script>', content, flags=re.DOTALL | re.IGNORECASE)
if script_match:
    script_content = script_match.group(1).strip()
    with open(os.path.join(path, 'script.js'), 'w', encoding='utf-8') as f:
        f.write(script_content)
    content = content[:script_match.start()] + '<script src="script.js"></script>' + content[script_match.end():]

with open(html_file, 'w', encoding='utf-8') as f:
    f.write(content)

print("Refactored successfully.")
