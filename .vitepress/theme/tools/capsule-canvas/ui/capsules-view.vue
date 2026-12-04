<script setup lang="ts">
/* eslint-disable func-style, no-ternary, one-var, sort-vars, no-magic-numbers, max-statements, id-length, unicorn/prefer-global-this -- House style for view helpers. */
// The Capsules section: the list of capsules, and one capsule when the route names it.
import { computed, inject, ref } from "vue";
import { capsuleCounts } from "../core/checks";
import { CAPSULE_COPY } from "./capsule-copy";
import CapsuleDetail from "./capsule-detail.vue";
import CapsulePalette from "./capsule-palette.vue";
import { BOARD_KEY } from "./keys";
import "./capsules.css";

const context = inject(BOARD_KEY);

const id = computed(() => {
    const route = context?.route.value;
    return route?.section === "capsules" ? route.id : undefined;
  }),
  capsules = computed(() => context?.board.value.capsules ?? []),
  creating = ref(false),
  name = ref(""),
  season = ref("");

function open(capsuleId: string): void {
  context?.go({ section: "capsules", id: capsuleId });
}

function create(): void {
  if (!context || name.value.trim() === "") {
    return;
  }
  const newId = context.newId();
  context.act({
    type: "capsule.add",
    id: newId,
    name: name.value.trim(),
    season: season.value.trim(),
  });
  name.value = "";
  season.value = "";
  creating.value = false;
  open(newId);
}
</script>

<template>
  <CapsuleDetail v-if="context && id" :id="id" />
  <section v-else-if="context" class="cv-view" aria-labelledby="cv-capsules-title">
    <header class="cv-head">
      <div>
        <h2 id="cv-capsules-title" class="cv-title">{{ CAPSULE_COPY.title }}</h2>
        <p class="cv-lede">{{ CAPSULE_COPY.intro }}</p>
      </div>
      <button v-if="!creating" type="button" class="cc-button" @click="creating = true">
        {{ CAPSULE_COPY.newCapsule }}
      </button>
    </header>

    <form v-if="creating" class="cv-new" @submit.prevent="create" @keydown.esc="creating = false">
      <label class="cv-field">
        <span class="cv-label">{{ CAPSULE_COPY.nameLabel }}</span>
        <input v-model="name" type="text" autofocus :placeholder="CAPSULE_COPY.namePlaceholder" />
      </label>
      <label class="cv-field">
        <span class="cv-label">{{ CAPSULE_COPY.seasonLabel }}</span>
        <input v-model="season" type="text" :placeholder="CAPSULE_COPY.seasonPlaceholder" />
      </label>
      <div class="cv-actions">
        <button type="submit" class="cc-button" :disabled="name.trim() === ''">
          {{ CAPSULE_COPY.create }}
        </button>
        <button type="button" class="cc-button" @click="creating = false">
          {{ CAPSULE_COPY.cancel }}
        </button>
      </div>
    </form>

    <p v-if="capsules.length === 0 && !creating" class="cv-quiet">{{ CAPSULE_COPY.empty }}</p>
    <ul v-else class="cv-cards">
      <li v-for="capsule in capsules" :key="capsule.id">
        <button type="button" class="cv-card" @click="open(capsule.id)">
          <CapsulePalette :board="context.board.value" :capsule-id="capsule.id" thin />
          <span class="cv-card-name">{{ capsule.name || CAPSULE_COPY.unnamed }}</span>
          <span v-if="capsule.season" class="cv-label">{{ capsule.season }}</span>
          <span class="cv-card-facts">
            {{ CAPSULE_COPY.pieces(capsule.pieceIds.length) }} ·
            {{ CAPSULE_COPY.outfits(capsuleCounts(context.board.value, capsule.id).outfits) }}
          </span>
        </button>
      </li>
    </ul>
  </section>
</template>
