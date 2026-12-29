<script setup lang="ts">
import type { Field } from '@/data/labs';
import NumberField from './NumberField.vue';

defineProps<{ fields: Field[] }>();
/** Current value of every field, by key. */
const values = defineModel<Record<string, number>>({ required: true });
</script>

<template>
  <div class="grid content-start gap-4 sm:grid-cols-2">
    <NumberField
      v-for="{ key, label, unit, min, max, step } in fields"
      :key="key"
      v-model="values[key]"
      :label="label"
      :unit="unit"
      :min="min"
      :max="max"
      :step="step"
    />
  </div>
</template>
