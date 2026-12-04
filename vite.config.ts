import { defineConfig } from "vite-plus";

// Long warning output panics `vp check` on the hook's non-blocking stdout (EAGAIN),
// So write it to a temp file first, then print it and keep the exit code.
const stagedCheck = `vp check --fix "$@" > "$log" 2>&1; status=$?; cat "$log"; rm -f "$log"; exit $status`;

export default defineConfig({
  staged: {
    "*": (files) =>
      `sh -c 'log=$(mktemp); ${stagedCheck}' vp-check ${files.map((file) => JSON.stringify(file)).join(" ")}`,
  },
  lint: {
    categories: {
      correctness: "error",
      suspicious: "warn",
      perf: "warn",
      pedantic: "warn",
      style: "warn",
    },
    rules: {
      "no-console": "warn",
      "sort-keys": "off",
      "sort-imports": "off",
    },
    ignorePatterns: [".vitepress/dist", ".vitepress/cache"],
    options: { typeAware: true, typeCheck: true },
  },
});
