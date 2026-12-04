// An object URL for a photo in the photo store; revoked when the photo
// Changes and when the component goes.
import { inject, onBeforeUnmount, ref, watch, type Ref } from "vue";
import { BOARD_KEY } from "./keys";

export const usePhotoUrl = (photoId: Ref<string | undefined>): Ref<string | undefined> => {
  const context = inject(BOARD_KEY),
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
      if (id === undefined || id === "" || context === undefined) {
        return;
      }
      const blob = await context.photos.get(id);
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
  return url;
};
