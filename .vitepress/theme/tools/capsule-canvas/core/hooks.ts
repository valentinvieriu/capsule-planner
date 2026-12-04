/* eslint-disable no-ternary, one-var, sort-vars, max-statements, no-magic-numbers, max-params, unicorn/no-null, unicorn/no-array-callback-reference, unicorn/no-useless-undefined, unicorn/max-nested-calls, typescript/strict-boolean-expressions, typescript/switch-exhaustiveness-check, eslint/no-promise-executor-return -- The house style for small pure helpers: ternaries for choices, one declaration list for a module. */
// Hooks are where later work plugs in: an agent that reads a piece when it
// Changes, a check that runs when the capsule changes, a sync to a server.
// A hook names the event it waits for and gets the event with a small API to
// Read the board and to dispatch commands of its own.
//
//   Hooks.on("piece.edited", async ({ event }, { dispatch }) => { … });
//
// Hooks run after the change is committed, never inside it, and one failing
// Hook does not stop the others. By default a hook sees only what a person
// Did. A hook reads: the store refuses every command from an agent.

import type { CapsuleEventType, Command } from "./commands";
import type { Board } from "./model";
import type { Actor, EventEnvelope } from "./store";

export interface HookContext {
  readonly getBoard: () => Board;
  // Dispatches as the agent, which the store refuses: always false. It is
  // Here so that a hook that tries to write fails in sight.
  readonly dispatch: (command: Command) => boolean;
}

export type HookHandler = (envelope: EventEnvelope, context: HookContext) => void | Promise<void>;

export interface HookOptions {
  // Whose changes the hook reacts to. Default: a person's only.
  readonly actors?: readonly Actor[];
}

export type HookTarget = CapsuleEventType | "*";

export interface Hooks {
  readonly on: (target: HookTarget, handler: HookHandler, options?: HookOptions) => () => void;
  readonly run: (envelopes: readonly EventEnvelope[], context: HookContext) => Promise<void>;
}

interface Registration {
  readonly target: HookTarget;
  readonly handler: HookHandler;
  readonly actors: readonly Actor[];
}

const DEFAULT_ACTORS: readonly Actor[] = ["user"];

export const createHooks = (onError: (error: unknown) => void): Hooks => {
  const call = async (
      registration: Registration,
      envelope: EventEnvelope,
      context: HookContext,
    ): Promise<void> => {
      try {
        await registration.handler(envelope, context);
      } catch (error) {
        onError(error);
      }
    },
    registrations = new Set<Registration>();
  return {
    on(target: HookTarget, handler: HookHandler, options: HookOptions = {}): () => void {
      const registration: Registration = {
        target,
        handler,
        actors: options.actors ?? DEFAULT_ACTORS,
      };
      registrations.add(registration);
      return () => {
        registrations.delete(registration);
      };
    },
    async run(envelopes: readonly EventEnvelope[], context: HookContext): Promise<void> {
      // Let the store finish telling its listeners before any hook acts.
      await Promise.resolve();
      const calls: Promise<void>[] = [];
      for (const envelope of envelopes) {
        for (const registration of registrations) {
          const wanted = registration.target === "*" || registration.target === envelope.event.type;
          if (wanted && registration.actors.includes(envelope.actor)) {
            calls.push(call(registration, envelope, context));
          }
        }
      }
      await Promise.all(calls);
    },
  };
};
