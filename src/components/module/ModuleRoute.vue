<script setup lang="ts">
// Progress map of the academy: modules are round nodes, tools are diamonds.
import { computed } from 'vue';
import CircuitLine from '@/components/ui/CircuitLine.vue';
import { useStore } from '@/composables/useStore';
import { moduleList, modulePath, type ModuleSlug } from '@/data/modules';
import { nodeX, nodeY } from '@/lib/circuit';
import { PASS_PERCENT } from '@/lib/quiz';

const props = defineProps<{ current?: ModuleSlug | 'simulador' | 'repaso' }>();
const { store } = useStore();

const stops = computed(() => [
  ...moduleList.map(({ slug, name }) => ({
    id: slug as string,
    name,
    href: modulePath(slug),
    tool: false,
    done: (store.value.quizBest[slug] ?? 0) >= PASS_PERCENT,
  })),
  { id: 'simulador', name: 'Simulador', href: '/simulador/', tool: true, done: false },
  { id: 'repaso', name: 'Repaso', href: '/repaso/', tool: true, done: false },
]);

const currentIndex = computed(() => stops.value.findIndex((stop) => stop.id === props.current));
const progress = computed(() => (currentIndex.value < 0 ? 0 : nodeX(currentIndex.value, stops.value.length)));
const completed = computed(() => stops.value.filter((stop) => stop.done).length);
</script>

<template>
  <nav aria-label="Ruta de aprendizaje">
    <div class="relative h-20 md:h-24">
      <CircuitLine :count="stops.length" :progress="progress" />
      <ol class="absolute inset-0 grid" :style="{ gridTemplateColumns: `repeat(${stops.length}, minmax(0, 1fr))` }">
        <li v-for="(stop, i) in stops" :key="stop.id" class="relative">
          <a
            :href="stop.href"
            :aria-current="stop.id === current ? 'page' : undefined"
            class="group absolute left-1/2 flex size-11 -translate-1/2 items-center justify-center"
            :style="{ top: `${nodeY(i)}%` }"
          >
            <span
              aria-hidden="true"
              class="flex size-5 items-center justify-center border-2 text-xs font-black transition-transform group-hover:scale-125 group-aria-[current=page]:size-7"
              :class="[
                stop.tool ? 'rotate-45' : 'rounded-full',
                stop.done || stop.id === current
                  ? 'border-brand-neon bg-brand-neon text-zinc-950'
                  : 'border-line bg-surface',
              ]"
              >{{ stop.done ? '✓' : '' }}</span
            >
            <span
              class="sr-only top-full left-1/2 -translate-x-1/2 text-center text-sm leading-tight text-muted group-hover:text-fg group-aria-[current=page]:font-bold group-aria-[current=page]:text-fg md:not-sr-only md:absolute md:w-28"
              >{{ stop.name }}<span v-if="stop.done" class="sr-only">, completo</span></span
            >
          </a>
        </li>
      </ol>
    </div>
    <p class="mt-2 text-muted md:mt-12">{{ completed }} de {{ moduleList.length }} módulos completos</p>
  </nav>
</template>
