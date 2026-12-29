<script setup lang="ts" generic="Value extends string | number">
// Pick one of a few values. It judges nothing: AnswerButton does that.
import type { Tone } from '@/lib/verdict';

defineProps<{
  label: string;
  options: { value: Value; label: string; spoken?: string; tone?: Tone }[];
}>();
const model = defineModel<Value>();
</script>

<template>
  <div role="group" :aria-label="label" class="flex flex-wrap gap-2">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      class="segment"
      :aria-pressed="model === option.value"
      :aria-label="option.spoken"
      :data-verdict="model === option.value ? option.tone : undefined"
      @click="model = option.value"
    >
      {{ option.label }}
    </button>
  </div>
</template>
