# Last-Line Deduper: fastest Node 22 dedup

[![make.fun bounty](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133)
[![make.fun rank](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/pamahorl99/makefun-lastdedup-20261227-evening/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133)
[![make.fun reward](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/pamahorl99/makefun-lastdedup-20261227-evening/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133)

Reads the one `.in` file in the input directory (`MAKEFUN_INPUT_DIR`, default `/input`), keeps exactly one copy of each distinct line — the copy at its last occurrence, in the order of those last occurrences, byte-exactly — and writes the matching `.out` file to the output directory (`MAKEFUN_OUTPUT_DIR`, default `/output`). One backward pass over the raw bytes hashes each line (base-257 polynomial, injective at three bytes or fewer) into a custom open-addressing table; hash matches are verified byte for byte, and kept lines are compacted in place at the tail of the input buffer, so no line strings are ever allocated.

Run: `node main.ts`
