/* eslint-disable no-magic-numbers -- Indexes walk git's NUL-separated status and path pairs. */
/* eslint-disable one-var, sort-vars -- Declarations follow the order git output is read and the commit is built. */
import childProcess from "node:child_process";

/**
 * @typedef {Readonly<{
 *   branch: Readonly<{ repositoryNameWithOwner: string, branchName: string }>,
 *   expectedHeadOid: string,
 *   message: Readonly<{ headline: string, body: string }>,
 *   fileChanges: Readonly<{
 *     additions: readonly Readonly<{ path: string, contents: string }>[],
 *     deletions: readonly Readonly<{ path: string }>[]
 *   }>
 * }>} CommitInput
 * @typedef {Readonly<{
 *   createCommitOnBranch: Readonly<{
 *     commit: Readonly<{ url: string, signature: Readonly<{ isValid: boolean }> | null }>
 *   }>
 * }>} CommitResult
 * @typedef {(query: string, variables: Readonly<{ input: CommitInput }>) => Promise<CommitResult>} CommitGraphql
 * @typedef {(...args: readonly string[]) => Buffer} Git
 * @typedef {Readonly<{
 *   github: Readonly<{ graphql: CommitGraphql }>,
 *   core: Readonly<{ info: (message: string) => void }>,
 *   repository: Readonly<{ owner: string, repo: string }>,
 *   directory: string,
 *   message: string
 * }>} CommitPagesOptions
 */

const MAX_GIT_OUTPUT_BYTES = 104_857_600,
  COMMIT_PAGES_MUTATION = `mutation CommitPages($input: CreateCommitOnBranchInput!) {
    createCommitOnBranch(input: $input) {
      commit {
        url
        signature {
          isValid
        }
      }
    }
  }`;

/** @param {Git} git */
const getFileChanges = (git) => {
  const changes = git("diff", "--cached", "--name-status", "--no-renames", "-z")
      .toString("utf8")
      .split("\0")
      .slice(0, -1),
    additions = [],
    deletions = [];
  for (let index = 0; index < changes.length; index += 2) {
    const status = changes[index],
      path = changes[index + 1];
    if (status === "D") {
      deletions.push({ path });
    } else {
      additions.push({ path, contents: git("show", `:${path}`).toString("base64") });
    }
  }
  return { additions, deletions };
};

/** @param {CommitPagesOptions} options */
export default async function commitPages({ github, core, repository, directory, message }) {
  /** @type {Git} */
  const git = (...args) =>
    childProcess.execFileSync("git", args, {
      cwd: directory,
      maxBuffer: MAX_GIT_OUTPUT_BYTES,
    });

  git("add", "--all");
  const fileChanges = getFileChanges(git);
  if (fileChanges.additions.length === 0 && fileChanges.deletions.length === 0) {
    core.info("No Pages changes to commit.");
    return;
  }

  const [headline, ...body] = message.split(/\r?\n/u),
    { createCommitOnBranch } = await github.graphql(COMMIT_PAGES_MUTATION, {
      input: {
        branch: {
          repositoryNameWithOwner: `${repository.owner}/${repository.repo}`,
          branchName: "gh-pages",
        },
        expectedHeadOid: git("rev-parse", "HEAD").toString("utf8").trim(),
        message: { headline, body: body.join("\n").trim() },
        fileChanges,
      },
    });

  if (createCommitOnBranch.commit.signature?.isValid !== true) {
    throw new Error(
      "GitHub did not return a verified Pages commit. Check web commit signing for the workflow token.",
    );
  }
  core.info(`Created verified Pages commit: ${createCommitOnBranch.commit.url}`);
}
