<script setup lang="ts">
import { computed } from 'vue';
import FeedbackBox from '@/components/ui/FeedbackBox.vue';
import TermText from '@/components/ui/TermText.vue';
import VerdictTag from '@/components/ui/VerdictTag.vue';
import { letters } from '@/data/meddpicc';
import { LETTER_IDS } from '@/lib/meddpicc';
import { applyEffect, resolveChoice, type Choice, type DealState, type Scene } from '@/lib/simulator';
import type { Verdict } from '@/lib/verdict';
import LetterHelp from './LetterHelp.vue';

const props = defineProps<{
  scene: Scene;
  choice: Choice;
  /** Deal state right before the decision. */
  before: DealState;
  labels: Record<Verdict, string>;
}>();

const effect = computed(() => resolveChoice(props.before, props.choice));
const trustChange = computed(() => applyEffect(props.before, effect.value).trust - props.before.trust);
const evidence = computed(() => LETTER_IDS.filter((id) => effect.value.letters?.[id]));
const others = computed(() =>
  props.scene.choices
    .filter((choice) => choice !== props.choice)
    .map((choice) => ({ text: choice.text, effect: resolveChoice(props.before, choice) })),
);
</script>

<template>
  <div class="mt-8 border-t border-line/50 pt-6">
    <div aria-live="polite">
      <FeedbackBox class="text-lg" :tone="effect.verdict" :title="labels[effect.verdict]" :why="effect.feedback">
        <h3 class="mt-5 text-lg sm:text-lg">Por qué</h3>
        <p class="mt-1 text-muted"><TermText :text="effect.why" /></p>
      </FeedbackBox>
    </div>

    <dl class="mt-5 space-y-1">
      <div class="flex min-h-11 flex-wrap items-center gap-x-2">
        <dt class="font-bold">Confianza:</dt>
        <dd>{{ trustChange > 0 ? `sube ${trustChange}` : trustChange < 0 ? `baja ${-trustChange}` : 'igual' }}</dd>
      </div>
      <div class="flex min-h-11 flex-wrap items-center gap-x-2">
        <dt class="font-bold">Evidencia que ganaste:</dt>
        <dd v-for="id in evidence" :key="id" class="flex items-center">
          {{ letters[id].name }}<LetterHelp :id="id" />
        </dd>
        <dd v-if="evidence.length === 0">ninguna</dd>
      </div>
    </dl>

    <!-- After a mistake, the better move is part of the lesson: show it open. -->
    <details class="mt-3" :open="effect.verdict !== 'good'">
      <summary class="flex min-h-11 cursor-pointer items-center font-bold underline underline-offset-4">
        Qué habría pasado con las otras opciones
      </summary>
      <ul class="mt-2 space-y-6">
        <li
          v-for="other in others"
          :key="other.text"
          :data-verdict="other.effect.verdict"
          class="border-l-2 border-tone pl-4"
        >
          <p class="font-semibold">{{ other.text }}</p>
          <VerdictTag :tone="other.effect.verdict" :label="labels[other.effect.verdict]" class="mt-2" />
          <p class="mt-1">{{ other.effect.feedback }}</p>
          <p class="mt-1 text-muted"><TermText :text="other.effect.why" /></p>
        </li>
      </ul>
    </details>
  </div>
</template>
