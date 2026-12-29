<script setup lang="ts">
import type { Tone } from '@/lib/verdict';
import VerdictIcon from './VerdictIcon.vue';

defineProps<{ tone: Tone; label: string }>();
</script>

<template>
  <p :data-verdict="tone" class="flex items-center gap-2 font-heading font-bold text-tone">
    <VerdictIcon :verdict="tone" />{{ label }}
  </p>
</template>
