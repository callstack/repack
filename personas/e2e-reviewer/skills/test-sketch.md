---
id: test-sketch
name: Sketching a missing e2e test
description: Use when the answer is would_help, to sketch the e2e test that would turn red on a wrong edit in this PR.
globs: ['**']
---

1. Read "Test conventions" and the lane's "Adding a test" in
   `agent_context/e2e-oct2026/design.md`. The sketch follows them.
2. **Lane / file**: the lane (`mf2` or `expo`) whose app can run the edited
   lines, and the feature's existing `e2e/<feature>.e2e.ts` when it has one,
   or a new file.
3. **Screen**: what a screen would need to do to make the edited lines run,
   as a change to an existing screen or a new one. When the edited code is a
   plugin the lane does not turn on yet, also name the bundler config change
   that turns it on.
4. **Report rows**: the `<Report>` rows, each as `<name>: <value>` with the
   value a correct build shows.
5. **Asserts**: what the test checks, in order, starting with the lane's
   prologue.
6. **Break once**: one concrete edit to the logic this PR changes that turns
   exactly your new assert red. For a dependency bump, name instead one way
   the new version could misbehave that turns that assert red.

Done when every field is filled and **Break once** names code from the PR's
diff, or for a bump, a behaviour of the bumped package.
