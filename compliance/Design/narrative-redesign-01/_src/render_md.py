import json
N = json.load(open('missions-redesign-01.json'))
B = 'design/mission-data-proposal/'
out = []
w = out.append
w(open('_src/md_head.md').read())
sec = {'m01-form-14b': ('3.1', 'm01 – Form 14-B', 'Tenement Row'), 'm02-wellness-inspection': ('3.2', 'm02 – The Annual Wellness Inspection', 'Tenement Row'),
       'm03-warehouse-3': ('3.3', 'm03 – Quarterly Reallocation of Optimism', 'Dockside'), 'm04-lost-property': ('3.4', 'm04 – Lost Property', 'Dockside'),
       'm05-exit-interview': ('3.5', 'm05 – Exit Interview', 'Civic Centre')}
notes = json.load(open('_src/md_notes.json'))
for i, (mid, m) in enumerate(N['missions'].items(), 1):
    s, title, dist = sec[mid]
    w(f"\n---\n\n## {i+2}. {title} ({dist})\n\nBGD section {s}. JSON key `missions.{mid}`.\n")
    w(f"**Hook / stakes / twist.** {notes[mid]}\n")
    b = m['briefing']
    w("### Briefing (`briefing`)\n")
    w(f"- **Location:** {b['location']}\n- **Notice:** {b['notice']}\n- **Objective:** {b['objective']}\n")
    for t in b['text']: w(f"> {t}\n>")
    out[-1] = out[-1].rstrip('>').rstrip()
    w("\n- **Notes:** " + " / ".join(b['notes']) + "\n")
    if 'campaign' in m: w(f"- **Staff Office eve** (`campaign.eve.log`): {m['campaign']['eve']['log']}\n")
    w("### Locations, props and items (`locations[].flavour`, `props[].flavour`, `items[].flavour`)\n")
    w("| id | Flavour |\n|---|---|")
    for L in m['locations']:
        w(f"| **`{L['id']}`** | {L['flavour']} |")
        for k in ('props', 'items'):
            for p in L.get(k, []): w(f"| `{L['id']}.{p['id']}` | {p['flavour']} |")
    w("\n### NPC lines (`targets[].lines`, names, schedule and reveal logs)\n")
    w("| Target | Key | Line |\n|---|---|---|")
    for L in m['locations']:
        for t in L.get('targets', []):
            nm = f" **{t['name']}** ({t['fullName']})" if t.get('name') else ''
            for k, v in t.get('lines', {}).items(): w(f"| `{t['id']}`{nm} | {k} | {v} |"); nm = ''
            for sch in t.get('schedule', []): w(f"| `{t['id']}`{nm} | schedule[{sch['index']}].log | {sch['log']} |"); nm = ''
            if t.get('talkReveals'): w(f"| `{t['id']}`{nm} | talkReveals.log | {t['talkReveals']['log']} |"); nm = ''
            if nm: w(f"| `{t['id']}`{nm} | name | (see T10) |")
    w("\n### Script logs (`script[]`) and option results (`options.overrides`)\n")
    w("| id | Text |\n|---|---|")
    for sc in m['script']:
        w(f"| `{sc['id']}` | {sc['log']} |")
        if sc.get('logRepeat'): w(f"| `{sc['id']}` (repeat) | {sc['logRepeat']} |")
    for k, v in m['options']['overrides'].items():
        for kk, vv in v.items(): w(f"| `{k}.{kk}` | {vv} |")
    if 'locationDeck' in m:
        w("\n### Location deck (`locationDeck.cards[].text`)\n\n| id | Text |\n|---|---|")
        for c in m['locationDeck']['cards']:
            w(f"| `{c['id']}` | {c['text']}" + (f" Escalated: {c['escalatedText']}" if c.get('escalatedText') else '') + (f" *({c['note']})*" if c.get('note') else '') + " |")
    if 'consequenceText' in m:
        for k, v in m['consequenceText'].items(): w(f"\n**Consequence `{k}` ({v['title']}).** Flavour: “{v['flavour']}” Line: {v['line']}")
    w("\n### Debriefs (`results`, `lose[]`)\n\n| Outcome | Text |\n|---|---|")
    for r, v in m['results']['success'].items():
        if isinstance(v, dict):
            for kk, vv in v.items(): w(f"| Success, {r} ({kk}) | {vv} |")
        else: w(f"| Success, {r} | {v} |")
    w(f"| Partial | {m['results']['partial']} |\n| Failure | {m['results']['failure']} |")
    for l in m['lose']: w(f"| `lose[{l['index']}]` ({l['type']}) | {l['text']} |")
    if 'chapterLine' in m['results']: w(f"| Chapter line | {m['results']['chapterLine']} |")
w("\n---\n\n## 8. The state hooks (`textHooks`): T1–T10, the Carbon Copy hooks C1–C5 and F1, each with its fallback\n")
for h in N['textHooks']:
    w(f"### {h['id']}: {h['where']} ({h['mission']})\n")
    w(f"- **Chosen by:** {', '.join('`'+c+'`' for c in h['chosenBy']) or 'nothing (fixed)'}")
    if 'pages' in h:
        for mm in ('m01', 'm02', 'm03'):
            for p in h['pages'][mm]: w(f"- {mm} `{json.dumps(p['when'])}`: {p['text']}")
        w(f"- Footer: {h['pages']['footer']}\n- {h['reactions']}")
    for key in ('text', 'template', 'rule', 'note'):
        if key in h: w(f"- **{key.capitalize()}:** {h[key]}")
    for v in h.get('variants', []):
        t = v.get('text') or ('prefix: ' + v['prefix'] if 'prefix' in v else 'suffix: ' + v['suffix'])
        w(f"- {('`'+v['target']+'` ') if 'target' in v else ''}`{json.dumps(v['when'])}`: {t}")
    fb = h['fallback']
    if isinstance(fb, dict):
        w("- **Fallback (per mission):**"); [w(f"  - `{k}`: {v}") for k, v in fb.items()]
    else: w(f"- **Fallback:** {fb if fb else 'no line'}")
    w("")
w(open('_src/md_tail.md').read())
open('missions-redesign-01.md', 'w').write("\n".join(out))
print('md written', sum(len(x) for x in out))
