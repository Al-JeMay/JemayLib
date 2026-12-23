# Changesets

Each file in this folder describes one change and how it bumps the version (patch, minor or major).
Run `npm run changeset` to add one. When changesets reach `main`, the release workflow opens a
"Version Packages" pull request; merging that pull request publishes the new version to npm.
