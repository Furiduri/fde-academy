<script setup lang="ts">
// Decorative: always say the same in words next to it.
import type { Tone } from '@/lib/verdict';

defineProps<{ steps: (Tone | undefined)[] }>();
</script>

<template>
  <div aria-hidden="true" class="flex flex-wrap gap-3">
    <span
      v-for="(tone, i) in steps"
      :key="i"
      :data-verdict="tone"
      class="size-4 rotate-45 border-2 transition-colors duration-500"
      :class="tone ? 'border-tone bg-tone' : 'border-line'"
    />
  </div>
</template>
