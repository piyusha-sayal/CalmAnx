import { createMachine, assign } from 'xstate'

// XState v5 state machine for "I Feel Anxious" one-tap flow
// States auto-advance on timers; no user decisions required
export const anxiousMachine = createMachine({
  id: 'anxious',
  initial: 'grounding',
  context: {
    step: 0,
    breathCount: 0,
  },
  states: {
    grounding: {
      // 5-4-3-2-1 grounding — brief anchoring phrase
      after: {
        8000: 'breathing',
      },
    },
    breathing: {
      // Box breathing: 4 cycles then advance
      on: {
        BREATH_DONE: {
          guard: ({ context }) => context.breathCount >= 3,
          target: 'reassurance',
        },
        BREATH_CYCLE: {
          actions: assign({ breathCount: ({ context }) => context.breathCount + 1 }),
        },
      },
      after: {
        // fallback if events not fired
        32000: 'reassurance',
      },
    },
    reassurance: {
      after: {
        6000: 'complete',
      },
    },
    complete: {
      type: 'final',
    },
  },
})
