<script setup lang="ts">
import { computed, useId } from 'vue';
import FeedbackBox from '@/components/ui/FeedbackBox.vue';
import SegmentGroup from '@/components/ui/SegmentGroup.vue';
import type { ScorecardLab } from '@/data/labs';
import type { Letter } from '@/data/meddpicc';
import { statusOf, type EntryStatus } from '@/lib/meddpicc';

const props = defineProps<{ letter: Letter; lab: ScorecardLab }>();
const score = defineModel<number>('score', { required: true });
const evidence = defineModel<string>('evidence', { required: true });

const id = useId();
const options = props.lab.scores.map((label, value) => ({ value, label: String(value), spoken: `${value}, ${label}` }));

const status = computed(() => statusOf({ score: score.value, evidence: evidence.value }));
/** What to do next with this letter, by status. */
const next = computed(() => {
  const { question, strong } = props.letter;
  const steps: Record<EntryStatus, string | undefined> = {
    unsupported: `Escríbelo así: ${strong}`,
    hint: `Pregunta: ${question}`,
    confirmed: `Así se ve demostrado: ${strong}`,
    proven: undefined,
  };
  return status.value && steps[status.value];
});
</script>

<template>
  <div class="grid gap-4 py-6 md:grid-cols-[3.5rem_1fr_1.4fr] md:gap-6">
    <span aria-hidden="true" class="hidden font-heading text-6xl leading-none font-black text-accent md:block">{{
      letter.mark
    }}</span>
    <div>
      <h3 class="text-xl sm:text-xl">{{ letter.name }}</h3>
      <p class="text-muted">{{ letter.spanish }}</p>
      <SegmentGroup v-model="score" class="mt-3" :label="`Puntaje de ${letter.name}`" :options="options" />
      <p class="mt-2" aria-hidden="true">{{ lab.scores[score] }}</p>
    </div>
    <div>
      <label :for="id" class="mb-1 block font-semibold"
        >¿Cómo lo sabes?<span class="sr-only"> Evidencia de {{ letter.name }}</span></label
      >
      <textarea :id="id" v-model="evidence" rows="3" class="field" :placeholder="`Ejemplo: ${letter.strong}`" />
      <div aria-live="polite">
        <FeedbackBox v-if="status" :key="status" class="mt-3" v-bind="lab.statuses[status]">
          <p v-if="next" class="mt-2 font-semibold">{{ next }}</p>
        </FeedbackBox>
      </div>
    </div>
  </div>
</template>
