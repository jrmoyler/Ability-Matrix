# Portable content

`ability-matrix/foundry-package@1` is a JSON bundle containing 1–69 distinct identifiers, compiler and contract versions, and compiled records. Each record includes graph, definition, genome, mutation and reaction references, reviewed presentation keys, resource policies, balance estimates, host projection, license, author, checksum and compiled state. See [example-package.json](example-package.json).

From the repository root, run this as an ES module.

```js
import { BLUEPRINTS } from './packs/sandbox/src/foundry/content.js'
import { pack, unpack } from './packs/sandbox/src/foundry/package.js'
const data = JSON.stringify(pack(BLUEPRINTS.slice(0, 3)))
const [first, second, third] = unpack(data)
```

The editor reads selected JSON files up to 6 MiB. The canonical package ceiling is 2,097,152 serialized characters. Raw JSON strings passed to unpack must also fit this limit. Invalid types, unsafe keys, namespace collisions within a bundle and altered compiled data are rejected. The runtime only accepts compiler-created objects. Import recalculates each artifact and compares the complete canonical bundle. Users can author different valid graphs. Neither a matching checksum nor a claimed author is a signature. Do not trust imported approval evidence. No archives, executable scripts, asset uploads or catalog writes are supported.
