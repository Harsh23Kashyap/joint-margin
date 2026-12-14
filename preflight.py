"""Non-study toy checks before the frozen scientific execution."""
from itertools import combinations
from packing import maximum_clique, upper_bound_proof

count=0
for n in range(6):
    pairs=list(combinations(range(n),2))
    for pattern in range(1<<len(pairs)):
        adj=[0]*n
        for bit,(i,j) in enumerate(pairs):
            if pattern>>bit&1:adj[i]|=1<<j;adj[j]|=1<<i
        found,_=maximum_clique(adj,[])
        expected=max((mask.bit_count() for mask in range(1<<n) if all(adj[i]>>j&1 for i,j in combinations([k for k in range(n) if mask>>k&1],2))),default=0)
        assert len(found)==expected
        upper_bound_proof(adj,expected)
        count+=1
print('PASS:',count,'arbitrary toy graphs through five vertices; no study outcomes executed.')
