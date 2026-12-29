<script setup lang="ts">
// The brand circuit line. Purely decorative: nodes and labels are drawn by the
// component that uses it.
import { computed } from 'vue';
import { circuitPath } from '@/lib/circuit';

const props = defineProps<{ count: number; /** Lit portion, 0-100. */ progress: number }>();

const path = computed(() => circuitPath(props.count));
const box = computed(() => `0 0 ${props.count * 100} 100`);
</script>

<template>
  <div aria-hidden="true" class="pointer-events-none absolute inset-0">
    <svg :viewBox="box" preserveAspectRatio="none" class="absolute inset-0 size-full overflow-visible">
      <path :d="path" fill="none" class="stroke-line" stroke-width="2" vector-effect="non-scaling-stroke" />
    </svg>
    <svg
      :viewBox="box"
      preserveAspectRatio="none"
      class="absolute inset-0 size-full transition-[clip-path] duration-700 ease-out"
      :style="{ clipPath: `inset(0 ${100 - progress}% 0 0)` }"
    >
      <path :d="path" fill="none" class="stroke-brand-neon" stroke-width="4" vector-effect="non-scaling-stroke" />
    </svg>
  </div>
</template>
