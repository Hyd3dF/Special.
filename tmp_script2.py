from pathlib import Path
import re
text=Path('components/ChatPage.tsx').read_text()
pattern=re.compile(r'<(/?)div\b')
stack=[]
for match in pattern.finditer(text):
    is_closing=bool(match.group(1))
    pos=match.start()
    if is_closing:
        if stack:
            stack.pop()
    else:
        stack.append(('OPEN', pos))
print('remaining', len(stack))
for kind,pos in stack[-5:]:
    print(kind,pos)
