<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue';
import CircuitLine from '@/components/ui/CircuitLine.vue';
import { letters } from '@/data/meddpicc';
import { modulePath, modules } from '@/data/modules';
import type { RouteStage } from '@/data/route';
import { nodeX, nodeY } from '@/lib/circuit';

const props = defineProps<{ stages: RouteStage[] }>();

const selected = ref(0);
const tabs = useTemplateRef<HTMLButtonElement[]>('tabs');
const progress = computed(() => nodeX(selected.value, props.stages.length));

function select(index: number): void {
  selected.value = (index + props.stages.length) % props.stages.length;
  tabs.value?.[selected.value]?.focus();
}

function onKey(event: KeyboardEvent): void {
  const moves: Record<string, number> = {
    ArrowRight: selected.value + 1,
    ArrowLeft: selected.value - 1,
    Home: 0,
    End: props.stages.length - 1,
  };
  if (!(event.key in moves)) return;
  event.preventDefault();
  select(moves[event.key]);
}
</script>

<template>
  <div>
    <div class="relative h-32 md:h-44" data-needs-js>
      <CircuitLine :count="stages.length" :progress="progress" />
      <div
        role="tablist"
        aria-label="Etapas de una venta"
        class="absolute inset-0 grid"
        :style="{ gridTemplateColumns: `repeat(${stages.length}, minmax(0, 1fr))` }"
        @keydown="onKey"
      >
        <div v-for="(stage, i) in stages" :key="stage.id" role="presentation" class="relative">
          <button
            :id="`etapa-${stage.id}`"
            ref="tabs"
            type="button"
            role="tab"
            :aria-selected="i === selected"
            :aria-controls="`panel-${stage.id}`"
            :tabindex="i === selected ? 0 : -1"
            class="group absolute left-1/2 flex size-11 -translate-1/2 cursor-pointer items-center justify-center md:size-14"
            :style="{ top: `${nodeY(i)}%` }"
            @click="select(i)"
          >
            <span
              aria-hidden="true"
              class="size-5 border-2 transition-transform duration-300 group-hover:scale-125 md:size-6"
              :class="[
                i === selected ? 'scale-125 rotate-45 border-brand-neon bg-brand-neon' : 'rounded-full',
                i < selected && 'border-brand-neon bg-brand-neon',
                i > selected && 'border-line bg-surface',
              ]"
            />
            <span
              class="sr-only left-1/2 -translate-x-1/2 font-heading font-bold md:not-sr-only md:absolute md:whitespace-nowrap"
              :class="[
                i % 2 === 0 ? 'md:top-full' : 'md:bottom-full',
                i === selected ? 'text-fg' : 'text-muted group-hover:text-fg',
              ]"
              >{{ stage.name }}</span
            >
          </button>
        </div>
      </div>
    </div>

    <div
      v-for="(stage, i) in stages"
      v-show="i === selected"
      :id="`panel-${stage.id}`"
      :key="stage.id"
      role="tabpanel"
      :aria-labelledby="`etapa-${stage.id}`"
      tabindex="0"
      data-static
      class="mt-8 md:mt-12"
    >
      <div class="grid gap-6 md:grid-cols-[3fr_2fr] md:gap-14">
        <div>
          <h2 class="text-2xl sm:text-3xl">{{ stage.name }}</h2>
          <p class="mt-3 text-xl text-muted">{{ stage.fde }}</p>
          <a class="link mt-4 inline-flex min-h-11 items-center" :href="modulePath(stage.module)"
            >Estudiar en {{ modules[stage.module].name }}</a
          >
        </div>
        <dl class="grid content-start gap-4">
          <div>
            <dt class="font-bold">Quién lleva la etapa</dt>
            <dd class="text-muted">{{ stage.owner }}</dd>
          </div>
          <div>
            <dt class="font-bold">Qué queda por escrito</dt>
            <dd class="text-muted">{{ stage.artifact }}</dd>
          </div>
          <div>
            <dt class="font-bold">Qué avanza en MEDDPICC</dt>
            <dd class="text-muted">{{ stage.letters.map((id) => letters[id].name).join(', ') }}</dd>
          </div>
        </dl>
      </div>
    </div>
  </div>
</template>
