/* eslint-disable no-ternary -- House style for small pure helpers: ternaries for choices. */
import { withBase } from "vitepress";
import { examplePhotoPieceId } from "../core/example";

export const examplePhotoUrl = (photoId: string | undefined): string | undefined => {
  const pieceId = photoId === undefined ? undefined : examplePhotoPieceId(photoId);
  return pieceId === undefined ? undefined : withBase(`/everyday/${pieceId}.webp`);
};
