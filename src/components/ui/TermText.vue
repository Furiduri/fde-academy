<script setup lang="ts">
// The same as TermLinks.astro, for a plain text inside an island.
import { computed } from 'vue';
import { splitTerms, termPath } from '@/data/terms';

const props = defineProps<{ text: string }>();
const segments = computed(() => splitTerms(props.text));
</script>

<template>
  <template v-for="({ text: part, termId }, i) in segments" :key="i"
    ><a v-if="termId" class="term" :data-term="termId" aria-haspopup="dialog" :href="termPath(termId)">{{ part }}</a
    ><template v-else>{{ part }}</template></template
  >
</template>
