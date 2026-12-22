# stuff-by-toby design systems

One pnpm workspace for design systems, each in its own folder with its libraries, Storybooks, example pages and tests. All packages are published under the `@stuff-by-toby` scope, and every package name starts with the name of its design system.

| Folder | Design system |
| --- | --- |
| [`neo/`](neo/README.md) | **neo**: neomorphism for everything attached to the page, liquid glass for everything that floats above it. Web components, with React and Angular versions generated from them. |

## Work on it

Needs Node 24 and pnpm 10.

```sh
pnpm install
pnpm build           # every package, Storybook and example page in the workspace
pnpm test            # every test suite; run "pnpm build" first and "pnpm exec playwright install" once
```

Commands for one design system start with its name, such as `pnpm neo:storybook`. They are listed in its README.

## Release

Showcase and Storybooks: https://goto225.github.io/ui-components/

Push a version tag to release:

```sh
git tag v0.1.0-alpha.2
git push origin v0.1.0-alpha.2
```

The workflow in `.github/workflows/pages.yml` then:

- puts the version from the tag into the packages;
- builds everything and runs the Chromium tests;
- puts the showcase and both Storybooks on GitHub Pages;
- makes a GitHub release with the packages attached.

A tag with a hyphen, such as `-alpha.2`, makes a prerelease. Running the workflow by hand updates the pages without making a release.

## Add a design system

1. Give it a short name and a folder of that name, such as `news/`.
2. Name its packages `@stuff-by-toby/<name>-tokens`, `@stuff-by-toby/<name>-elements` and so on, and add `<name>/*` to `pnpm-workspace.yaml`.
3. Add its commands to the root `package.json` as `<name>:build`, `<name>:test` and so on, and add its test command to `test`.
4. Shared versions of dependencies belong in the catalog in `pnpm-workspace.yaml`. Shared compiler settings are in `tsconfig.base.json`.
