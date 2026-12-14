"""Finite coordinate catalogues and exact compatibility packing."""
from itertools import combinations, product


def reverse(code):
    return tuple(-x for x in reversed(code))


def catalogue(n, gap, end):
    result = []
    for code in product((-2, 0, 2), repeat=n):
        if 8 + code[0] < end or 8 - code[-1] < end:
            continue
        if any(8 + b - a < gap for a, b in zip(code, code[1:])):
            continue
        if code <= reverse(code):
            result.append(code)
    return result


def distance(a, b):
    return min(max(abs(x-y) for x, y in zip(a, b)),
               max(abs(x-y) for x, y in zip(a, reverse(b))))


def vertices(mask):
    while mask:
        bit = mask & -mask
        yield bit.bit_length()-1
        mask -= bit


def graph(codes, tau):
    edges = [0] * len(codes)
    for i, j in combinations(range(len(codes)), 2):
        if distance(codes[i], codes[j]) > tau:
            edges[i] |= 1 << j
            edges[j] |= 1 << i
    return edges


def strong_greedy(codes, adjacency):
    if not codes:
        return []
    all_vertices = (1 << len(codes))-1
    best = []
    for seed in range(len(codes)):
        chosen = [seed]
        remaining = adjacency[seed] & all_vertices
        while remaining:
            v = min(vertices(remaining), key=lambda i: (
                -min(distance(codes[i], codes[j]) for j in chosen),
                -(adjacency[i] & remaining).bit_count(), codes[i]))
            chosen.append(v)
            remaining &= adjacency[v]
        chosen.sort()
        if len(chosen) > len(best) or (len(chosen) == len(best) and chosen < best):
            best = chosen
    return best


def coloring(mask, adjacency):
    classes = []
    for v in sorted(vertices(mask), key=lambda i: (-(adjacency[i] & mask).bit_count(), i)):
        for group in classes:
            if all(not (adjacency[v] >> u) & 1 for u in group):
                group.append(v)
                break
        else:
            classes.append([v])
    return classes


def maximum_clique(adjacency, initial):
    best = list(initial)
    searched = 0

    def visit(mask, chosen):
        nonlocal best, searched
        searched += 1
        if len(chosen) + len(coloring(mask, adjacency)) <= len(best):
            return
        if not mask:
            best = sorted(chosen)
            return
        v = min(vertices(mask), key=lambda i: (-(adjacency[i] & mask).bit_count(), i))
        rest = mask & ~(1 << v)
        visit(rest & adjacency[v], chosen + [v])
        visit(rest, chosen)

    visit((1 << len(adjacency))-1, [])
    return best, searched


def upper_bound_proof(adjacency, optimum):
    """A complete subset partition, with proper-coloring bounds at each leaf."""
    def prove(mask, chosen_count):
        classes = coloring(mask, adjacency)
        if chosen_count + len(classes) <= optimum:
            return {'colors': classes}
        assert mask, 'Claimed optimum is too small'
        v = min(vertices(mask), key=lambda i: (-(adjacency[i] & mask).bit_count(), i))
        rest = mask & ~(1 << v)
        return {'vertex': v, 'include': prove(rest & adjacency[v], chosen_count+1),
                'exclude': prove(rest, chosen_count)}
    return prove((1 << len(adjacency))-1, 0)
