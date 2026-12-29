<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import type { Phrase } from '@/data/modules';

defineProps<{ phrases: Phrase[] }>();

const supported = ref(false);
const speaking = ref(-1);

function speak(text: string, index: number): void {
  window.speechSynthesis.cancel();
  if (speaking.value === index) {
    speaking.value = -1;
    return;
  }
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.rate = 0.9;
  const finish = (): void => {
    if (speaking.value === index) speaking.value = -1;
  };
  utterance.onend = finish;
  utterance.onerror = finish;
  speaking.value = index;
  window.speechSynthesis.speak(utterance);
}

onMounted(() => {
  supported.value = 'speechSynthesis' in window;
});
onBeforeUnmount(() => {
  if (supported.value) window.speechSynthesis.cancel();
});
</script>

<template>
  <ul class="max-w-4xl divide-y divide-line/50">
    <li v-for="(phrase, i) in phrases" :key="phrase.en" class="flex flex-wrap items-center justify-between gap-4 py-5">
      <div class="min-w-0 flex-1 basis-72">
        <p lang="en" class="font-heading text-xl font-bold">{{ phrase.en }}</p>
        <p class="mt-1 text-muted">{{ phrase.es }}</p>
      </div>
      <button v-if="supported" type="button" class="btn" @click="speak(phrase.en, i)">
        {{ speaking === i ? 'Detener' : 'Escuchar' }}<span class="sr-only">: {{ phrase.en }}</span>
      </button>
    </li>
  </ul>
</template>
