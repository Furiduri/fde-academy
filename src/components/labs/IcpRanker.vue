<script setup lang="ts">
import { computed, ref } from 'vue';
import TermText from '@/components/ui/TermText.vue';
import VerdictTag from '@/components/ui/VerdictTag.vue';
import type { IcpLab } from '@/data/labs';
import { rankAccounts } from '@/lib/icp';

const props = defineProps<{ lab: IcpLab }>();

const fitWeight = ref(60);
const ranking = computed(() => rankAccounts(props.lab.accounts, fitWeight.value));
const signals = computed(() => [
  { title: 'Encaje: ¿se parece a tus mejores clientes?', items: props.lab.signals.fit },
  { title: 'Intención: ¿algo se está moviendo?', items: props.lab.signals.intent },
]);

/** Signal labels are sentences; inside a list they start in lowercase. */
const listOf = (labels: string[]): string =>
  labels.map((label) => label.charAt(0).toLowerCase() + label.slice(1)).join(', ');
</script>

<template>
  <div class="panel">
    <label for="peso-encaje" class="block font-heading text-xl font-bold">¿Qué pesa más al priorizar?</label>
    <input
      id="peso-encaje"
      v-model.number="fitWeight"
      type="range"
      min="0"
      max="100"
      step="10"
      class="mt-1 block h-11 w-full max-w-xl accent-brand-base"
      :aria-valuetext="`Encaje ${fitWeight} %, intención ${100 - fitWeight} %`"
    />
    <p class="flex max-w-xl justify-between gap-4" aria-hidden="true">
      <span>Intención {{ 100 - fitWeight }} %</span><span>Encaje {{ fitWeight }} %</span>
    </p>
    <p class="sr-only" aria-live="polite">Primera cuenta: {{ ranking[0].account.name }}</p>

    <!-- Rows slide to their new place, so a change of order is easy to follow. -->
    <TransitionGroup tag="ol" move-class="transition-transform duration-500" class="mt-8 divide-y divide-line/50">
      <li v-for="(row, i) in ranking" :key="row.account.id" class="grid gap-x-6 gap-y-3 py-5 md:grid-cols-[1fr_1fr]">
        <div>
          <h3 class="text-xl sm:text-xl">{{ i + 1 }}. {{ row.account.name }}</h3>
          <p class="text-muted">{{ row.account.summary }}</p>
          <VerdictTag :tone="lab.advice[row.advice].tone" :label="lab.advice[row.advice].title" class="mt-3" />
          <p class="mt-1"><TermText :text="lab.advice[row.advice].why" /></p>
        </div>
        <div>
          <div class="flex items-center gap-3">
            <div class="h-3 flex-1 rounded-full bg-line/40" aria-hidden="true">
              <div
                class="h-full rounded-full bg-brand-base transition-[width] duration-300"
                :style="{ width: `${row.total}%` }"
              />
            </div>
            <span class="w-24 text-right font-bold tabular-nums">{{ row.total }} puntos</span>
          </div>
          <p class="mt-1 text-muted">Encaje {{ row.fit }}, intención {{ row.intent }}</p>
          <p v-if="row.strengths.length" class="mt-2">
            <span class="font-semibold">A favor:</span> {{ listOf(row.strengths) }}
          </p>
          <p v-if="row.weaknesses.length"><span class="font-semibold">Falta:</span> {{ listOf(row.weaknesses) }}</p>
        </div>
      </li>
    </TransitionGroup>

    <details class="mt-4 border-t border-line/50 pt-4">
      <summary class="flex min-h-11 cursor-pointer items-center font-bold underline underline-offset-4">
        Por qué cuenta cada señal
      </summary>
      <div class="mt-3 grid gap-8 md:grid-cols-2">
        <div v-for="group in signals" :key="group.title">
          <h3 class="text-lg sm:text-lg">{{ group.title }}</h3>
          <dl class="mt-3 space-y-3">
            <div v-for="signal in group.items" :key="signal.label">
              <dt class="font-semibold">{{ signal.label }}</dt>
              <dd class="text-muted">{{ signal.why }}</dd>
            </div>
          </dl>
        </div>
      </div>
    </details>
  </div>
</template>
