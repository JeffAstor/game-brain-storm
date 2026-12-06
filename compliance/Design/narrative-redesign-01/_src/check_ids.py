import json, re, os
B = 'design/mission-data-proposal/'
N = json.load(open('narrative/missions-redesign-01.json'))
files = {'m01-form-14b':'m01','m02-wellness-inspection':'m02','m03-warehouse-3':'m03','m04-lost-property':'m04','m05-exit-interview':'m05'}
errs = []; ok = 0
camp = json.load(open(B+'campaign.json'))
rid = {r['id'] for r in camp['roster']['start']}
for r in N['campaign']['roster']['start']:
    if r['id'] in rid: ok += 1
    else: errs.append('roster '+r['id'])
if N['campaign']['id'] != camp['id']: errs.append('campaign id')
for j in N['campaign']['roster']['joins']:
    if camp['roster']['joins'][j['index']]['before'] != j['before']: errs.append('join %d'%j['index'])
    else: ok += 1
for mid, f in files.items():
    b = json.load(open(B+f+'.json')); n = N['missions'][mid]
    if b['id'] != mid: errs.append('mission id '+mid)
    bl = {L['id']: L for L in b['locations']}
    for L in n['locations']:
        if L['id'] not in bl: errs.append(mid+' loc '+L['id']); continue
        ok += 1; BL = bl[L['id']]
        for kind in ('targets','props','items'):
            bids = {x['id'] for x in BL.get(kind, [])}
            for x in L.get(kind, []):
                if x['id'] in bids: ok += 1
                else: errs.append(f"{mid} {L['id']} {kind} {x['id']}")
                if kind == 'targets':
                    bt = next(t for t in BL['targets'] if t['id'] == x['id'])
                    for s in x.get('schedule', []):
                        if not bt.get('schedule') or s['index'] >= len(bt['schedule']): errs.append(f"{mid} sched {x['id']}[{s['index']}]")
                        else: ok += 1
                    if 'talkReveals' in x and not bt.get('talkReveals'): errs.append(f"{mid} talkReveals {x['id']}")
    sids = {s['id'] for s in b['script']}
    for s in n['script']:
        if s['id'] in sids: ok += 1
        else: errs.append(mid+' script '+s['id'])
    for k in n['options']['overrides']:
        if k in b['options'].get('overrides', {}) or k in b['options'].get('available', []): ok += 1
        else: errs.append(mid+' option '+k)
    if 'locationDeck' in n:
        dids = {c['id'] for c in b['locationDeck']['cards']}
        for c in n['locationDeck']['cards']:
            if c['id'] in dids: ok += 1
            else: errs.append(mid+' deck '+c['id'])
    for l in n['lose']:
        if b['lose'][l['index']]['type'] == l['type']: ok += 1
        else: errs.append(mid+' lose %d'%l['index'])
    for r in ('persuasion','documentation','pressure'):
        if r not in n['results']['success']: errs.append(mid+' result '+r)
    # every BGD [NWB] slot covered?
    def walk(x, p=''):
        if isinstance(x, dict):
            for k, v in x.items(): yield from walk(v, p+'.'+k)
        elif isinstance(x, list):
            for i, v in enumerate(x): yield from walk(v, p+'[%s]'%(v.get('id', i) if isinstance(v, dict) else i))
        elif isinstance(x, str) and '[NWB]' in x: yield p
    for p in walk(b): print('  NWB slot', mid, p)
print('ids ok:', ok, 'errors:', errs or 'none')
# style
txt = []
def strings(x):
    if isinstance(x, dict):
        for k, v in x.items():
            if k in ('note','rule','where','chosenBy','placeholders','merge','mirrors','status','conventions','rankTraitSuggestion','schema'): continue
            yield from strings(v)
    elif isinstance(x, list):
        for v in x: yield from strings(v)
    elif isinstance(x, str): yield x
S = list(strings(N))
bad = re.compile(r"!|\.\.\.|…|\battack|\bkill|\bregime|cover blown|ask nicely|\bDirector\b|Forced deployment|Scrutinised|Interest|Sector 4|Directorate of Compliance|Protective Custody|Family\b(?! Petition)|Old Debt\b|Inspector\b|\bDeploy\b", re.I)
for s in S:
    m = bad.search(s)
    if m: print('STYLE?', m.group(0), '|', s[:90])
names = [t.get('name') for m in N['missions'].values() for L in m['locations'] for t in L.get('targets', []) if t.get('name')]
print('names', [(n, len(n)) for n in names])
long = [s for s in S if len(s.split()) > 45]
print('over 45 words:', len(long)); [print('  ', len(s.split()), s[:80]) for s in long]
print('strings:', len(S), 'words:', sum(len(s.split()) for s in S))
