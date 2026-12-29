<script setup lang="ts">
import { computed, ref, useId } from 'vue';
import AnswerButton from '@/components/ui/AnswerButton.vue';
import ProgressDiamonds from '@/components/ui/ProgressDiamonds.vue';
import TermText from '@/components/ui/TermText.vue';
import { useStore } from '@/composables/useStore';
import { correctIndex, PASS_PERCENT, scorePercent, type Question } from '@/lib/quiz';
import type { Verdict } from '@/lib/verdict';

const props = defineProps<{
  questions: Question[];
  /** Store key for the best result; without it the attempt is not saved. */
  saveAs?: string;
}>();

const uid = useId();
const { store, ready } = useStore();
const answers = ref<Record<string, number>>({});

const answered = computed(() => Object.keys(answers.value).length);
const finished = computed(() => answered.value === props.questions.length);
const percent = computed(() => scorePercent(props.questions, answers.value));
const best = computed(() => (props.saveAs ? store.value.quizBest[props.saveAs] : undefined));

function answer(question: Question, index: number): void {
  if (question.id in answers.value) return;
  answers.value[question.id] = index;
  if (finished.value && props.saveAs) {
    store.value.quizBest[props.saveAs] = Math.max(best.value ?? 0, percent.value);
  }
}

/** Once answered, mark the right option and the wrong one that was chosen. */
function markOf(question: Question, index: number): Verdict | undefined {
  if (!(question.id in answers.value)) return undefined;
  if (question.options[index]?.correct) return 'good';
  return answers.value[question.id] === index ? 'bad' : undefined;
}

const results = computed(() => props.questions.map((q) => markOf(q, answers.value[q.id] ?? -1)));

const isCorrect = (question: Question): boolean => answers.value[question.id] === correctIndex(question);
</script>

<template>
  <div class="max-w-3xl">
    <ol class="space-y-10">
      <li v-for="(question, q) in questions" :key="question.id">
        <fieldset :disabled="!ready">
          <legend class="font-heading text-xl font-bold">{{ q + 1 }}. {{ question.prompt }}</legend>
          <div class="mt-4 space-y-2">
            <div v-for="(option, i) in question.options" :key="option.text">
              <AnswerButton
                shape="choice"
                :selected="answers[question.id] === i"
                :verdict="markOf(question, i)"
                :locked="question.id in answers"
                :aria-describedby="question.id in answers ? `${uid}-${question.id}-${i}` : undefined"
                @click="answer(question, i)"
              >
                <template #mark
                  ><span aria-hidden="true" class="w-6 shrink-0 text-center font-black">{{ 'abc'[i] }}</span></template
                >
                {{ option.text }}
              </AnswerButton>
              <p
                v-if="question.id in answers"
                :id="`${uid}-${question.id}-${i}`"
                class="px-4 py-2"
                :class="option.correct || answers[question.id] === i ? 'text-fg' : 'text-muted'"
              >
                <TermText :text="option.why" />
              </p>
            </div>
          </div>
          <p aria-live="polite" class="sr-only">
            <template v-if="question.id in answers">
              {{ isCorrect(question) ? 'Correcto.' : 'Incorrecto.' }}
              {{ question.options[answers[question.id]].why }}
            </template>
          </p>
        </fieldset>
      </li>
    </ol>

    <ProgressDiamonds class="mt-10 border-t border-line/50 pt-6" :steps="results" />
    <div aria-live="polite" class="mt-4" data-needs-js>
      <template v-if="finished">
        <p class="font-heading text-2xl font-bold">{{ percent }} % de aciertos</p>
        <p class="mt-1 text-muted">
          {{
            percent >= PASS_PERCENT
              ? 'Dominas lo esencial. Vuelve en unos días para comprobar que se quedó.'
              : 'Relee las explicaciones de lo que fallaste y vuelve a intentarlo.'
          }}
        </p>
      </template>
      <p v-else class="text-muted">{{ answered }} de {{ questions.length }} contestadas</p>
      <p v-if="best !== undefined" class="mt-1 text-muted">Tu mejor resultado: {{ best }} %</p>
      <button v-if="answered > 0" type="button" class="btn mt-4" @click="answers = {}">Empezar de nuevo</button>
    </div>
  </div>
</template>
