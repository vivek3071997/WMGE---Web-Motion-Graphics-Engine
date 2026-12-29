# Installed extensions

This folder holds the extensions installed on this machine. Don't edit it by hand: use the CLI.

```sh
node scripts/extensions.cjs install ../motion-forge-cbe --link   # develop an extension in its own repo
node scripts/extensions.cjs install path/to/extension            # copy a released extension
node scripts/extensions.cjs list
node scripts/extensions.cjs check
node scripts/extensions.cjs uninstall cbe
```

- Each installed extension lives in `extensions/<id>/`. A linked one is a junction/symlink, and uninstalling removes only the link.
- `installed.js` is generated for the studio. `registry.js` (committed) loads the listed scripts when `index.html` opens.
- Everything here except this README, `registry.js` and `.gitignore` is ignored by git.

Each extension builds one subject, and its models need the user's approval from a PNG model sheet before a clip is built (`extensions.cjs preview` / `approve`); see [docs/EXTENSION_GUIDELINES.md](../docs/EXTENSION_GUIDELINES.md). See [docs/EXTENSIONS.md](../docs/EXTENSIONS.md) for the extension API, and [docs/CHARACTER_BUILDER_ENGINE.md](../docs/CHARACTER_BUILDER_ENGINE.md) for the Character Builder Engine plan.
