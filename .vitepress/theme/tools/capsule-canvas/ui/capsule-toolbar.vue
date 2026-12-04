<script setup lang="ts">
/* eslint-disable func-style, no-ternary, one-var, sort-vars, no-magic-numbers, max-statements, id-length, init-declarations -- Handlers are hoisted function declarations; state is grouped by role. */
// The top of the board: the title, the section tabs, and the board's actions.
import { inject, ref } from "vue";
import { parseExport, remapPhotoIds, serializeExport } from "../core/codec";
import type { Session, SessionState } from "../core/session";
import CanvasIcon from "./canvas-icon.vue";
import { COPY } from "./copy";
import { examplePhotoUrl } from "./example-photo";
import { BOARD_KEY } from "./keys";
import { blobToDataUrl, dataUrlToBlob } from "./photo-utils";
import type { Route } from "./use-route";

const props = defineProps<{ session: Session; state: SessionState; route: Route }>(),
  emit = defineEmits<{ models: []; go: [section: Route["section"]] }>();

const context = inject(BOARD_KEY),
  fileInput = ref<HTMLInputElement>(),
  withPhotos = ref(false),
  problem = ref(""),
  TABS = ["wardrobe", "capsules", "outfits"] as const;

function clear(): void {
  if (window.confirm(COPY.toolbar.clearConfirm)) {
    props.session.clear();
  }
}

async function exportBoard(): Promise<void> {
  const { board } = props.state,
    photos: Record<string, string> = {};
  problem.value = "";
  if (withPhotos.value && context) {
    for (const piece of Object.values(board.pieces)) {
      // Bundled images are served by the site, so the file does not carry them.
      if (
        piece.photoId === undefined ||
        piece.photoId === "" ||
        examplePhotoUrl(piece.photoId) !== undefined
      ) {
        continue;
      }
      try {
        const blob = await context.photos.get(piece.photoId);
        if (blob) {
          photos[piece.photoId] = await blobToDataUrl(blob);
        }
      } catch {
        problem.value = COPY.toolbar.exportFailed;
      }
    }
  }
  const blob = new Blob([serializeExport(board, withPhotos.value ? photos : undefined)], {
      type: "application/json",
    }),
    link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "capsule-board.json";
  link.click();
  URL.revokeObjectURL(link.href);
}

async function importBoard(event: Event): Promise<void> {
  const input = event.target;
  if (!(input instanceof HTMLInputElement) || !input.files?.[0]) {
    return;
  }
  const text = await input.files[0].text(),
    parsed = parseExport(text);
  input.value = "";
  if (!parsed) {
    problem.value = COPY.toolbar.importFailed;
    return;
  }
  // The photo store gives each stored photo a new id, so the pieces follow it.
  const renamed: Record<string, string> = {};
  for (const [id, url] of Object.entries(parsed.photos ?? {})) {
    const blob = dataUrlToBlob(url);
    if (blob && context) {
      renamed[id] = await context.photos.put(blob);
    }
  }
  const board = remapPhotoIds(
      parsed.board,
      renamed,
      (photoId) => examplePhotoUrl(photoId) !== undefined,
    ),
    loaded = props.session.importBoard(serializeExport(board));
  problem.value = loaded ? "" : COPY.toolbar.importFailed;
}
</script>

<template>
  <header class="cc-top">
    <div class="cc-top-row">
      <h1 class="cc-title">{{ COPY.title }}</h1>
      <nav class="cc-tabs" :aria-label="COPY.tabs.label">
        <button
          v-for="tab in TABS"
          :key="tab"
          type="button"
          class="cc-tab"
          :aria-current="route.section === tab ? 'page' : undefined"
          @click="emit('go', tab)"
        >
          {{ COPY.tabs[tab] }}
        </button>
      </nav>
    </div>
    <div class="cc-actions" role="toolbar" :aria-label="COPY.title">
      <button
        type="button"
        class="cc-button"
        :title="COPY.toolbar.demoHint"
        @click="session.startDemo()"
      >
        <CanvasIcon name="example" /> {{ COPY.toolbar.demo }}
      </button>
      <button type="button" class="cc-button" :title="COPY.toolbar.clearHint" @click="clear">
        <CanvasIcon name="remove" /> {{ COPY.toolbar.clear }}
      </button>
      <span class="cc-export">
        <button
          type="button"
          class="cc-button"
          :title="COPY.toolbar.exportHint"
          @click="exportBoard"
        >
          <CanvasIcon name="save" /> {{ COPY.toolbar.export }}
        </button>
        <label class="cc-check">
          <input v-model="withPhotos" type="checkbox" />
          {{ COPY.toolbar.withPhotos }}
        </label>
      </span>
      <button
        type="button"
        class="cc-button"
        :title="COPY.toolbar.importHint"
        @click="fileInput?.click()"
      >
        <CanvasIcon name="open" /> {{ COPY.toolbar.import }}
      </button>
      <input
        ref="fileInput"
        class="cc-visually-hidden"
        type="file"
        accept="application/json,.json"
        tabindex="-1"
        aria-hidden="true"
        @change="importBoard"
      />
      <button type="button" class="cc-button" :disabled="!state.canUndo" @click="session.undo()">
        <CanvasIcon name="undo" /> {{ COPY.toolbar.undo }}
      </button>
      <button type="button" class="cc-button" :disabled="!state.canRedo" @click="session.redo()">
        <CanvasIcon name="redo" /> {{ COPY.toolbar.redo }}
      </button>
      <button
        type="button"
        class="cc-button"
        :title="COPY.toolbar.modelsHint"
        @click="emit('models')"
      >
        <CanvasIcon name="model" /> {{ COPY.toolbar.models }}
      </button>
    </div>
    <p v-if="problem" class="cc-problem" role="alert">{{ problem }}</p>
    <p v-if="!state.saved" class="cc-problem" role="status">{{ COPY.toolbar.notSaved }}</p>
  </header>
</template>
