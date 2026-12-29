<script setup lang="ts">
import { ref } from 'vue';
import QuizCard from '@/components/module/QuizCard.vue';
import { sample, type Question } from '@/lib/quiz';

const props = defineProps<{ pool: Question[] }>();

const SIZE = 10;
const questions = ref<Question[]>([]);
const attempt = ref(0);

function start(): void {
  questions.value = sample(props.pool, SIZE);
  attempt.value++;
}
</script>

<template>
  <div>
    <button type="button" class="btn btn-main" data-needs-js @click="start">
      {{ attempt === 0 ? 'Empezar examen' : 'Generar otro examen' }}
    </button>
    <QuizCard v-if="questions.length" :key="attempt" class="mt-10" :questions="questions" />
  </div>
</template>
