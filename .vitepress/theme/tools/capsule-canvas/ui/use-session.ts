/* eslint-disable no-ternary -- A ref holds the session's state. */
// The Vue side of the session: one session for the page, its state as a ref.
import { onBeforeUnmount, shallowRef, type ShallowRef } from "vue";
import { createSession, type Session, type SessionState } from "../core/session";
import { browserStorage, createBoardStorage } from "../core/storage";

export interface UseSession {
  readonly session: Session;
  readonly state: ShallowRef<SessionState>;
}

export const useSession = (): UseSession => {
  const session = createSession({ storage: createBoardStorage(browserStorage()) }),
    state = shallowRef(session.getState()),
    stop = session.subscribe((next: SessionState) => {
      state.value = next;
    });
  onBeforeUnmount(stop);
  return { session, state };
};
