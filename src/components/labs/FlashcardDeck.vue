<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef } from 'vue';
import FeedbackBox from '@/components/ui/FeedbackBox.vue';
import { useStore } from '@/composables/useStore';
import type { ReviewCard } from '@/data/glossary';
import { modules } from '@/data/modules';
import { fill } from '@/lib/format';
import { INTERVALS, isDue, review, reviewResult, type ReviewResult } from '@/lib/leitner';
import type { Reading } from '@/lib/verdict';

const props = defineProps<{ cards: ReviewCard[]; readings: Record<ReviewResult, Reading> }>();

const { store, ready } = useStore();
const revealed = ref(false);
/** Missed today: they come back at the end of the session. */
const again = ref<string[]>([]);
/** What happened to the last card, and when it comes back. */
const last = ref<Reading & { key: string }>();
const reveal = useTemplateRef<HTMLButtonElement>('reveal');

const due = computed(() => props.cards.filter((card) => isDue(store.value.cards[card.id], new Date())));
const queue = computed(() => [
  ...due.value,
  ...again.value.flatMap((id) => props.cards.filter((card) => card.id === id)),
]);
const card = computed(() => queue.value[0]);
const boxes = computed(() =>
  INTERVALS.map((days, i) => ({
    days,
    count: props.cards.filter((item) => store.value.cards[item.id]?.box === i + 1).length,
  })),
);

function explain(remembered: boolean, isRetry: boolean, box: number): Reading {
  const { tone, title, why } = props.readings[reviewResult(remembered, isRetry, box)];
  const values = { box: String(box), days: String(INTERVALS[box - 1]) };
  return { tone, title: fill(title, values), why: fill(why, values) };
}

async function grade(remembered: boolean): Promise<void> {
  const { id } = card.value;
  const isRetry = again.value.includes(id);
  // A retry on the same day is practice: it does not move the card up.
  if (!isRetry) store.value.cards[id] = review(store.value.cards[id], remembered, new Date());
  again.value = again.value.filter((item) => item !== id);
  if (!remembered) again.value.push(id);
  revealed.value = false;
  last.value = { key: `${id}-${Date.now()}`, ...explain(remembered, isRetry, store.value.cards[id].box) };
  await nextTick();
  reveal.value?.focus();
}
</script>

<template>
  <div class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_16rem]">
    <div class="panel flex min-h-80 flex-col">
      <template v-if="card">
        <p class="text-muted">{{ queue.length }} por repasar hoy, de {{ modules[card.module].name }}</p>
        <p class="mt-4 font-heading text-2xl font-bold text-balance sm:text-3xl">{{ card.prompt }}</p>
        <div aria-live="polite" class="mt-6 flex-1 text-lg">
          <template v-if="revealed">
            <p class="font-bold">{{ card.term }}</p>
            <p class="mt-1">{{ card.definition }}</p>
          </template>
        </div>
        <div class="mt-6 flex flex-wrap gap-3" data-needs-js>
          <button
            v-if="!revealed"
            ref="reveal"
            type="button"
            class="btn btn-main"
            :disabled="!ready"
            @click="revealed = true"
          >
            Ver respuesta
          </button>
          <template v-else>
            <button type="button" class="btn btn-main" @click="grade(true)">La sabía</button>
            <button type="button" class="btn" @click="grade(false)">No la sabía</button>
          </template>
        </div>
      </template>
      <div v-else class="my-auto">
        <p class="font-heading text-2xl font-bold">Terminaste por hoy</p>
        <p class="mt-2 text-lg text-muted">Vuelve mañana: el espacio entre repasos es lo que fija la memoria.</p>
      </div>
      <div aria-live="polite">
        <FeedbackBox v-if="last" :key="last.key" class="mt-6" :tone="last.tone" :title="last.title" :why="last.why" />
      </div>
    </div>
    <aside aria-label="Cajas de repaso">
      <h3 class="text-xl sm:text-xl">Tus cajas</h3>
      <p class="mt-2 text-muted">Cada acierto sube la tarjeta de caja. Un error la regresa a la primera.</p>
      <ul class="mt-4 space-y-2">
        <li v-for="box in boxes" :key="box.days" class="flex justify-between gap-4 border-b border-line/50 pb-2">
          <span>{{ box.days === 1 ? 'Cada día' : `Cada ${box.days} días` }}</span>
          <span class="font-bold tabular-nums">{{ box.count }}</span>
        </li>
      </ul>
    </aside>
  </div>
</template>
