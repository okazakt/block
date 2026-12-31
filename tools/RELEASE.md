PairWords release checklist

Publish each tested change to dev/test1 immediately without asking for a separate preview release request. Keep production unchanged until the user explicitly requests production release of that tested build.

1. Increment the version for every preview, even when production skips versions. Set matching new versions in index.html and sw.js before testing. Commit the source and run all test*.mjs files. Never stage untracked vocabulary files.
2. Fetch gh-pages and create a separate clean worktree at that commit. From the source checkout run python3 tools/stage-test1.py PAGES_PATH. Commit only dev/test1 there and push to gh-pages. Check the Pages job and record the internal TEST-ID from the staging output. The visible .t suffix identifies the candidate version only.
3. Wait for explicit production approval. Fetch the current gh-pages again. From the reviewed source commit run python3 tools/stage-test1.py PAGES_PATH --verify TEST-ID. Stop on any mismatch. Do not edit the source after verification.
4. Merge the verified source commit into the Pages checkout, retaining dev/test1. Check that git diff SOURCE_COMMIT HEAD -- . ':(exclude)dev/test1' is empty and that the merge left dev/test1 unchanged. Verify the production version increased. Push the source commit to main and the merged commit to gh-pages without force. Verify deployment.
