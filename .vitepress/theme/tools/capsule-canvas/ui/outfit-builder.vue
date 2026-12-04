<script setup lang="ts">
/* eslint-disable func-style, no-ternary, one-var, sort-vars, no-magic-numbers, max-statements, id-length, unicorn/prefer-global-this -- House style for view helpers. */
// Builds or edits one outfit in two steps, Compose then Describe. The form is
// Local: nothing reaches the board until Save, and Save is one command.
import { computed, inject, onBeforeUnmount, onMounted, reactive, ref } from "vue";
import { outfitGaps, gapText } from "../core/checks";
import {
  allPieces,
  capsuleById,
  outfitById,
  piecesOfCapsule,
  type Outfit,
  type OutfitSlot,
  type Piece,
} from "../core/model";
import {
  OCCASIONS,
  OUTFIT_ROLES,
  ROLE_LABELS,
  SEASONS,
  SINGLE_SLOT_ROLES,
  roleForPiece,
  type Occasion,
  type OutfitRole,
  type Season,
} from "../core/taxonomy";
import CapsulePicker from "./capsule-picker.vue";
import ChoiceChips from "./choice-chips.vue";
import { BOARD_KEY } from "./keys";
import OutfitDraftPanel from "./outfit-draft-panel.vue";
import { OUTFIT_COPY } from "./outfit-copy";
import PieceThumb from "./piece-thumb.vue";

const props = defineProps<{ outfitId: string; capsuleId?: string }>();

interface Form {
  name: string;
  capsuleId: string;
  slots: OutfitSlot[];
  stylingFormula: string;
  description: string;
  occasions: Occasion[];
  seasons: Season[];
  source: string;
  status: "draft" | "ready";
  notes: string;
}

const context = inject(BOARD_KEY),
  isNew = props.outfitId === "new",
  existing: Outfit | undefined =
    context && !isNew ? outfitById(context.board.value, props.outfitId) : undefined,
  fromOutfit = (outfit: Outfit): Form => ({
    name: outfit.name,
    capsuleId: outfit.capsuleId ?? "",
    slots: outfit.slots.map((slot) => ({ ...slot })),
    stylingFormula: outfit.stylingFormula,
    description: outfit.description,
    occasions: [...outfit.occasions],
    seasons: [...outfit.seasons],
    source: outfit.source,
    status: outfit.status,
    notes: outfit.notes,
  }),
  blank = (): Form => ({
    name: "",
    capsuleId: props.capsuleId ?? "",
    slots: [],
    stylingFormula: "",
    description: "",
    occasions: [],
    seasons: [],
    source: "",
    status: "draft",
    notes: "",
  }),
  initial = existing ? fromOutfit(existing) : blank(),
  form = reactive<Form>(structuredClone(initial)),
  saved = ref(JSON.stringify(initial)),
  step = ref<1 | 2>(1),
  wholeWardrobe = ref(false),
  dirty = computed(() => JSON.stringify(form) !== saved.value),
  board = computed(() => context?.board.value),
  missing = computed(() => !isNew && !existing),
  capsule = computed(() =>
    board.value && form.capsuleId ? capsuleById(board.value, form.capsuleId) : undefined,
  ),
  pickerPieces = computed<readonly Piece[]>(() => {
    if (!board.value) {
      return [];
    }
    const source =
      capsule.value && !wholeWardrobe.value
        ? piecesOfCapsule(board.value, capsule.value)
        : allPieces(board.value);
    return source.filter((piece) => piece.status !== "retired");
  }),
  pickedIds = computed(() => form.slots.map((slot) => slot.pieceId)),
  slotRows = computed(() =>
    OUTFIT_ROLES.map((role) => ({
      role,
      label: ROLE_LABELS[role],
      pieces: form.slots.flatMap((slot) => {
        const piece = slot.role === role ? board.value?.pieces[slot.pieceId] : undefined;
        return piece ? [piece] : [];
      }),
    })),
  ),
  gaps = computed(() => {
    if (!board.value) {
      return [];
    }
    const id = isNew ? "__unsaved__" : props.outfitId,
      draft: Outfit = { id, ...form, capsuleId: form.capsuleId || undefined },
      temp = {
        ...board.value,
        outfits: [...board.value.outfits.filter((outfit) => outfit.id !== id), draft],
      };
    return outfitGaps(temp, id).map((gap) => gapText(temp, gap));
  });

function place(piece: Piece): void {
  const role: OutfitRole = roleForPiece(piece.category, piece.subcategory);
  if (SINGLE_SLOT_ROLES.includes(role)) {
    form.slots = [...form.slots.filter((slot) => slot.role !== role), { role, pieceId: piece.id }];
  } else if (!form.slots.some((slot) => slot.pieceId === piece.id)) {
    form.slots = [...form.slots, { role, pieceId: piece.id }];
  }
}

function clear(role: OutfitRole, pieceId: string): void {
  form.slots = form.slots.filter((slot) => !(slot.role === role && slot.pieceId === pieceId));
}

function useSlots(slots: readonly OutfitSlot[]): void {
  form.slots = slots.map((slot) => ({ ...slot }));
}

function fromPieces(): void {
  form.stylingFormula = slotRows.value
    .flatMap((row) => row.pieces.map((piece) => piece.name))
    .join(" + ");
}

function leave(): void {
  if (!context) {
    return;
  }
  const to = form.capsuleId || props.capsuleId;
  context.go(to ? { section: "capsules", id: to } : { section: "outfits" });
}

function cancel(): void {
  if (dirty.value && !window.confirm(OUTFIT_COPY.leaveConfirm)) {
    return;
  }
  saved.value = JSON.stringify(form);
  leave();
}

function save(): void {
  if (!context || form.name.trim() === "") {
    return;
  }
  const fields = {
    name: form.name.trim(),
    slots: form.slots.map((slot) => ({ ...slot })),
    stylingFormula: form.stylingFormula,
    description: form.description,
    occasions: [...form.occasions],
    seasons: [...form.seasons],
    source: form.source,
    status: form.status,
    notes: form.notes,
  };
  if (existing) {
    context.act({ type: "outfit.edit", id: existing.id, ...fields, capsuleId: form.capsuleId });
  } else {
    context.act({
      type: "outfit.add",
      id: context.newId(),
      ...fields,
      ...(form.capsuleId ? { capsuleId: form.capsuleId } : {}),
    });
  }
  saved.value = JSON.stringify(form);
  leave();
}

function remove(): void {
  if (!context || !existing) {
    return;
  }
  if (window.confirm(OUTFIT_COPY.deleteConfirm(existing.name || OUTFIT_COPY.unnamed))) {
    saved.value = JSON.stringify(form);
    context.act({ type: "outfit.remove", id: existing.id });
    leave();
  }
}

const warn = (event: BeforeUnloadEvent): void => {
  if (dirty.value) {
    event.preventDefault();
  }
};
onMounted(() => window.addEventListener("beforeunload", warn));
onBeforeUnmount(() => window.removeEventListener("beforeunload", warn));
</script>

<template>
  <section v-if="context && board && !missing" class="cv-view" aria-label="Outfit">
    <button type="button" class="cv-back" @click="cancel">← {{ OUTFIT_COPY.back }}</button>

    <div class="cv-steps" role="group" aria-label="Steps">
      <button type="button" class="cv-tab" :aria-pressed="step === 1" @click="step = 1">
        {{ OUTFIT_COPY.compose }}
      </button>
      <button type="button" class="cv-tab" :aria-pressed="step === 2" @click="step = 2">
        {{ OUTFIT_COPY.describe }}
      </button>
      <span v-if="dirty" class="cv-quiet cv-unsaved" role="status">{{ OUTFIT_COPY.unsaved }}</span>
    </div>

    <div v-show="step === 1" class="cv-compose">
      <div class="cv-slots">
        <h3 class="cv-subtitle">{{ OUTFIT_COPY.slots }}</h3>
        <ul class="cv-slot-list">
          <li
            v-for="row in slotRows"
            :key="row.role"
            class="cv-slot"
            :data-empty="row.pieces.length === 0"
          >
            <span class="cv-label">{{ row.label }}</span>
            <span v-if="row.pieces.length === 0" class="cv-quiet">{{ OUTFIT_COPY.emptySlot }}</span>
            <button
              v-for="piece in row.pieces"
              :key="piece.id"
              type="button"
              class="cv-slot-piece"
              :aria-label="OUTFIT_COPY.clearSlot(row.label, piece.name)"
              @click="clear(row.role, piece.id)"
            >
              <PieceThumb :piece="piece" size="s" label />
              <span class="cv-slot-x" aria-hidden="true">×</span>
            </button>
          </li>
        </ul>

        <OutfitDraftPanel :capsule-id="form.capsuleId || undefined" @use="useSlots" />

        <div v-if="gaps.length > 0" class="cv-gaps-block">
          <h3 class="cv-label">{{ OUTFIT_COPY.gaps }}</h3>
          <ul class="cv-gaps">
            <li v-for="(text, index) in gaps" :key="index">{{ text }}</li>
          </ul>
        </div>
      </div>

      <div class="cv-pick-side">
        <div class="cv-section-head">
          <h3 class="cv-subtitle">{{ OUTFIT_COPY.picker }}</h3>
          <label v-if="capsule" class="cv-check" :title="OUTFIT_COPY.wholeWardrobeHint">
            <input v-model="wholeWardrobe" type="checkbox" />
            {{ OUTFIT_COPY.wholeWardrobe }}
          </label>
        </div>
        <CapsulePicker
          id-prefix="ov-pick"
          :pieces="pickerPieces"
          :selected="pickedIds"
          :empty="capsule && !wholeWardrobe ? OUTFIT_COPY.pickerCapsuleEmpty : undefined"
          @pick="place"
        />
      </div>
    </div>

    <form v-show="step === 2" class="cv-describe" @submit.prevent="save">
      <label class="cv-field">
        <span class="cv-label">{{ OUTFIT_COPY.name }}</span>
        <input v-model="form.name" type="text" :placeholder="OUTFIT_COPY.namePlaceholder" />
      </label>
      <label class="cv-field">
        <span class="cv-label">{{ OUTFIT_COPY.capsule }}</span>
        <select v-model="form.capsuleId">
          <option value="">{{ OUTFIT_COPY.capsuleNone }}</option>
          <option v-for="entry in board.capsules" :key="entry.id" :value="entry.id">
            {{ entry.name }}
          </option>
        </select>
      </label>
      <div class="cv-field">
        <label class="cv-label" for="ov-formula">{{ OUTFIT_COPY.formula }}</label>
        <div class="cv-inline">
          <input
            id="ov-formula"
            v-model="form.stylingFormula"
            type="text"
            :placeholder="OUTFIT_COPY.formulaPlaceholder"
          />
          <button
            type="button"
            class="cc-button"
            :title="OUTFIT_COPY.fromPiecesHint"
            :disabled="form.slots.length === 0"
            @click="fromPieces"
          >
            {{ OUTFIT_COPY.fromPieces }}
          </button>
        </div>
      </div>
      <label class="cv-field">
        <span class="cv-label">{{ OUTFIT_COPY.why }}</span>
        <textarea v-model="form.description" rows="3" :placeholder="OUTFIT_COPY.whyPlaceholder" />
      </label>
      <ChoiceChips
        v-model="form.occasions"
        :label="OUTFIT_COPY.occasions"
        :options="OCCASIONS"
        multiple
      />
      <ChoiceChips
        v-model="form.seasons"
        :label="OUTFIT_COPY.seasons"
        :options="SEASONS"
        multiple
      />
      <label class="cv-field">
        <span class="cv-label">{{ OUTFIT_COPY.source }}</span>
        <input v-model="form.source" type="text" :placeholder="OUTFIT_COPY.sourcePlaceholder" />
      </label>
      <label class="cv-field">
        <span class="cv-label">{{ OUTFIT_COPY.statusLabel }}</span>
        <select v-model="form.status">
          <option value="draft">{{ OUTFIT_COPY.draft }}</option>
          <option value="ready">{{ OUTFIT_COPY.ready }}</option>
        </select>
      </label>
      <label class="cv-field">
        <span class="cv-label">{{ OUTFIT_COPY.notes }}</span>
        <textarea v-model="form.notes" rows="2" />
      </label>
    </form>

    <footer class="cv-actions cv-builder-actions">
      <button v-if="step === 1" type="button" class="cc-button" @click="step = 2">
        {{ OUTFIT_COPY.next }}
      </button>
      <button v-else type="button" class="cc-button" @click="step = 1">
        {{ OUTFIT_COPY.previous }}
      </button>
      <button
        type="button"
        class="cc-button cv-primary"
        :disabled="form.name.trim() === ''"
        @click="save"
      >
        {{ OUTFIT_COPY.save }}
      </button>
      <span v-if="form.name.trim() === ''" class="cv-quiet">{{ OUTFIT_COPY.saveNeedsName }}</span>
      <button type="button" class="cc-button" @click="cancel">{{ OUTFIT_COPY.cancel }}</button>
      <button v-if="existing" type="button" class="cv-link-danger" @click="remove">
        {{ OUTFIT_COPY.delete }}
      </button>
    </footer>
  </section>
  <section v-else-if="context" class="cv-view">
    <button type="button" class="cv-back" @click="context.go({ section: 'outfits' })">
      ← {{ OUTFIT_COPY.back }}
    </button>
    <p class="cv-quiet">{{ OUTFIT_COPY.notFound }}</p>
  </section>
</template>
