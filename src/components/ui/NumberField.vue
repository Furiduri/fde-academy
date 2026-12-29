<script setup lang="ts">
// Text plus v-model.number would keep "" as a string; this always emits a
// number, NaN when the field is empty, so the formulas can reject it.
import { useId } from 'vue';

withDefaults(defineProps<{ label: string; unit?: string; min?: number; max?: number; step?: number }>(), {
  unit: '',
  min: 0,
  max: undefined,
  step: 1,
});
const model = defineModel<number>({ required: true });
const id = useId();
</script>

<template>
  <div>
    <label :for="id" class="mb-1 block font-semibold"
      >{{ label }}<span v-if="unit" class="font-normal text-muted"> ({{ unit }})</span></label
    >
    <input
      :id="id"
      type="number"
      inputmode="decimal"
      class="field"
      :min="min"
      :max="max"
      :step="step"
      :value="Number.isNaN(model) ? '' : model"
      @input="model = ($event.target as HTMLInputElement).valueAsNumber"
    />
  </div>
</template>
