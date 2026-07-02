import re
import os

path = '/Users/mj/.gemini/antigravity-ide/scratch/tax-notes'
css_file = os.path.join(path, 'style.css')

with open(css_file, 'r', encoding='utf-8') as f:
    css = f.read()

# Add missing variables to :root
root_replace = """  --shadow-md: 0 4px 24px rgba(67,97,238,0.13);
  --gold-light: #fff3e0;
  --accent-light: #fde8e8;
  --table-even: #fafbff;
  --solved-bg: #f8faff;
  --solved-border: #dde4f8;
  --memory-bg: #fffbf3;
}"""
css = css.replace("  --shadow-md: 0 4px 24px rgba(67,97,238,0.13);\n}", root_replace)

# Add missing variables to [data-theme="dark"]
dark_replace = """  --shadow-md: 0 10px 15px -3px rgba(0, 0, 0, 0.5);
  --gold-light: rgba(245, 158, 11, 0.15);
  --accent-light: rgba(244, 114, 182, 0.15);
  --table-even: rgba(255, 255, 255, 0.03);
  --solved-bg: rgba(99, 102, 241, 0.05);
  --solved-border: rgba(99, 102, 241, 0.2);
  --memory-bg: rgba(245, 158, 11, 0.05);
}"""
css = css.replace("  --shadow-md: 0 10px 15px -3px rgba(0, 0, 0, 0.5);\n}", dark_replace)

# Glassmorphism on topbar
topbar_replace = """  background: var(--surface);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  background-color: rgba(255, 255, 255, 0.85);"""
css = css.replace("  background: var(--surface);", topbar_replace, 1)

# Since surface could be dark, we need to adjust glassmorphism for dark mode.
# Actually, the best way to do glassmorphism is to set surface to be semi-transparent in variables.
# Let's fix that.
