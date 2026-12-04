<script setup lang="ts">
/* eslint-disable func-style, no-ternary, one-var, sort-vars, no-magic-numbers, max-statements, id-length, init-declarations -- Handlers are hoisted function declarations; state is grouped by role. */
// The Capsule Canvas: a small wardrobe app. Three sections, Wardrobe, Capsules,
// And Outfits, chosen by the URL hash. The page renders only on the client, so
// The session can read localStorage and the photo store can open IndexedDB.
import { computed, defineAsyncComponent, onMounted, provide, ref } from "vue";
import type { Command } from "../core/commands";
import { indexedDbPhotoStore, prunePhotos } from "../core/photos";
import CapsuleToolbar from "./capsule-toolbar.vue";
import CapsulesView from "./capsules-view.vue";
import { BOARD_KEY } from "./keys";
import OutfitsView from "./outfits-view.vue";
import PieceEditor from "./piece-editor.vue";
import { useRoute } from "./use-route";
import { useSession } from "./use-session";
import WardrobeView from "./wardrobe-view.vue";
import "./capsule-canvas.css";

const { session, state } = useSession(),
  { route, go } = useRoute(),
  photos = indexedDbPhotoStore(),
  editing = ref(""),
  settingsOpen = ref(false),
  // The AI code loads only when the settings are first opened.
  ModelSettings = defineAsyncComponent(() => import("./model-settings.vue"));

onMounted(() => {
  // Photos no piece points at are dropped once, at the start.
  void prunePhotos(photos, state.value.board).catch(() => 0);
});

provide(BOARD_KEY, {
  board: computed(() => state.value.board),
  act: (command: Command, merge?: string): boolean =>
    session.dispatch(command, merge === undefined ? {} : { merge }),
  newId: (): string => crypto.randomUUID(),
  photos,
  route,
  go,
  editPiece: (id: string): void => {
    editing.value = id;
  },
  openModels: (): void => {
    settingsOpen.value = true;
  },
});
</script>

<template>
  <div class="capsule-canvas cc">
    <CapsuleToolbar
      :session="session"
      :state="state"
      :route="route"
      @models="settingsOpen = true"
      @go="(section) => go({ section })"
    />
    <main class="cc-main">
      <WardrobeView v-if="route.section === 'wardrobe'" />
      <CapsulesView v-else-if="route.section === 'capsules'" />
      <OutfitsView v-else />
    </main>
    <ModelSettings v-if="settingsOpen" :open="settingsOpen" @close="settingsOpen = false" />
    <PieceEditor v-if="editing" :id="editing" @close="editing = ''" />
  </div>
</template>
