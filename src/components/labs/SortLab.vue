<script setup lang="ts">
// "Who owns this?" exercise. The first answer counts; the rest are for exploring.
import { computed, ref } from 'vue';
import AnswerButton from '@/components/ui/AnswerButton.vue';
import FeedbackBox from '@/components/ui/FeedbackBox.vue';
import ProgressDiamonds from '@/components/ui/ProgressDiamonds.vue';
import TermText from '@/components/ui/TermText.vue';
import type { SortLab, SortTask } from '@/data/labs';
import type { Verdict } from '@/lib/verdict';

const props = defineProps<{ lab: SortLab }>();

const VERDICTS: Record<Verdict, string> = { good: 'coincidimos', partial: 'en parte', bad: 'no le toca' };
const options = Object.keys(props.lab.labels);

/** Options opened per task, in order. */
const opened = ref<Record<string, string[]>>({});
const current = ref<Record<string, string>>({});

const verdictOf = (task: SortTask, option: string): Verdict =>
  option === task.answer ? 'good' : task.near?.includes(option) ? 'partial' : 'bad';

/** After the first answer, the best option shows too, even if it was not the one chosen. */
function markOf(task: SortTask, option: string): Verdict | undefined {
  const seen = opened.value[task.id];
  return seen && (option === task.answer || seen.includes(option)) ? verdictOf(task, option) : undefined;
}

function choose(task: SortTask, option: string): void {
  const seen = (opened.value[task.id] ??= []);
  if (!seen.includes(option)) seen.push(option);
  current.value[task.id] = option;
}

function restart(): void {
  opened.value = {};
  current.value = {};
}

const rows = computed(() =>
  props.lab.tasks.map((task) => {
    const option = current.value[task.id];
    const first = opened.value[task.id]?.[0];
    return {
      task,
      option,
      verdict: option ? verdictOf(task, option) : undefined,
      result: first ? verdictOf(task, first) : undefined,
    };
  }),
);
const answered = computed(() => rows.value.filter((row) => row.result).length);
const hits = computed(() => rows.value.filter((row) => row.result === 'good').length);
</script>

<template>
  <div class="panel">
    <h3 v-if="lab.title" class="mb-2">{{ lab.title }}</h3>
    <p class="max-w-2xl text-muted">
      <TermText :text="lab.note" /> Después de contestar, toca las otras opciones para ver sus motivos.
    </p>
    <ul class="mt-2 divide-y divide-line/50">
      <li v-for="{ task, option: picked, verdict } in rows" :key="task.id" class="py-6">
        <fieldset>
          <legend class="text-lg font-semibold">{{ task.text }}</legend>
          <div class="mt-3 flex flex-wrap gap-2">
            <AnswerButton
              v-for="option in options"
              :key="option"
              shape="segment"
              :selected="picked === option"
              :verdict="markOf(task, option)"
              @click="choose(task, option)"
              >{{ lab.labels[option] }}</AnswerButton
            >
          </div>
          <div aria-live="polite">
            <FeedbackBox
              v-if="picked && verdict"
              :key="picked"
              class="mt-4 max-w-2xl"
              :tone="verdict"
              :title="`${lab.labels[picked]}: ${VERDICTS[verdict]}`"
              :why="task.why[picked]"
            >
              <p v-if="picked !== task.answer" class="mt-3 border-t border-line/40 pt-3">
                <strong>Nosotros diríamos {{ lab.labels[task.answer] }}.</strong>
                <TermText :text="task.why[task.answer]" />
              </p>
            </FeedbackBox>
          </div>
        </fieldset>
      </li>
    </ul>
    <div class="flex flex-wrap items-center gap-x-6 gap-y-4 border-t border-line/50 pt-6" data-needs-js>
      <ProgressDiamonds :steps="rows.map((row) => row.result)" />
      <p aria-live="polite">
        {{ hits }} de {{ rows.length }} a la primera<template v-if="answered === rows.length"
          >. {{ hits === rows.length ? '¡Todas!' : 'Vuelve a las que fallaste y compara los motivos.' }}</template
        >
      </p>
      <button v-if="answered" type="button" class="btn" @click="restart">Empezar de nuevo</button>
    </div>
  </div>
</template>
