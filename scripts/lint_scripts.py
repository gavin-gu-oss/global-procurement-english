#!/usr/bin/env python3
"""
Script quality lint (v3.1.0) for episodes/EPxx/EPxx_script.json.
ERROR = must fix before release (the gate fails); WARN = worth a look.
Checks: required keys, line order and speakers, banned stiff patterns ("Let us", "I hope this finds you well"),
at least 2 short lines, contraction ratio, all 10 domain words of the episode used in the dialogue,
12-18 chunks with function/register/explanation and found in their line, 4 cheat-sheet phrases taken from
the dialogue, 5 quiz questions with 4 options and an explanation.
    python3 scripts/lint_scripts.py            # all 40
    python3 scripts/lint_scripts.py EP01 EP02
"""
import json, re, sys, statistics, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
CAT = {e['id']: e for e in json.load(open(ROOT/'web-src'/'data'/'episodes_catalog.json', encoding='utf-8'))}
SPEAKERS = set(json.load(open(ROOT/'config'/'pipeline_config.json', encoding='utf-8'))['characters'])
FUNCS = set("开场寒暄 控场推进 澄清确认 提问摸底 表达观点 同意让步 异议拒绝 施压谈判 条件交换 风险提示 汇报总结 跟进收尾 专业搭配".split())
BANNED = [r"\bLet us\b(?! know)", r"\blet us\b(?! know)", r"I hope this (email |message )?finds you well",
          r"every woman and man", r"every man and woman", r"every hour", r"my family and home", r"\bvery very\b"]
UNCONTR = r"\b(do not|does not|did not|is not|are not|was not|were not|cannot|can not|will not|would not|should not|could not|have not|has not|I am|we are|you are|they are|it is|that is|there is|I will|we will|you will|I have|we have|I would|we would|let us)\b"
CONTR = r"\b\w+'(s|re|ve|ll|d|m|t)\b|\bcan't\b|\bwon't\b|\blet's\b"

def dom_regex(w):
    parts = re.split(r"[-\s]+", w)
    core = r"[-\s]?".join(re.escape(p) for p in parts)
    return re.compile(r"(?<![A-Za-z0-9])" + core + r"(s|es|ed|d|ing|ies)?(?![A-Za-z0-9])", re.I)

def lint(path):
    errs, warns = [], []
    d = json.load(open(path, encoding='utf-8'))
    eid = d.get('episode_id'); cat = CAT.get(eid)
    if not cat: return [f"unknown episode_id {eid}"], []
    for k in ['title_en','title_zh','summary_zh','dialogue','chunks','cheatsheet_phrases','quiz']:
        if k not in d: errs.append(f"missing key {k}")
    dl = d.get('dialogue', [])
    if not 12 <= len(dl) <= 45: errs.append(f"line count {len(dl)} not in 12-45")
    same = 0; lens = []; text = []
    for i, a in enumerate(dl, 1):
        lid = a.get('line_id')
        if lid != i: errs.append(f"line_id {lid} out of order (expected {i})")
        if a.get('speaker') not in SPEAKERS: errs.append(f"L{lid}: unknown speaker {a.get('speaker')}")
        en = a.get('en','').strip(); zh = a.get('zh','').strip()
        if not en or not zh: errs.append(f"L{lid}: empty en/zh")
        if en == a.get('en_orig'): same += 1
        for pat in BANNED:
            if re.search(pat, en): errs.append(f"L{lid}: banned pattern /{pat}/: {en}")
        n = len(re.findall(r"[A-Za-z0-9][A-Za-z0-9'&./-]*", en)); lens.append(n); text.append(en)
        if n > 28: warns.append(f"L{lid}: long line {n} words")
        for c in a.get('chunks_in_line', []):
            if c not in {x.get('chunk') for x in d.get('chunks', [])}: errs.append(f"L{lid}: chunks_in_line '{c}' not in chunks list")
    if dl and same/len(dl) > 0.2: warns.append(f"{same}/{len(dl)} lines unchanged")
    if lens:
        if statistics.pstdev(lens) < 3: warns.append(f"length stdev {statistics.pstdev(lens):.1f} < 3")
        if sum(1 for x in lens if x <= 7) < 2: errs.append("fewer than 2 short lines (<=7 words)")
    alltext = "\n".join(text)
    u = len(re.findall(UNCONTR, alltext, re.I)); c = len(re.findall(CONTR, alltext, re.I))
    if u + c and c/(u+c) < 0.55: warns.append(f"contraction ratio {c}/{u+c} < 0.55")
    for w in cat['domain_words']:
        if not dom_regex(w).search(alltext): errs.append(f"domain word missing in dialogue: {w}")
    ch = d.get('chunks', [])
    if not 12 <= len(ch) <= 18: errs.append(f"chunks count {len(ch)} not in 12-18")
    byid = {x.get('line_id'): x for x in dl}
    seen = set()
    for x in ch:
        nm = x.get('chunk','')
        if nm.lower() in seen: errs.append(f"duplicate chunk {nm}")
        seen.add(nm.lower())
        for k in ['chunk','surface','line_id','zh','function','register','explain','alt']:
            if not x.get(k) and x.get(k) != 0: errs.append(f"chunk '{nm}': missing {k}")
        if x.get('function') not in FUNCS: errs.append(f"chunk '{nm}': bad function {x.get('function')}")
        if x.get('register') not in ('casual','neutral','formal'): errs.append(f"chunk '{nm}': bad register")
        ln = byid.get(x.get('line_id'))
        if not ln or x.get('surface','') not in ln.get('en',''): errs.append(f"chunk '{nm}': surface '{x.get('surface')}' not found in line {x.get('line_id')}")
        elif nm not in ln.get('chunks_in_line', []): warns.append(f"chunk '{nm}' not listed in chunks_in_line of L{x.get('line_id')}")
    cs = d.get('cheatsheet_phrases', [])
    if len(cs) != 4: errs.append(f"cheatsheet count {len(cs)} != 4")
    for x in cs:
        if x.get('en','') not in alltext: errs.append(f"cheatsheet not a substring of dialogue: {x.get('en')}")
    qz = d.get('quiz', [])
    if len(qz) != 5: errs.append(f"quiz count {len(qz)} != 5")
    pos = []
    for i, q in enumerate(qz):
        if len(q.get('options', [])) != 4 or not isinstance(q.get('answer'), int) or not 0 <= q['answer'] <= 3: errs.append(f"quiz {i+1}: bad options/answer")
        else: pos.append(q['answer'])
        if not q.get('explain'): errs.append(f"quiz {i+1}: missing explain")
    if pos and len(set(pos)) == 1: warns.append("all quiz answers in same position")
    return errs, warns


def run(ids=None, quiet=False):
    ids = ids or [f"EP{i:02d}" for i in range(1, 41)]
    total_e = total_w = 0
    for ep in ids:
        e, w = lint(ROOT/'episodes'/ep/f'{ep}_script.json')
        total_e += len(e); total_w += len(w)
        if not quiet or e:
            print(f"== {ep}: {len(e)} ERROR, {len(w)} WARN")
            for x in e: print("  ERROR", x)
            if not quiet:
                for x in w: print("  WARN ", x)
    return total_e, total_w


if __name__ == '__main__':
    errs, warns = run(sys.argv[1:] or None)
    print(f"total: {errs} ERROR, {warns} WARN")
    sys.exit(1 if errs else 0)
