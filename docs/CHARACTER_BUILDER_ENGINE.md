# Character Builder Engine (CBE)

CBE is an extension that adds animated comic-book characters in flexible rubber suits. It lives in its own repository, [CBE — Character Building Engine Extension](https://github.com/vivek3071997/CBE---Character-Building-Engine-Extension), so WMGE stays small for people who don't need characters.

This page explains how CBE fits into WMGE. The CBE repository has the character guide, the design decisions (`docs/PLAN.md`) and the changelog.

## How it works

Characters are 3D bodies posed in Blender and saved as transparent pictures. WMGE only places those pictures on the timeline.

```mermaid
flowchart LR
  subgraph cbe["CBE repository: making a character"]
    source["Character file<br/>JSON"] --> blender["Blender + MPFB<br/>body, suit, poses"]
    blender --> sheet{"Author approves<br/>the draft sheet?"}
    sheet -->|"no"| source
    sheet -->|"yes"| pack["Character pack<br/>WebP frames"]
    pack --> dist["dist/cbe.js"]
  end
  subgraph wmge["WMGE: using a character"]
    install["extensions.cjs install"] --> composer["composer.js"]
    spec["Motion spec<br/>cbe.character"] --> composer
    composer --> project["Project with ordinary<br/>image layers and sound"]
  end
  dist --> install
```

- **Using characters needs only Node.** Blender and MPFB are needed only to make new ones.
- **The compiled project doesn't need CBE.** It contains ordinary image layers and sound cues.

## Use it in a clip

Clone CBE next to WMGE, then run these from the WMGE folder:

```sh
git clone https://github.com/vivek3071997/CBE---Character-Building-Engine-Extension.git ../motion-forge-cbe
node scripts/extensions.cjs install ../motion-forge-cbe --link
node scripts/extensions.cjs preview ../motion-forge-cbe/examples/rooftop.spec.json   # PNG sheets to look at
node scripts/extensions.cjs approve ../motion-forge-cbe/examples/rooftop.spec.json   # only if you like them
node scripts/compose.cjs ../motion-forge-cbe/examples/rooftop.spec.json --video
```

| Component | What it adds |
| --- | --- |
| `cbe.character` | One character performing a list of actions |
| `cbe.duel` | Two characters fighting, with reactions, flashes and sounds timed to each hit |
| `cbe.portrait` | A close-up with changing expressions |

Actions: `idle`, `guard`, `run`, `hover`, `fly`, `punch`, `kick`, `block`, `hit`, `leap` and `land`. Characters: Ace, Juno and Rook. `node scripts/compose.cjs --reference` lists every parameter once CBE is installed.

Each spec carries a character's `look` value, which identifies the exact design that was approved. A changed design gets a new value and needs a new approval.

## Limits

- **At most 96 different character pictures per project**, because WMGE allows 100 assets. Repeating an action costs nothing extra. Split a long fight into several clips.
- **Characters face the directions they were built for.** Ace and Juno face right, and Rook faces left.
- **Original characters only.** Don't copy protected characters, costumes or logos.

## Ideas for WMGE that would help CBE

None of these is needed today. Each would change the scene format, so it needs validation, schema, docs and tests:

1. Short transparent videos as assets, instead of many still pictures.
2. Skipping hidden image layers when drawing a frame.
3. Mirrored image layers, so one set of pictures can face both ways.
