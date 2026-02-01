from pathlib import Path
text = Path('components/ChatPage.tsx').read_text()
def loc(offset):
    line = text.count('\n', 0, offset) + 1
    col = offset - text.rfind('\n', 0, offset)
    start = text.rfind('\n', 0, offset) + 1
    end = text.find('\n', offset)
    return line, col, text[start:end if end != -1 else None]
for offset in (10306, 11294, 11353):
    line, col, snippet = loc(offset)
    print(offset, line, col)
    print(snippet)
