<script setup lang="ts">
// Says what an answer or a result means. Put it inside an aria-live region
// and give it a key: a new key replays the entrance.
import type { Tone } from '@/lib/verdict';
import TermText from './TermText.vue';
import VerdictTag from './VerdictTag.vue';

defineProps<{ tone: Tone; title: string; why?: string }>();
</script>

<template>
  <div :data-verdict="tone" class="verdict-box">
    <VerdictTag :tone="tone" :label="title" />
    <p v-if="why" class="mt-2"><TermText :text="why" /></p>
    <slot />
  </div>
</template>
