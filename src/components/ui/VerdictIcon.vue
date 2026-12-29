<script setup lang="ts">
import type { Tone } from '@/lib/verdict';

defineProps<{ verdict: Tone }>();

const MARKS: Record<Tone, string> = {
  good: 'M7 12.5 10.5 16 17 8.5',
  partial: 'M7 13c1.7-2.6 3.3-2.6 5-1s3.3 1.6 5-1',
  bad: 'M8 8l8 8M16 8l-8 8',
  tip: 'M12 16.5v-5.5M12 7.5v.01',
};
</script>

<template>
  <!-- The mark draws itself when the icon appears. -->
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2.5"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    class="size-6 shrink-0 animate-pop"
  >
    <circle cx="12" cy="12" r="10.5" stroke-width="1.5" fill="currentColor" fill-opacity="0.15" />
    <path :d="MARKS[verdict]" pathLength="1" stroke-dasharray="1" class="animate-draw" />
  </svg>
</template>
