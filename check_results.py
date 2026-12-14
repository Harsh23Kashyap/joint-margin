"""Independent geometric interval oracle and complete optimality proof checker.

No imports from the runner or packing module.
"""
from fractions import Fraction
import gzip
import hashlib
from itertools import combinations, product
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def reflected(code):
    return tuple(-code[len(code)-1-i] for i in range(len(code)))


def overlap(a, b, tau):
    # Doubled interval endpoints keep half-millimeter epsilon exact.
    return all(max(2*x-tau, 2*y-tau) <= min(2*x+tau, 2*y+tau) for x,y in zip(a,b))


def confusable(a, b, tau):
    return overlap(a,b,tau) or overlap(a,reflected(b),tau)


def clearance(a, b):
    return next(t for t in range(5) if confusable(a,b,t))


def patterns(n, gap, end):
    nominal=[]
    for c in product([-2,0,2],repeat=n):
        starts=[8+16*i+c[i] for i in range(n)]
        ends=[x+8 for x in starts]
        if starts[0] < end or 16*n+8-ends[-1] < end:
            continue
        if any(starts[i+1]-ends[i] < gap for i in range(n-1)):
            continue
        nominal.append(c)
    assert all(reflected(c) in nominal for c in nominal)
    return sorted({min(c,reflected(c)) for c in nominal})


def check_proof(proof, remaining, chosen, neighbors, bound):
    if set(proof)=={'colors'}:
        classes=proof['colors']
        flat=[v for group in classes for v in group]
        assert len(flat)==len(set(flat)) and set(flat)==remaining
        assert all(group and all(b not in neighbors[a] for a,b in combinations(group,2)) for group in classes)
        assert chosen+len(classes)<=bound
        return 1,1
    assert set(proof)=={'vertex','include','exclude'}
    v=proof['vertex'];assert type(v) is int and v in remaining
    rest=remaining-{v}
    ai,bi=check_proof(proof['include'],rest & neighbors[v],chosen+1,neighbors,bound)
    ae,be=check_proof(proof['exclude'],rest,chosen,neighbors,bound)
    return ai+ae+1,bi+be


def greedy_oracle(codes, neighbors):
    answers=[]
    for seed in range(len(codes)):
        selected=[seed];pool=set(neighbors[seed])
        while pool:
            ranking=[]
            for v in pool:
                margin=min(clearance(codes[v],codes[u]) for u in selected)
                degree=len(pool & neighbors[v])
                ranking.append((-margin,-degree,codes[v],v))
            v=min(ranking)[-1];selected.append(v);pool &= neighbors[v]
        answers.append(sorted(selected))
    return min(answers,key=lambda a:(-len(a),a)) if answers else []


def brute_capacity(neighbors):
    # Enumerate every subset with a direct recurrence and no coloring bound.
    valid=[0]*(1<<len(neighbors));valid[0]=1;best=0
    masks=[sum(1<<u for u in row) for row in neighbors]
    for mask in range(1,len(valid)):
        low=mask&-mask;v=low.bit_length()-1;rest=mask-low
        valid[mask]=valid[rest] and (rest & masks[v])==rest
        if valid[mask]:best=max(best,mask.bit_count())
    return best,len(valid)


def main():
    out=ROOT/'results';assert not (out/'FIRST_FAILURE.txt').exists()
    assert json.loads((out/'terminal.json').read_text())['state']=='completed'
    for item in json.loads((out/'manifest.json').read_text()):
        raw=(out/item['file']).read_bytes()
        if item['file'].endswith('.gz'):raw=gzip.decompress(raw)
        assert hashlib.sha256(raw).hexdigest()==item['uncompressed_sha256']
    rows=json.loads(gzip.decompress((out/'worlds.json.gz').read_bytes()))
    expected=list(product(range(1,5),(4,6,8),(6,8),('reversible','directional'),range(5)))
    assert len(rows)==len(expected)==240
    stats={'worlds':0,'proof_nodes':0,'proof_leaves':0,'brute_subsets':0,'brute_worlds':0,'interval_pair_checks':0}
    for i,(r,(n,g,e,mode,tau)) in enumerate(zip(rows,expected)):
        assert (r['id'],r['fingers'],r['minimum_gap'],r['minimum_end_clearance'],r['mode'],r['tau'])==(i,n,g,e,mode,tau)
        codes=patterns(n,g,e)
        eligible=[c for c in codes if mode=='reversible' or not overlap(c,reflected(c),tau)]
        assert r['canonical_codes']==[list(c) for c in codes] and r['eligible_codes']==[list(c) for c in eligible]
        neighbors=[set() for _ in eligible]
        for a,b in combinations(range(len(eligible)),2):
            if not confusable(eligible[a],eligible[b],tau):neighbors[a].add(b);neighbors[b].add(a)
            stats['interval_pair_checks']+=1
        assert r['compatibility']==[sorted(ns) for ns in neighbors]
        for name in ['greedy','exact']:
            selection=r[name];assert len(selection)==len(set(selection)) and all(type(v)is int and 0<=v<len(eligible) for v in selection)
            assert all(b in neighbors[a] for a,b in combinations(selection,2))
            assert r[name+'_capacity']==len(selection)
        assert r['greedy']==greedy_oracle(eligible,neighbors)
        assert r['primary_difference']==len(r['exact'])-len(r['greedy'])>=0
        nodes,leaves=check_proof(r['optimality_proof'],set(range(len(eligible))),0,neighbors,len(r['exact']))
        stats['proof_nodes']+=nodes;stats['proof_leaves']+=leaves
        if n<=3:
            optimum,subsets=brute_capacity(neighbors);assert optimum==len(r['exact'])
            stats['brute_worlds']+=1;stats['brute_subsets']+=subsets
        distinct=[c for c in codes if mode=='reversible' or c!=reflected(c)]
        assert r['distinct_control_codes']==[list(c) for c in distinct]
        assert r['distinct_ambiguous_pairs']==[[a,b] for a,b in combinations(range(len(distinct)),2) if confusable(distinct[a],distinct[b],tau)]
        assert r['distinct_self_ambiguities']==[j for j,c in enumerate(distinct) if mode=='directional' and overlap(c,reflected(c),tau)]
        assert r['duplicate_geometry_context']==(n==1 and g!=4)
        stats['worlds']+=1
    requests=json.loads((out/'requests.json').read_text())
    request_grid=list(product((4,6,8),(6,8),('reversible','directional'),range(5),range(1,9)))
    assert len(requests)==len(request_grid)==480
    for r,(g,e,mode,tau,k) in zip(requests,request_grid):
        assert (r['minimum_gap'],r['minimum_end_clearance'],r['mode'],r['tau'],r['requested_types'])==(g,e,mode,tau,k)
        matching=[w for w in rows if (w['minimum_gap'],w['minimum_end_clearance'],w['mode'],w['tau'])==(g,e,mode,tau)]
        for policy in ['exact','greedy']:
            possible=[w['fingers'] for w in matching if w[policy+'_capacity']>=k]
            assert r[policy+'_minimum_fingers']==(min(possible) if possible else None)
    summary=json.loads((out/'summary.json').read_text())
    expected_counts={'worlds':240,'geometry_contexts':24,'positive_differences':sum(r['primary_difference']>0 for r in rows),
                     'ties':sum(r['primary_difference']==0 for r in rows),'negative_differences':sum(r['primary_difference']<0 for r in rows),
                     'sum_capacity_difference':sum(r['primary_difference'] for r in rows),'mean_capacity_difference':float(Fraction(sum(r['primary_difference'] for r in rows),240)),
                     'empty_eligible_worlds':sum(not r['eligible_codes'] for r in rows),
                     'worlds_with_distinct_pair_ambiguities':sum(bool(r['distinct_ambiguous_pairs']) for r in rows),
                     'worlds_with_distinct_self_ambiguities':sum(bool(r['distinct_self_ambiguities']) for r in rows),
                     'request_rows':480,'exact_request_refusals':sum(r['exact_minimum_fingers']is None for r in requests)}
    for key,value in expected_counts.items():assert summary[key]==value,key
    print(json.dumps({'state':'passed','checks':stats,'request_rows':480},indent=2))

if __name__=='__main__':main()
