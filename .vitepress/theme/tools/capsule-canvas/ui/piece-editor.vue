<script setup lang="ts">
/* eslint-disable func-style, no-ternary, one-var, sort-vars, no-magic-numbers, max-statements, id-length, init-declarations -- Handlers are hoisted function declarations; state is grouped by role. */
// The piece editor: a panel over the right side of the board, as a modal
// Dialog (Esc closes it, focus stays inside it, and returns to the page).
// Typing is merged into one undo step for each field while it has the focus.
import { computed, inject, nextTick, onMounted, ref, toRef } from "vue";
import { PIECE_STATUSES, type PieceStatus } from "../core/model";
import {
  CATEGORIES,
  COLOURS,
  OCCASIONS,
  SEASONS,
  isCategory,
  isColour,
  isOccasion,
  isSeason,
  subcategoriesOf,
  swatchOf,
} from "../core/taxonomy";
import ChoiceChips from "./choice-chips.vue";
import { COPY } from "./copy";
import { BOARD_KEY } from "./keys";
import { resizePhoto } from "./photo-utils";
import PieceThumb from "./piece-thumb.vue";

const props = defineProps<{ id: string }>(),
  emit = defineEmits<{ close: [] }>();

const context = inject(BOARD_KEY),
  dialog = ref<HTMLDialogElement>(),
  nameField = ref<HTMLInputElement>(),
  photoInput = ref<HTMLInputElement>(),
  piece = computed(() => context?.board.value.pieces[props.id]),
  capsules = computed(() => context?.board.value.capsules ?? []),
  outfits = computed(
    () =>
      context?.board.value.outfits.filter((outfit) =>
        outfit.slots.some((slot) => slot.pieceId === props.id),
      ) ?? [],
  ),
  subcategories = computed(() => (piece.value ? subcategoriesOf(piece.value.category) : [])),
  colourIds = COLOURS.map((colour) => colour.id),
  photoId = toRef(() => piece.value?.photoId);

onMounted(async () => {
  dialog.value?.showModal();
  await nextTick();
  nameField.value?.focus();
});

function edit(fields: Record<string, unknown>, merge?: string): void {
  context?.act({ type: "piece.edit", id: props.id, ...fields }, merge);
}

function text(field: "name" | "description" | "notes", event: Event): void {
  if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
    edit({ [field]: event.target.value }, `${props.id}:${field}`);
  }
}

function category(event: Event): void {
  const value = event.target instanceof HTMLSelectElement ? event.target.value : "";
  if (isCategory(value) && piece.value) {
    edit({
      category: value,
      subcategory: subcategoriesOf(value).includes(piece.value.subcategory)
        ? piece.value.subcategory
        : "",
    });
  }
}

function subcategory(event: Event): void {
  if (event.target instanceof HTMLSelectElement) {
    edit({ subcategory: event.target.value });
  }
}

function colour(value: readonly string[]): void {
  const [first = ""] = value;
  edit({ colour: isColour(first) ? first : "" });
}

function swatch(event: Event): void {
  if (event.target instanceof HTMLInputElement) {
    edit({ swatch: event.target.value }, `${props.id}:swatch`);
  }
}

function seasons(value: readonly string[]): void {
  edit({ seasons: SEASONS.filter((season) => value.includes(season) && isSeason(season)) });
}

function occasions(value: readonly string[]): void {
  edit({ occasions: OCCASIONS.filter((entry) => value.includes(entry) && isOccasion(entry)) });
}

function status(value: PieceStatus): void {
  edit({ status: value });
}

async function setPhoto(event: Event): Promise<void> {
  const file = event.target instanceof HTMLInputElement ? event.target.files?.[0] : undefined;
  if (!file || !context) {
    return;
  }
  try {
    edit({ photoId: await context.photos.put(await resizePhoto(file)) });
  } catch {
    // Not an image: the piece keeps its photo.
  }
  if (photoInput.value) {
    photoInput.value.value = "";
  }
}

function inCapsule(capsuleId: string): boolean {
  return (
    capsules.value.find((capsule) => capsule.id === capsuleId)?.pieceIds.includes(props.id) ?? false
  );
}

function toggleCapsule(capsuleId: string, checked: boolean): void {
  context?.act(
    checked
      ? { type: "capsule.addPiece", capsuleId, pieceId: props.id }
      : { type: "capsule.removePiece", capsuleId, pieceId: props.id },
  );
}

function openOutfit(id: string): void {
  emit("close");
  context?.go({ section: "outfits", id });
}

function remove(): void {
  if (piece.value && window.confirm(COPY.editor.removeConfirm(piece.value.name))) {
    context?.act({ type: "piece.remove", id: props.id });
    emit("close");
  }
}
</script>

<template>
  <dialog
    ref="dialog"
    class="cc-editor"
    aria-labelledby="cc-editor-title"
    @close="emit('close')"
    @click.self="dialog?.close()"
  >
    <div v-if="piece" class="cc-editor-body">
      <div class="cc-editor-head">
        <h2 id="cc-editor-title" class="cc-editor-title">{{ COPY.editor.title }}</h2>
        <button
          type="button"
          class="cc-icon-button"
          :aria-label="COPY.editor.close"
          @click="dialog?.close()"
        >
          ×
        </button>
      </div>

      <div class="cc-editor-photo">
        <PieceThumb :piece="piece" size="l" />
        <div class="cc-form-actions">
          <button type="button" class="cc-button" @click="photoInput?.click()">
            {{ photoId ? COPY.editor.replacePhoto : COPY.editor.addPhoto }}
          </button>
          <button v-if="photoId" type="button" class="cc-button" @click="edit({ photoId: '' })">
            {{ COPY.editor.removePhoto }}
          </button>
          <input
            ref="photoInput"
            class="cc-visually-hidden"
            type="file"
            accept="image/*"
            tabindex="-1"
            :aria-label="COPY.editor.photo"
            @change="setPhoto"
          />
        </div>
      </div>

      <label class="cc-field">
        <span class="cc-label">{{ COPY.editor.name }}</span>
        <input
          ref="nameField"
          class="cc-input"
          type="text"
          autocomplete="off"
          :value="piece.name"
          @input="text('name', $event)"
        />
      </label>

      <div class="cc-field-pair">
        <label class="cc-field">
          <span class="cc-label">{{ COPY.editor.category }}</span>
          <select class="cc-input" :value="piece.category" @change="category">
            <option v-for="entry in CATEGORIES" :key="entry.id" :value="entry.id">
              {{ entry.label }}
            </option>
          </select>
        </label>
        <label class="cc-field">
          <span class="cc-label">{{ COPY.editor.subcategory }}</span>
          <select class="cc-input" :value="piece.subcategory" @change="subcategory">
            <option value="">{{ COPY.photos.none }}</option>
            <option v-for="sub in subcategories" :key="sub" :value="sub">{{ sub }}</option>
          </select>
        </label>
      </div>

      <div class="cc-field">
        <span class="cc-label">{{ COPY.editor.colour }}</span>
        <ChoiceChips
          :label="COPY.editor.colour"
          :options="colourIds"
          :model-value="piece.colour === '' ? [] : [piece.colour]"
          @update:model-value="colour"
        >
          <template #default="{ option }">
            <span
              class="cc-swatch"
              :style="{ background: swatchOf(isColour(option) ? option : '') }"
            ></span>
            {{ option }}
          </template>
        </ChoiceChips>
        <div class="cc-swatch-row">
          <label class="cc-check">
            <span>{{ COPY.editor.swatch }}</span>
            <input
              class="cc-colour"
              type="color"
              :value="piece.swatch ?? swatchOf(piece.colour) ?? '#888888'"
              @input="swatch"
            />
          </label>
          <button v-if="piece.swatch" type="button" class="cc-button" @click="edit({ swatch: '' })">
            {{ COPY.editor.clearSwatch }}
          </button>
          <span v-else class="cc-hint">{{ COPY.editor.swatchHint }}</span>
        </div>
      </div>

      <div class="cc-field">
        <span class="cc-label">{{ COPY.editor.seasons }}</span>
        <ChoiceChips
          :label="COPY.editor.seasons"
          :options="SEASONS"
          :model-value="piece.seasons"
          multiple
          @update:model-value="seasons"
        />
      </div>

      <div class="cc-field">
        <span class="cc-label">{{ COPY.editor.occasions }}</span>
        <ChoiceChips
          :label="COPY.editor.occasions"
          :options="OCCASIONS"
          :model-value="piece.occasions"
          multiple
          @update:model-value="occasions"
        />
      </div>

      <div class="cc-field">
        <span class="cc-label">{{ COPY.editor.status }}</span>
        <ChoiceChips
          :label="COPY.editor.status"
          :options="PIECE_STATUSES.map((entry) => COPY.editor.statuses[entry])"
          :model-value="[COPY.editor.statuses[piece.status]]"
          @update:model-value="
            (value) => {
              const next = PIECE_STATUSES.find((entry) => COPY.editor.statuses[entry] === value[0]);
              if (next) status(next);
            }
          "
        />
      </div>

      <label class="cc-field">
        <span class="cc-label">{{ COPY.editor.description }}</span>
        <textarea
          class="cc-input"
          rows="2"
          :placeholder="COPY.editor.descriptionPlaceholder"
          :value="piece.description"
          @input="text('description', $event)"
        ></textarea>
      </label>

      <label class="cc-field">
        <span class="cc-label">{{ COPY.editor.notes }}</span>
        <textarea
          class="cc-input"
          rows="3"
          :placeholder="COPY.editor.notesPlaceholder"
          :value="piece.notes"
          @input="text('notes', $event)"
        ></textarea>
      </label>

      <fieldset class="cc-field cc-fieldset">
        <legend class="cc-label">{{ COPY.editor.capsules }}</legend>
        <p v-if="capsules.length === 0" class="cc-hint">{{ COPY.editor.noCapsules }}</p>
        <label v-for="capsule in capsules" :key="capsule.id" class="cc-check">
          <input
            type="checkbox"
            :checked="inCapsule(capsule.id)"
            @change="toggleCapsule(capsule.id, ($event.target as HTMLInputElement).checked)"
          />
          {{ capsule.name }}
        </label>
      </fieldset>

      <div class="cc-field">
        <span class="cc-label">{{ COPY.editor.outfits }}</span>
        <p v-if="outfits.length === 0" class="cc-hint">{{ COPY.editor.noOutfits }}</p>
        <ul class="cc-links">
          <li v-for="outfit in outfits" :key="outfit.id">
            <button type="button" class="cc-link" @click="openOutfit(outfit.id)">
              {{ outfit.name }}
            </button>
          </li>
        </ul>
      </div>

      <div class="cc-form-actions cc-editor-foot">
        <button type="button" class="cc-button cc-primary" @click="dialog?.close()">
          {{ COPY.editor.done }}
        </button>
        <button type="button" class="cc-button cc-danger" @click="remove">
          {{ COPY.editor.remove }}
        </button>
      </div>
    </div>
  </dialog>
</template>
