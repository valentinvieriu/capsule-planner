/* eslint-disable no-ternary, one-var, sort-vars, max-statements, no-magic-numbers, max-params, unicorn/no-null, unicorn/no-array-callback-reference, unicorn/no-useless-undefined, unicorn/max-nested-calls, typescript/strict-boolean-expressions, typescript/switch-exhaustiveness-check, eslint/no-promise-executor-return -- The house style for small pure helpers: ternaries for choices, one declaration list for a module. */
// Photos live outside the board, in this browser, keyed by `Piece.photoId`.
// The board stays small JSON; the images stay on the person's machine.

import type { Board } from "./model";

export interface PhotoStore {
  // Keeps the image and returns its new id.
  readonly put: (blob: Blob) => Promise<string>;
  readonly get: (id: string) => Promise<Blob | undefined>;
  readonly remove: (id: string) => Promise<void>;
  readonly ids: () => Promise<readonly string[]>;
}

// For tests: the same API, kept in memory.
export const memoryPhotoStore = (): PhotoStore => {
  const photos = new Map<string, Blob>();
  let counter = 0;
  return {
    put(blob: Blob): Promise<string> {
      counter += 1;
      const id = `photo-${counter}`;
      photos.set(id, blob);
      return Promise.resolve(id);
    },
    get: (id: string) => Promise.resolve(photos.get(id)),
    remove(id: string): Promise<void> {
      photos.delete(id);
      return Promise.resolve();
    },
    ids: () => Promise.resolve([...photos.keys()]),
  };
};

const STORE = "photos";

// The browser's IndexedDB, with no library: one object store of blobs. The database keeps the
// Site's earlier name, so photos saved before the rename are still found.
export const indexedDbPhotoStore = (dbName = "capsule-planner"): PhotoStore => {
  let opened: Promise<IDBDatabase> | undefined = undefined;
  const open = (): Promise<IDBDatabase> => {
      opened ??= new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open(dbName, 1);
        request.addEventListener("upgradeneeded", () => request.result.createObjectStore(STORE));
        request.addEventListener("success", () => {
          resolve(request.result);
        });
        request.addEventListener("error", () => {
          reject(request.error);
        });
      });
      return opened;
    },
    // Runs one request on the store and resolves with its result.
    run = async <Result>(
      mode: IDBTransactionMode,
      make: (store: IDBObjectStore) => IDBRequest<Result>,
    ): Promise<Result> => {
      const db = await open();
      return new Promise<Result>((resolve, reject) => {
        const request = make(db.transaction(STORE, mode).objectStore(STORE));
        request.addEventListener("success", () => {
          resolve(request.result);
        });
        request.addEventListener("error", () => {
          reject(request.error);
        });
      });
    };
  return {
    async put(blob: Blob): Promise<string> {
      const id = crypto.randomUUID();
      await run("readwrite", (store) => store.put(blob, id));
      return id;
    },
    async get(id: string): Promise<Blob | undefined> {
      const found: unknown = await run("readonly", (store) => store.get(id));
      return found instanceof Blob ? found : undefined;
    },
    async remove(id: string): Promise<void> {
      await run("readwrite", (store) => store.delete(id));
    },
    async ids(): Promise<readonly string[]> {
      const keys = await run("readonly", (store) => store.getAllKeys());
      return keys.filter((key): key is string => typeof key === "string");
    },
  };
};

// Removes the photos no piece of the board points at; returns how many.
export const prunePhotos = async (store: PhotoStore, board: Board): Promise<number> => {
  const used = new Set(
      Object.values(board.pieces).flatMap((piece) => (piece.photoId ? [piece.photoId] : [])),
    ),
    stale = (await store.ids()).filter((id: string) => !used.has(id));
  await Promise.all(stale.map((id: string) => store.remove(id)));
  return stale.length;
};
