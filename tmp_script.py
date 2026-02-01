from pathlib import Path
import re
text=Path('components/ChatPage.tsx').read_text()
pattern=re.compile(r'<(/?)div\b')
stack=[]
for match in pattern.finditer(text):
    is_closing=bool(match.group(1))
    if is_closing:
        if stack:
            stack.pop()
    else:
        stack.append(('OPEN', match.start()))
print('remaining', len(stack))
