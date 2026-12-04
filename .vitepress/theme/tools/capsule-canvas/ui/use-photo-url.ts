// Bundled demo images use their public URLs. Uploaded photos use object URLs
// That are revoked when the photo changes or the component unmounts.
import { computed, type ComputedRef, inject, onBeforeUnmount, ref, watch, type Ref } from "vue";
import { examplePhotoUrl } from "./example-photo";
import { BOARD_KEY } from "./keys";

export const usePhotoUrl = (
  photoId: Readonly<Ref<string | undefined>>,
): ComputedRef<string | undefined> => {
  // eslint-disable-next-line unicorn/no-useless-undefined -- Learn renders thumbnails without a board provider.
  const context = inject(BOARD_KEY, undefined),
    example = computed(() => examplePhotoUrl(photoId.value)),
    url = ref<string>(),
    release = (): void => {
      if (url.value !== undefined) {
        URL.revokeObjectURL(url.value);
        url.value = undefined;
      }
    };
  let token = 0;
  watch(
    photoId,
    async (id) => {
      token += 1;
      const mine = token;
      release();
      if (id === undefined || id === "" || example.value !== undefined || context === undefined) {
        return;
      }
      const blob = await context.photos.get(id).catch(() => {});
      if (mine !== token || blob === undefined) {
        return;
      }
      url.value = URL.createObjectURL(blob);
    },
    { immediate: true },
  );
  onBeforeUnmount(() => {
    token += 1;
    release();
  });
  return computed(() => example.value ?? url.value);
};
