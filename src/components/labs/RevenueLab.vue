<script setup lang="ts">
import { computed, ref } from 'vue';
import FeedbackBox from '@/components/ui/FeedbackBox.vue';
import FieldGrid from '@/components/ui/FieldGrid.vue';
import SegmentGroup from '@/components/ui/SegmentGroup.vue';
import { useFields } from '@/composables/useFields';
import type { RevenueLab } from '@/data/labs';
import { fill, formatNumber } from '@/lib/format';
import { ruleOf } from '@/lib/metrics';

const props = defineProps<{ lab: RevenueLab }>();

const tabs = props.lab.metrics.map(({ id, name }) => ({ value: id, label: name }));
const selected = ref(props.lab.metrics[0].id);
const values = useFields(props.lab.fields);
const example = { ...values };

const metric = computed(() => props.lab.metrics.find(({ id }) => id === selected.value) ?? props.lab.metrics[0]);
const fields = computed(() =>
  metric.value.inputs.flatMap((key) => props.lab.fields.filter((field) => field.key === key)),
);

const outcome = computed(() => {
  const { id, digits, steps, result: template, readings } = metric.value;
  const { compute, assess, derive } = ruleOf(id);
  const result = compute(values);
  if (result === null) return null;
  const texts = Object.fromEntries(
    Object.entries({ ...values, ...derive?.(values) }).map(([key, value]) => [key, formatNumber(value, 2)]),
  );
  const reading = assess(result, values, compute(example) ?? result);
  return {
    key: `${id}-${reading}`,
    steps: fill(steps, texts),
    result: fill(template, { result: formatNumber(result, digits) }),
    reading: { ...readings[reading], why: fill(readings[reading].why, texts) },
  };
});
</script>

<template>
  <div class="panel">
    <h3>Calculadora de ingresos</h3>
    <p class="mt-2 max-w-2xl text-muted">
      Los datos se comparten: si cambias el CAC en una métrica, también cambia en las demás.
    </p>
    <SegmentGroup v-model="selected" class="mt-5" label="Métrica" :options="tabs" />
    <div class="mt-8 grid gap-8 lg:grid-cols-2">
      <FieldGrid :key="metric.id" v-model="values" :fields="fields" />
      <div>
        <p class="text-muted">{{ metric.name }} = {{ metric.formula }}</p>
        <div aria-live="polite">
          <template v-if="outcome">
            <p class="mt-3 text-lg">{{ outcome.steps }}</p>
            <p class="mt-1 font-heading text-4xl font-black">{{ outcome.result }}</p>
            <FeedbackBox :key="outcome.key" class="mt-5" v-bind="outcome.reading" />
          </template>
          <FeedbackBox
            v-else
            class="mt-5"
            tone="bad"
            title="Con esos datos no hay resultado"
            why="Revisa que no falten valores, que ningún divisor sea cero, que los porcentajes no pasen de 100 y que las pérdidas no superen el ingreso inicial."
          />
        </div>
      </div>
    </div>
  </div>
</template>
