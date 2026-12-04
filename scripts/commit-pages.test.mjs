/* eslint-disable no-magic-numbers -- Indexes into mock calls and fixture bytes. */
/* eslint-disable one-var, sort-vars -- Each test runs, then reads the mocks in order. */
import assert from "node:assert/strict";
import childProcess from "node:child_process";
import { afterEach, test, vi } from "vite-plus/test";
import commitPages from "./commit-pages.mjs";

afterEach(() => {
  vi.restoreAllMocks();
});

/** @type {import("./commit-pages.mjs").CommitGraphql} */
const graphqlImplementation = () =>
  Promise.resolve({
    createCommitOnBranch: {
      commit: { url: "https://example.test/commit/signed", signature: { isValid: true } },
    },
  });

/**
 * @param {string} changes
 * @param {Readonly<Record<string, Buffer>>} files
 */
// eslint-disable-next-line typescript/prefer-readonly-parameter-types -- Buffer fixtures are never mutated, but Buffer has no readonly type.
const setup = (changes, files = {}) => {
  /**
   * @param {string} command
   * @param {readonly string[]} args
   * @param {Readonly<{ cwd: string }>} options
   */
  const gitImplementation = (command, args, options) => {
      assert.equal(command, "git");
      assert.equal(options.cwd, "/release-folder");
      switch (args[0]) {
        case "add": {
          return Buffer.alloc(0);
        }
        case "diff": {
          assert.ok(args.includes("--no-renames"));
          return Buffer.from(changes);
        }
        case "show": {
          return files[args[1].slice(1)];
        }
        case "rev-parse": {
          return Buffer.from("expected-head\n");
        }
        default: {
          throw new Error(`Unexpected git command: ${args.join(" ")}`);
        }
      }
    },
    git = vi
      .spyOn(childProcess, "execFileSync")
      .mockImplementation(
        /** @type {typeof childProcess.execFileSync} */ (
          /** @type {unknown} */ (gitImplementation)
        ),
      ),
    graphql = vi.fn(graphqlImplementation),
    options = {
      github: { graphql },
      core: { info: vi.fn() },
      repository: { owner: "owner", repo: "site" },
      directory: "/release-folder",
      message: "Deploy site\n\nSource commit details",
    };
  return { options, graphql, git };
};

test("publishes staged additions, edits, renames and deletions as one signed commit", async () => {
  const binary = Buffer.from([0, 255, 128, 10]),
    html = Buffer.from("<h1>Updated</h1>"),
    { options, graphql, git } = setup(
      "A\0assets/new font.woff2\0M\0index.html\0D\0assets/old.woff2\0",
      { "assets/new font.woff2": binary, "index.html": html },
    );

  await commitPages(options);

  assert.equal(graphql.mock.calls.length, 1);
  const [query, { input }] = graphql.mock.calls[0];
  assert.match(query, /createCommitOnBranch/u);
  assert.match(query, /signature\s*\{\s*isValid/u);
  assert.deepEqual(input, {
    branch: { repositoryNameWithOwner: "owner/site", branchName: "gh-pages" },
    expectedHeadOid: "expected-head",
    message: { headline: "Deploy site", body: "Source commit details" },
    fileChanges: {
      additions: [
        { path: "assets/new font.woff2", contents: binary.toString("base64") },
        { path: "index.html", contents: html.toString("base64") },
      ],
      deletions: [{ path: "assets/old.woff2" }],
    },
  });
  assert.ok(git.mock.calls.length);
});

test("skips unchanged deployments without calling the API", async () => {
  const { options, graphql } = setup("");
  await commitPages(options);
  assert.equal(graphql.mock.calls.length, 0);
  assert.equal(options.core.info.mock.calls[0][0], "No Pages changes to commit.");
});

test("supports deletion-only preview cleanup", async () => {
  const { options, graphql } = setup("D\0pull/42/index.html\0");
  options.message = "Remove preview for PR-42";
  await commitPages(options);
  const [, { input }] = graphql.mock.calls[0];
  assert.deepEqual(input.fileChanges, {
    additions: [],
    deletions: [{ path: "pull/42/index.html" }],
  });
  assert.deepEqual(input.message, { headline: "Remove preview for PR-42", body: "" });
});

test("propagates API errors instead of falling back to unsigned commits", async () => {
  const { options, graphql } = setup("D\0old.html\0");
  graphql.mockImplementation(() => Promise.reject(new Error("Branch head changed")));
  await assert.rejects(commitPages(options), /Branch head changed/u);
  assert.equal(graphql.mock.calls.length, 1);
});

test("rejects a response without a verified signature", async () => {
  const { options, graphql } = setup("D\0old.html\0");
  graphql.mockImplementation(() =>
    Promise.resolve({
      createCommitOnBranch: {
        // eslint-disable-next-line unicorn/no-null -- The GraphQL API returns null for an unsigned commit.
        commit: { url: "https://example.test/commit/unsigned", signature: null },
      },
    }),
  );
  await assert.rejects(commitPages(options), /did not return a verified Pages commit/u);
});
