"""Execute the prospectively frozen 240-world shift-code census once."""
import gzip
import hashlib
from itertools import combinations, product
import json
from pathlib import Path
import time
import traceback
from packing import catalogue, reverse, distance, graph, strong_greedy, maximum_clique, upper_bound_proof

ROOT = Path(__file__).resolve().parent


def main():
    out = ROOT/'results'
    if out.exists():
        raise SystemExit('First results already exist; refusing overwrite.')
    out.mkdir()
    start = time.monotonic()
    try:
        worlds = []
        for n, gap, end, mode, tau in product(range(1,5), (4,6,8), (6,8), ('reversible','directional'), range(5)):
            all_codes = catalogue(n, gap, end)
            eligible = [c for c in all_codes if mode == 'reversible' or max(abs(x-y) for x,y in zip(c,reverse(c))) > tau]
            adjacency = graph(eligible, tau)
            greedy = strong_greedy(eligible, adjacency)
            exact, nodes = maximum_clique(adjacency, greedy)
            assert len(exact) >= len(greedy)
            assert all(adjacency[i] & (1 << j) for i,j in combinations(exact,2))
            proof = upper_bound_proof(adjacency, len(exact))
            distinct = [c for c in all_codes if mode == 'reversible' or c != reverse(c)]
            ambiguous = [[i,j] for i,j in combinations(range(len(distinct)),2) if distance(distinct[i],distinct[j]) <= tau]
            self_ambiguous = [i for i,c in enumerate(distinct) if mode == 'directional' and max(abs(x-y) for x,y in zip(c,reverse(c))) <= tau]
            worlds.append({'id':len(worlds),'fingers':n,'minimum_gap':gap,'minimum_end_clearance':end,'mode':mode,'tau':tau,
                           'canonical_codes':all_codes,'eligible_codes':eligible,'compatibility':[[j for j in range(len(eligible)) if adjacency[i] & (1 << j)] for i in range(len(eligible))],
                           'greedy':greedy,'exact':exact,'exact_capacity':len(exact),'greedy_capacity':len(greedy),'primary_difference':len(exact)-len(greedy),
                           'distinct_control_codes':distinct,'distinct_ambiguous_pairs':ambiguous,'distinct_self_ambiguities':self_ambiguous,
                           'optimality_proof':proof,'solver_nodes':nodes,'duplicate_geometry_context': n == 1 and gap != 4})
        requests = []
        for gap,end,mode,tau,types in product((4,6,8),(6,8),('reversible','directional'),range(5),range(1,9)):
            group=[r for r in worlds if (r['minimum_gap'],r['minimum_end_clearance'],r['mode'],r['tau']) == (gap,end,mode,tau)]
            requests.append({'minimum_gap':gap,'minimum_end_clearance':end,'mode':mode,'tau':tau,'requested_types':types,
                             'exact_minimum_fingers':next((r['fingers'] for r in group if r['exact_capacity']>=types),None),
                             'greedy_minimum_fingers':next((r['fingers'] for r in group if r['greedy_capacity']>=types),None)})
        summary={'worlds':len(worlds),'geometry_contexts':24,'positive_differences':sum(r['primary_difference']>0 for r in worlds),
                 'ties':sum(r['primary_difference']==0 for r in worlds),'negative_differences':sum(r['primary_difference']<0 for r in worlds),
                 'sum_capacity_difference':sum(r['primary_difference'] for r in worlds),'mean_capacity_difference':sum(r['primary_difference'] for r in worlds)/len(worlds),
                 'empty_eligible_worlds':sum(not r['eligible_codes'] for r in worlds),
                 'worlds_with_distinct_pair_ambiguities':sum(bool(r['distinct_ambiguous_pairs']) for r in worlds),
                 'worlds_with_distinct_self_ambiguities':sum(bool(r['distinct_self_ambiguities']) for r in worlds),
                 'request_rows':len(requests),'exact_request_refusals':sum(r['exact_minimum_fingers'] is None for r in requests),
                 'scope':'Complete authored coordinate-intersection proxy; not physical assembly or author-system reproduction'}
        manifest=[]
        for name,body in [('worlds.json.gz',worlds),('requests.json',requests),('summary.json',summary)]:
            raw=(json.dumps(body,sort_keys=True,separators=(',',':'))+'\n').encode()
            (out/name).write_bytes(gzip.compress(raw,mtime=0) if name.endswith('.gz') else raw)
            manifest.append({'file':name,'uncompressed_sha256':hashlib.sha256(raw).hexdigest()})
        (out/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
        (out/'terminal.json').write_text(json.dumps({'state':'completed','worlds':len(worlds),'elapsed_seconds':time.monotonic()-start},indent=2)+'\n')
        print(json.dumps({'state':'completed','worlds':len(worlds),'elapsed_seconds':time.monotonic()-start}),flush=True)
    except BaseException:
        (out/'FIRST_FAILURE.txt').write_text(traceback.format_exc())
        raise

if __name__ == '__main__':
    main()
