# Immutable framework context for offline regression

These two files are byte-for-byte copies of public context dependencies from
SSTIM repository commit 8b6b218d5494d0db248c112c3aaf78925a436146 (tag v0.21.0).
They are not part of the SSTIM release closure, a second canonical record,
or a product fixture. They permit a synthetic implementation to exercise
real framework-scoped vocabulary without a Git checkout or network.

| File | Source path at pinned commit | SHA-256 |
| --- | --- | --- |
| bsc.ttl | static/ontology/instances/frameworks/bsc.ttl | e21313bc6f2da60c61f915429c06c27e806a0889965380e1f69729babee8fa98 |
| bsc-vocab.ttl | static/ontology/frameworks/bsc/bsc-vocab.ttl | fae64fce4996b1aa25fdfad9c8c9414e043121c4bf9bdf92f43ffa3967a9eeb9 |

The original source license and attribution are preserved in the files
(CC BY 4.0). Do not update these copies with current development files;
a later release regression should use a separately named, pinned context.
The test verifies both hashes before parsing them.
