<script setup lang="ts">
import { computed, nextTick, ref, shallowRef, useTemplateRef } from 'vue';
import { letters } from '@/data/meddpicc';
import type { SimulatorLab } from '@/data/simulator';
import { LETTER_IDS } from '@/lib/meddpicc';
import { applyEffect, END, initialState, MAX_TRUST, resolveChoice, type Choice, type Effect } from '@/lib/simulator';
import type { Verdict } from '@/lib/verdict';
import AnswerButton from '@/components/ui/AnswerButton.vue';
import ProgressDiamonds from '@/components/ui/ProgressDiamonds.vue';
import DecisionReview from './DecisionReview.vue';
import LetterHelp from './LetterHelp.vue';
import SimulatorDebrief from './SimulatorDebrief.vue';

const props = defineProps<{ lab: SimulatorLab }>();

const sceneId = ref(props.lab.first);
const state = ref(initialState());
/** State when the scene started; the review compares every option against it. */
const before = ref(initialState());
/** Shallow on purpose: a deep ref returns a proxy, which never equals the choice in the data. */
const chosen = shallowRef<Choice | null>(null);
const history = ref<{ stage: string; text: string; effect: Effect }[]>([]);
const heading = useTemplateRef<HTMLElement>('heading');

const scene = computed(() => props.lab.scenes.find((item) => item.id === sceneId.value));
const earned = computed(() => LETTER_IDS.filter((id) => (state.value.letters[id] ?? 0) > 0));

/** After deciding, mark the chosen option and the best one. */
function markOf(choice: Choice): Verdict | undefined {
  if (!chosen.value) return undefined;
  const { verdict } = resolveChoice(before.value, choice);
  return choice === chosen.value || verdict === 'good' ? verdict : undefined;
}

function choose(choice: Choice): void {
  if (chosen.value || !scene.value) return;
  const effect = resolveChoice(state.value, choice);
  chosen.value = choice;
  before.value = state.value;
  state.value = applyEffect(state.value, effect);
  history.value.push({ stage: scene.value.stage, text: choice.text, effect });
}

async function focusHeading(): Promise<void> {
  await nextTick();
  heading.value?.focus();
}

function advance(): void {
  if (!chosen.value) return;
  sceneId.value = chosen.value.next;
  chosen.value = null;
  void focusHeading();
}

function restart(): void {
  sceneId.value = props.lab.first;
  state.value = initialState();
  chosen.value = null;
  history.value = [];
  void focusHeading();
}
</script>

<template>
  <div class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_16rem]">
    <div class="panel min-w-0">
      <template v-if="scene">
        <h2 ref="heading" tabindex="-1" class="text-2xl outline-none sm:text-3xl">{{ scene.stage }}</h2>
        <p class="mt-2 text-muted">Decisión {{ history.length + (chosen ? 0 : 1) }}</p>
        <p class="mt-5 text-lg">{{ scene.situation }}</p>
        <figure class="mt-5 border-l-4 border-brand-neon pl-5">
          <blockquote class="font-heading text-xl font-bold sm:text-2xl">{{ scene.line }}</blockquote>
          <figcaption class="mt-1 text-muted">{{ scene.speaker }}</figcaption>
        </figure>
        <div role="group" aria-label="¿Qué haces?" class="mt-8 space-y-3">
          <AnswerButton
            v-for="choice in scene.choices"
            :key="choice.text"
            shape="choice"
            :selected="chosen === choice"
            :verdict="markOf(choice)"
            :locked="chosen !== null"
            :class="{ 'border-2': chosen === choice, 'opacity-60': chosen && !markOf(choice) }"
            @click="choose(choice)"
            >{{ choice.text }}</AnswerButton
          >
        </div>
        <DecisionReview
          v-if="chosen"
          :key="scene.id"
          :scene="scene"
          :choice="chosen"
          :before="before"
          :labels="lab.verdicts"
        />
        <button v-if="chosen" type="button" class="btn btn-main mt-5" @click="advance">
          {{ chosen.next === END ? 'Ver el resultado' : 'Continuar' }}
        </button>
      </template>
      <div v-else ref="heading" tabindex="-1" class="outline-none">
        <SimulatorDebrief :lab="lab" :state="state" :history="history" @restart="restart" />
      </div>
    </div>

    <aside aria-label="Estado del deal" class="lg:pt-6">
      <h2 class="text-xl sm:text-xl">Confianza</h2>
      <p class="sr-only">{{ state.trust }} de {{ MAX_TRUST }}</p>
      <ProgressDiamonds
        class="mt-3"
        :steps="Array.from({ length: MAX_TRUST }, (_, i) => (i < state.trust ? 'good' : undefined))"
      />
      <h2 class="mt-8 text-xl sm:text-xl">Lo que ya puedes demostrar</h2>
      <ul class="mt-2 text-muted">
        <li v-for="id in earned" :key="id" class="flex items-center justify-between">
          {{ letters[id].name }}<LetterHelp :id="id" />
        </li>
        <li v-if="earned.length === 0">Nada todavía</li>
      </ul>
    </aside>
  </div>
</template>
