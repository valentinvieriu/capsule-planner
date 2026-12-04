/* eslint-disable max-statements, no-magic-numbers, prefer-destructuring, unicorn/prefer-export-from, func-style, sort-vars, one-var, no-ternary -- Handlers are hoisted function declarations; state is grouped by role. */
// "Suggest pieces": one ask for one outfit, out of the owned pieces of a
// Capsule (or of the whole wardrobe). The model answers with keys; code keeps
// The real ones (ai/draft-outfit.ts). The suggestion is AI text held in memory
// Only: nothing reaches the board until the person uses it in the builder and
// Saves it.
import { ref } from "vue";
import { outfitFromAnswer, type OutfitDraft, outfitPrompt } from "../ai/draft-outfit";
import type { LiveState } from "../ai/live";
import { catalogue as makeCatalogue } from "../core/catalogue";
import { allPieces, type Board, capsuleById } from "../core/model";
import { AI_COPY } from "./ai-copy";

export type DraftState = "idle" | "running" | "done" | "no-model" | "failed" | "empty";

export const ownedPieceIds = (board: Board, capsuleId?: string): readonly string[] => {
  const capsule = capsuleId === undefined ? undefined : capsuleById(board, capsuleId),
    ids = capsule === undefined ? allPieces(board).map((piece) => piece.id) : capsule.pieceIds;
  return ids.filter((id: string) => board.pieces[id]?.status === "owned");
};

export const useOutfitDraft = (getBoard: () => Board, getCapsuleId: () => string | undefined) => {
  const state = ref<DraftState>("idle"),
    request = ref(""),
    suggestion = ref<OutfitDraft>(),
    mark = ref(""),
    demo = ref(false),
    problem = ref(""),
    live = ref<LiveState>();
  let controller: AbortController | undefined;

  function stop(): void {
    controller?.abort();
  }

  function discard(): void {
    suggestion.value = undefined;
    state.value = "idle";
  }

  async function run(): Promise<void> {
    if (state.value === "running") {
      return;
    }
    const board = getBoard(),
      ids = ownedPieceIds(board, getCapsuleId());
    suggestion.value = undefined;
    problem.value = "";
    live.value = undefined;
    if (ids.length === 0) {
      state.value = "empty";
      return;
    }
    const mine = new AbortController(),
      catalogue = makeCatalogue(board, ids);
    controller = mine;
    state.value = "running";
    try {
      const { askModel, activeModel, isDemoActive } = await import("../ai/ask"),
        chosen = activeModel();
      demo.value = isDemoActive();
      mark.value = demo.value ? AI_COPY.demoMark : AI_COPY.mark(chosen?.model.name ?? "model");
      const answer = await askModel(
        {
          ...outfitPrompt(catalogue, request.value),
          signal: mine.signal,
          scriptKey: "draft-outfit",
        },
        (next: LiveState) => {
          live.value = next;
        },
      );
      suggestion.value = outfitFromAnswer(answer, catalogue, board);
      state.value = "done";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        state.value = "idle";
      } else if (error instanceof Error && error.name === "AskError" && "kind" in error) {
        const { kind } = error as Error & { kind: string };
        state.value = kind === "no-model" || kind === "key" ? "no-model" : "failed";
        problem.value = error.message;
      } else {
        state.value = "failed";
        problem.value = error instanceof Error ? error.message : String(error);
      }
    } finally {
      controller = undefined;
    }
  }

  return { state, request, suggestion, mark, demo, problem, live, run, stop, discard };
};
