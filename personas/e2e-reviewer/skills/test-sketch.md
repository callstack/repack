---
id: test-sketch
name: Sketch a missing e2e test
description: Use this skill when the answer is would_help. It gives the procedure to sketch an e2e test that fails on a wrong change in this PR.
globs: ['**']
---

1. Read "Test conventions" and the "Adding a test" section of the lane in `agent_context/e2e-oct2026/design.md`. Make the sketch agree with them.
2. **Lane / file**: Give the lane (`mf2` or `expo`) whose app can run the changed lines. Give the `e2e/<feature>.e2e.ts` file of the feature. If the feature has no file, give a new file.
3. **Screen**: Tell what a screen must do to make the changed lines run. Use a change to a screen that exists, or a new screen. If the changed code is a plugin that the lane does not use yet, also give a bundler config change. This change adds the plugin.
4. **Report rows**: Give the `<Report>` rows. Write each row as `<name>: <value>`, with the value that a correct build shows.
5. **Asserts**: Give what the test checks, in sequence. Start with the prologue of the lane.
6. **Break once**: Give one specific change to the logic of this PR that makes only your new assert fail. For a dependency update, give one possible error in the new version that makes that assert fail.

The sketch is complete when all fields have a value and **Break once** gives code from the diff of the PR. For a dependency update, **Break once** gives a behavior of the updated package.
