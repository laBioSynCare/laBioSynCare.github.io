"""Find SSTIM terms by what they mean, and read one in full.

    pip install sstim
    python find_terms.py

Search ranks a term whose name or label matches your words above one whose
definition only mentions them. `explain` takes an IRI, a CURIE, a label or a
notation, and shows the term in every language SSTIM labels it in.
"""

import sstim


def main(**where):
    """`where` goes to search and explain: `release=` pins one, and the tests
    pass `api=` to read a local copy instead of the network."""
    print("Terms about 40 Hz:")
    for match in sstim.search("40 Hz", limit=5, **where):
        print(" ", match)

    print()
    term = sstim.explain("gamma-40", **where)
    print(term)
    return term


if __name__ == "__main__":
    main()
