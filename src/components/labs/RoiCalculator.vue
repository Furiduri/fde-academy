<script setup lang="ts">
import { computed } from 'vue';
import FeedbackBox from '@/components/ui/FeedbackBox.vue';
import FieldGrid from '@/components/ui/FieldGrid.vue';
import { useFields } from '@/composables/useFields';
import type { BusinessCaseLab } from '@/data/labs';
import { assessCase, businessCase, stressed } from '@/lib/businessCase';
import { fill, formatMxn, formatNumber } from '@/lib/format';

const props = defineProps<{ lab: BusinessCaseLab }>();

const values = useFields(props.lab.fields);
const outcome = computed(() => {
  const result = businessCase(values);
  const worst = businessCase(stressed(values));
  if (!result || !worst) return null;
  const reading = props.lab.readings[assessCase(result, worst)];
  return { ...result, reading: { ...reading, why: fill(reading.why, { worst: formatNumber(worst.roi) }) } };
});
</script>

<template>
  <div class="panel grid gap-8 lg:grid-cols-2">
    <FieldGrid v-model="values" :fields="lab.fields" />
    <div aria-live="polite">
      <template v-if="outcome">
        <p>Retorno del primer año</p>
        <p
          :data-verdict="outcome.reading.tone"
          class="font-heading text-5xl font-black text-tone transition-colors duration-500"
        >
          {{ formatNumber(outcome.roi) }} %
        </p>
        <p class="mt-4 text-lg">Ahorro mensual: {{ formatMxn(outcome.monthlySaving) }}</p>
        <p v-if="outcome.paybackMonths !== null" class="text-lg">
          La inversión se recupera en {{ formatNumber(outcome.paybackMonths, 1) }} meses.
        </p>
        <FeedbackBox :key="outcome.reading.title" class="mt-6" v-bind="outcome.reading" />
      </template>
      <FeedbackBox
        v-else
        tone="bad"
        title="Revisa los datos"
        why="Completa todos los campos con números positivos. Los porcentajes no pasan de 100 y el costo es mayor a cero."
      />
    </div>
  </div>
</template>
