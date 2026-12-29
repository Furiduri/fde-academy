<script setup lang="ts">
import { computed } from 'vue';
import VerdictTag from '@/components/ui/VerdictTag.vue';
import { letters } from '@/data/meddpicc';
import type { SimulatorLab } from '@/data/simulator';
import { LETTER_IDS } from '@/lib/meddpicc';
import { missingLetters, outcomeOf, type DealState, type Effect } from '@/lib/simulator';
import LetterHelp from './LetterHelp.vue';

const props = defineProps<{
  lab: SimulatorLab;
  state: DealState;
  history: { stage: string; text: string; effect: Effect }[];
}>();
defineEmits<{ restart: [] }>();

const outcome = computed(() => props.lab.outcomes[outcomeOf(props.state, LETTER_IDS)]);
const missing = computed(() => missingLetters(props.state, LETTER_IDS));
const good = computed(() => props.history.filter((step) => step.effect.verdict === 'good').length);
</script>

<template>
  <h2>{{ outcome.title }}</h2>
  <p class="mt-3 max-w-2xl text-lg text-muted">{{ outcome.text }}</p>

  <template v-if="missing.length">
    <h3 class="mt-8">Lo que nunca averiguaste</h3>
    <ul class="mt-3 space-y-3">
      <li v-for="id in missing" :key="id" class="flex items-start justify-between gap-3">
        <p class="pt-2">
          <strong>{{ letters[id].name }}.</strong> Pudiste preguntar: {{ letters[id].question }}
        </p>
        <LetterHelp :id="id" />
      </li>
    </ul>
  </template>
  <p v-else class="mt-8 text-lg font-semibold">Reuniste evidencia de las ocho letras.</p>

  <h3 class="mt-10">Tu recorrido</h3>
  <p class="mt-1 text-muted">{{ good }} de {{ history.length }} buenas decisiones</p>
  <ol class="mt-3 divide-y divide-line/50">
    <li v-for="(step, i) in history" :key="i" class="py-4">
      <p class="font-bold">{{ step.stage }}</p>
      <p>{{ step.text }}</p>
      <VerdictTag :tone="step.effect.verdict" :label="lab.verdicts[step.effect.verdict]" class="mt-2" />
      <p class="mt-1 text-muted">{{ step.effect.why }}</p>
    </li>
  </ol>
  <button type="button" class="btn btn-main mt-8" @click="$emit('restart')">Jugar otra vez</button>
</template>
