<script setup lang="ts">
import { computed, ref } from 'vue';
import ProgressDiamonds from '@/components/ui/ProgressDiamonds.vue';
import SegmentGroup from '@/components/ui/SegmentGroup.vue';
import { useStore } from '@/composables/useStore';
import type { ScorecardLab } from '@/data/labs';
import { letters } from '@/data/meddpicc';
import { emptyScorecard, lettersOf, statusOf, reportOf, summarize, toMarkdown, VARIANTS } from '@/lib/meddpicc';
import ScorecardPrint from './ScorecardPrint.vue';
import ScoreRow from './ScoreRow.vue';

const props = defineProps<{ lab: ScorecardLab }>();

const { store, ready, saves } = useStore();
const deal = computed(() => store.value.deal);
const visible = computed(() => lettersOf(deal.value.variant));
const summary = computed(() => summarize(deal.value.card, deal.value.variant));
const report = computed(() =>
  reportOf(deal.value.card, deal.value.variant, deal.value.name, letters, props.lab.scores),
);
const variants = VARIANTS.map((value) => ({ value, label: value }));
const tones = computed(() =>
  visible.value.map((id) => {
    const entryStatus = statusOf(deal.value.card[id]);
    return entryStatus && props.lab.statuses[entryStatus].tone;
  }),
);

const status = ref('');
const confirming = ref(false);

async function copy(): Promise<void> {
  try {
    await navigator.clipboard.writeText(toMarkdown(report.value));
    status.value = 'Tarjeta copiada en Markdown.';
  } catch {
    status.value = 'El navegador no permitió copiar. Usa Imprimir para guardarla en PDF.';
  }
}

function reset(): void {
  deal.value.card = emptyScorecard();
  deal.value.name = '';
  confirming.value = false;
  status.value = 'Tarjeta borrada.';
}

const print = (): void => window.print();
</script>

<template>
  <div data-print>
    <ScorecardPrint :report="report" />
    <div class="panel no-print">
      <fieldset :disabled="!ready" class="min-w-0">
        <legend class="sr-only">Tarjeta de calificación</legend>
        <div class="flex flex-wrap items-end justify-between gap-5">
          <div class="w-full max-w-md">
            <label for="deal-name" class="mb-1 block font-semibold">Oportunidad</label>
            <input id="deal-name" v-model="deal.name" class="field" placeholder="Distribuidora Norte, piloto" />
          </div>
          <SegmentGroup v-model="deal.variant" label="Versión del marco" :options="variants" />
        </div>

        <div class="mt-8 divide-y divide-line/50">
          <ScoreRow
            v-for="id in visible"
            :key="id"
            v-model:score="deal.card[id].score"
            v-model:evidence="deal.card[id].evidence"
            :letter="letters[id]"
            :lab="lab"
          />
        </div>
      </fieldset>

      <div class="mt-6 border-t border-line/50 pt-6">
        <ProgressDiamonds :steps="tones" class="mb-4" />
        <p aria-live="polite" class="font-heading text-2xl font-bold">Evidencia reunida: {{ summary.percent }} %</p>
        <p class="mt-1 text-muted">No es la probabilidad de ganar. Es cuánto de lo que crees puedes demostrar.</p>
        <p v-if="summary.unsupported.length" class="mt-3 font-semibold text-error">
          Sin evidencia escrita, no cuentan: {{ summary.unsupported.map((id) => letters[id].name).join(', ') }}.
        </p>
        <template v-if="summary.gaps.length">
          <h3 class="mt-6 text-xl sm:text-xl">Tus siguientes preguntas</h3>
          <ul class="mt-2 space-y-2">
            <li v-for="id in summary.gaps.slice(0, 3)" :key="id">
              <strong>{{ letters[id].name }}:</strong> {{ letters[id].question }}
            </li>
          </ul>
        </template>

        <div class="mt-8 flex flex-wrap gap-3" data-needs-js>
          <button type="button" class="btn btn-main" @click="copy">Copiar en Markdown</button>
          <button type="button" class="btn" @click="print">Imprimir</button>
          <button v-if="!confirming" type="button" class="btn" @click="confirming = true">Borrar tarjeta</button>
          <template v-else>
            <button type="button" class="btn border-error text-error" @click="reset">Sí, borrar todo</button>
            <button type="button" class="btn" @click="confirming = false">Conservar</button>
          </template>
        </div>
        <p role="status" class="mt-3 min-h-6">{{ status }}</p>
        <p v-if="!saves" class="font-semibold text-error">
          Este navegador no permite guardar. Copia tu tarjeta antes de cerrar.
        </p>
      </div>
    </div>
  </div>
</template>
