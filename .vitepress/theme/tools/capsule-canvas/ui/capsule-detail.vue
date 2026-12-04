<script setup lang="ts">
/* eslint-disable func-style, no-ternary, one-var, sort-vars, no-magic-numbers, max-statements, id-length, unicorn/prefer-global-this -- House style for view helpers. */
// One capsule: its facts, its pieces by category, its gaps, its outfits.
import { computed, inject, ref } from "vue";
import { capsuleCounts, capsuleGaps, gapText } from "../core/checks";
import {
  allPieces,
  capsuleById,
  outfitsOfCapsule,
  piecesOfCapsule,
  type Piece,
} from "../core/model";
import { CATEGORIES } from "../core/taxonomy";
import { CAPSULE_COPY } from "./capsule-copy";
import CapsulePalette from "./capsule-palette.vue";
import CapsulePicker from "./capsule-picker.vue";
import ChallengePanel from "./challenge-panel.vue";
import { BOARD_KEY } from "./keys";
import OutfitCard from "./outfit-card.vue";
import PieceThumb from "./piece-thumb.vue";

const props = defineProps<{ id: string }>();

// Categories shown even when empty: the gap should be visible.
const CORE = new Set(["tops", "bottoms", "shoes"]);

const context = inject(BOARD_KEY),
  board = computed(() => context?.board.value),
  capsule = computed(() => (board.value ? capsuleById(board.value, props.id) : undefined)),
  pieces = computed(() =>
    board.value && capsule.value ? piecesOfCapsule(board.value, capsule.value) : [],
  ),
  groups = computed(() =>
    CATEGORIES.map((category) => ({
      id: category.id,
      label: category.label,
      pieces: pieces.value.filter((piece) => piece.category === category.id),
    })).filter((group) => group.pieces.length > 0 || CORE.has(group.id)),
  ),
  counts = computed(() => (board.value ? capsuleCounts(board.value, props.id) : undefined)),
  gaps = computed(() =>
    board.value ? capsuleGaps(board.value, props.id).map((gap) => gapText(board.value!, gap)) : [],
  ),
  outfits = computed(() => (board.value ? outfitsOfCapsule(board.value, props.id) : [])),
  wardrobe = computed(() => (board.value ? allPieces(board.value) : [])),
  picking = ref(false);

function edit(fields: { name?: string; season?: string; notes?: string }, key: string): void {
  context?.act({ type: "capsule.edit", id: props.id, ...fields }, `capsule:${props.id}:${key}`);
}

function toggle(piece: Piece): void {
  if (!capsule.value) {
    return;
  }
  context?.act(
    capsule.value.pieceIds.includes(piece.id)
      ? { type: "capsule.removePiece", capsuleId: props.id, pieceId: piece.id }
      : { type: "capsule.addPiece", capsuleId: props.id, pieceId: piece.id },
  );
}

function remove(piece: Piece): void {
  context?.act({ type: "capsule.removePiece", capsuleId: props.id, pieceId: piece.id });
}

// Moves a piece past its neighbour in the same category.
function move(piece: Piece, step: -1 | 1): void {
  const ids = capsule.value?.pieceIds ?? [],
    same = pieces.value.filter((entry) => entry.category === piece.category),
    at = same.findIndex((entry) => entry.id === piece.id),
    neighbour = same[at + step];
  if (!neighbour) {
    return;
  }
  context?.act({
    type: "capsule.addPiece",
    capsuleId: props.id,
    pieceId: piece.id,
    index: ids.indexOf(neighbour.id),
  });
}

function removeCapsule(): void {
  if (!capsule.value || !context) {
    return;
  }
  if (window.confirm(CAPSULE_COPY.deleteConfirm(capsule.value.name || CAPSULE_COPY.unnamed))) {
    context.act({ type: "capsule.remove", id: props.id });
    context.go({ section: "capsules" });
  }
}

function newOutfit(): void {
  context?.go({ section: "outfits", id: "new", capsuleId: props.id });
}
</script>

<template>
  <div v-if="context && board && capsule" class="cv-split">
    <section class="cv-view" aria-label="Capsule">
      <button type="button" class="cv-back" @click="context.go({ section: 'capsules' })">
        ← {{ CAPSULE_COPY.back }}
      </button>

      <header class="cv-head cv-head-stack">
        <label class="cv-field">
          <span class="cv-label">{{ CAPSULE_COPY.nameLabel }}</span>
          <input
            class="cv-name-input"
            type="text"
            :value="capsule.name"
            :placeholder="CAPSULE_COPY.namePlaceholder"
            @input="edit({ name: ($event.target as HTMLInputElement).value }, 'name')"
          />
        </label>
        <label class="cv-field">
          <span class="cv-label">{{ CAPSULE_COPY.seasonLabel }}</span>
          <input
            type="text"
            :value="capsule.season"
            :placeholder="CAPSULE_COPY.seasonPlaceholder"
            @input="edit({ season: ($event.target as HTMLInputElement).value }, 'season')"
          />
        </label>
      </header>

      <CapsulePalette :board="board" :capsule-id="id" />

      <dl v-if="counts" class="cv-counts">
        <div>
          <dt class="cv-label">{{ CAPSULE_COPY.counts.pieces }}</dt>
          <dd>{{ counts.pieces }}</dd>
        </div>
        <div>
          <dt class="cv-label">{{ CAPSULE_COPY.counts.toGet }}</dt>
          <dd>{{ counts.toGet }}</dd>
        </div>
        <div>
          <dt class="cv-label">{{ CAPSULE_COPY.counts.outfits }}</dt>
          <dd>{{ counts.outfits }}</dd>
        </div>
        <div>
          <dt class="cv-label">{{ CAPSULE_COPY.counts.combinations }}</dt>
          <dd>{{ counts.combinations }}</dd>
        </div>
      </dl>

      <label class="cv-field">
        <span class="cv-label">{{ CAPSULE_COPY.notes }}</span>
        <textarea
          rows="2"
          :value="capsule.notes"
          :placeholder="CAPSULE_COPY.notesPlaceholder"
          @input="edit({ notes: ($event.target as HTMLTextAreaElement).value }, 'notes')"
        />
      </label>

      <section aria-labelledby="cv-pieces-title">
        <div class="cv-section-head">
          <h3 id="cv-pieces-title" class="cv-subtitle">{{ CAPSULE_COPY.piecesHeading }}</h3>
          <button
            type="button"
            class="cc-button"
            :aria-expanded="picking"
            @click="picking = !picking"
          >
            {{ picking ? CAPSULE_COPY.donePicking : CAPSULE_COPY.addPieces }}
          </button>
        </div>

        <div v-if="picking" class="cv-panel">
          <p class="cv-quiet">{{ CAPSULE_COPY.pickerHint }}</p>
          <CapsulePicker
            id-prefix="cv-add"
            :pieces="wardrobe"
            :selected="capsule.pieceIds"
            @pick="toggle"
          />
        </div>

        <div v-for="group in groups" :key="group.id" class="cv-row" :data-category="group.id">
          <h4 class="cv-label cv-row-label">{{ group.label }}</h4>
          <ul v-if="group.pieces.length > 0" class="cv-pieces">
            <li v-for="(piece, index) in group.pieces" :key="piece.id" class="cv-piece">
              <button
                type="button"
                class="cv-piece-open"
                :aria-label="CAPSULE_COPY.edit(piece.name)"
                @click="context.editPiece(piece.id)"
              >
                <PieceThumb :piece="piece" size="m" label />
              </button>
              <span v-if="piece.status === 'wishlist'" class="cv-mark">{{
                CAPSULE_COPY.toGet
              }}</span>
              <span v-else-if="piece.status === 'retired'" class="cv-mark">{{
                CAPSULE_COPY.retired
              }}</span>
              <span class="cv-piece-tools">
                <button
                  type="button"
                  class="cv-tool"
                  :disabled="index === 0"
                  :aria-label="CAPSULE_COPY.earlier(piece.name)"
                  @click="move(piece, -1)"
                >
                  ←
                </button>
                <button
                  type="button"
                  class="cv-tool"
                  :disabled="index === group.pieces.length - 1"
                  :aria-label="CAPSULE_COPY.later(piece.name)"
                  @click="move(piece, 1)"
                >
                  →
                </button>
                <button
                  type="button"
                  class="cv-tool"
                  :aria-label="CAPSULE_COPY.remove(piece.name)"
                  @click="remove(piece)"
                >
                  ×
                </button>
              </span>
            </li>
          </ul>
          <p v-else class="cv-quiet cv-empty">{{ CAPSULE_COPY.emptyCategory }}</p>
        </div>
      </section>

      <section aria-labelledby="cv-gaps-title">
        <h3 id="cv-gaps-title" class="cv-subtitle">{{ CAPSULE_COPY.gaps }}</h3>
        <ul v-if="gaps.length > 0" class="cv-gaps">
          <li v-for="(text, index) in gaps" :key="index">{{ text }}</li>
        </ul>
        <p v-else class="cv-quiet">{{ CAPSULE_COPY.gapsEmpty }}</p>
      </section>

      <section aria-labelledby="cv-outfits-title">
        <div class="cv-section-head">
          <h3 id="cv-outfits-title" class="cv-subtitle">{{ CAPSULE_COPY.outfitsHeading }}</h3>
          <button type="button" class="cc-button" @click="newOutfit">
            {{ CAPSULE_COPY.newOutfit }}
          </button>
        </div>
        <ul v-if="outfits.length > 0" class="cv-outfit-row">
          <li v-for="outfit in outfits" :key="outfit.id">
            <OutfitCard
              :board="board"
              :outfit="outfit"
              @open="context.go({ section: 'outfits', id: outfit.id })"
            />
          </li>
        </ul>
        <p v-else class="cv-quiet">{{ CAPSULE_COPY.outfitsEmpty }}</p>
      </section>

      <p class="cv-danger">
        <button type="button" class="cv-link-danger" @click="removeCapsule">
          {{ CAPSULE_COPY.delete }}
        </button>
      </p>
    </section>

    <aside class="cv-rail" aria-label="Challenge">
      <ChallengePanel :capsule-id="id" />
    </aside>
  </div>
  <section v-else-if="context" class="cv-view">
    <button type="button" class="cv-back" @click="context.go({ section: 'capsules' })">
      ← {{ CAPSULE_COPY.back }}
    </button>
    <p class="cv-quiet">{{ CAPSULE_COPY.notFound }}</p>
  </section>
</template>
