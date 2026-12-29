<script setup lang="ts">
// One option of a question: quiz, sorting lab or simulator.
import type { Verdict } from '@/lib/verdict';
import VerdictIcon from './VerdictIcon.vue';

defineProps<{
  shape: 'choice' | 'segment';
  selected: boolean;
  /** Present once the option has been judged. */
  verdict?: Verdict;
  /** The answer is final: the button stays readable but does nothing. */
  locked?: boolean;
}>();
</script>

<template>
  <button
    type="button"
    :class="[
      shape,
      shape === 'segment' && 'gap-2',
      locked && 'cursor-default',
      selected && verdict === 'bad' && 'animate-shake',
    ]"
    :aria-pressed="selected"
    :aria-disabled="locked"
    :data-verdict="verdict"
  >
    <VerdictIcon v-if="verdict" :verdict="verdict" />
    <slot v-else name="mark" />
    <span><slot /></span>
  </button>
</template>
