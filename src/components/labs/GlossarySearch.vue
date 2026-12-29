<script setup lang="ts">
import { computed, onMounted, useId, useTemplateRef } from 'vue';
import type { Term } from '@/data/glossary';
import { modulePath, modules } from '@/data/modules';
import { searchTerms } from '@/lib/terms';

const props = defineProps<{
  terms: Term[];
  /** Inside another page: links open in a new tab and entries carry no anchor. */
  embedded?: boolean;
  autofocus?: boolean;
}>();
const query = defineModel<string>({ default: '' });

const id = useId();
const input = useTemplateRef<HTMLInputElement>('input');
const results = computed(() => searchTerms(props.terms, query.value));
const target = computed(() => (props.embedded ? '_blank' : undefined));

onMounted(() => {
  if (props.autofocus) input.value?.focus();
});
</script>

<template>
  <div class="@container">
    <div class="max-w-xl" data-needs-js>
      <label :for="id" class="mb-1 block font-semibold">Buscar en inglés o en español</label>
      <input :id="id" ref="input" v-model="query" type="search" autocomplete="off" class="field" />
      <div class="mt-2 flex min-h-11 flex-wrap items-center gap-x-5">
        <p aria-live="polite" class="text-muted">{{ results.length }} de {{ terms.length }} términos</p>
        <button v-if="query" type="button" class="link min-h-11 cursor-pointer" @click="query = ''">Ver todos</button>
      </div>
    </div>
    <dl class="mt-4 divide-y divide-line/50">
      <div
        v-for="term in results"
        :id="embedded ? undefined : term.id"
        :key="term.id"
        class="grid gap-2 py-6 target:bg-accent/10 @2xl:grid-cols-[1fr_2fr] @2xl:gap-10"
      >
        <dt>
          <span class="font-heading text-xl font-bold">{{ term.term }}</span><br />
          <span class="text-muted">{{ term.spanish }}</span>
        </dt>
        <dd class="max-w-prose">
          <p>{{ term.definition }}</p>
          <p class="mt-1 flex flex-wrap gap-x-5">
            <a class="link inline-flex min-h-11 items-center" :href="modulePath(term.module)" :target="target"
              >Verlo en {{ modules[term.module].name }}<template v-if="embedded"> (otra pestaña)</template></a
            >
            <a
              v-if="term.sourceIds?.length"
              class="link inline-flex min-h-11 items-center"
              :href="`/recursos/#fuente-${term.sourceIds[0]}`"
              :target="target"
              :aria-label="`Fuente de ${term.term}${embedded ? ' (otra pestaña)' : ''}`"
              >Fuente</a
            >
          </p>
        </dd>
      </div>
    </dl>
    <p v-if="results.length === 0" class="mt-6 text-lg">
      Ningún término coincide. Prueba con una sola palabra o con las siglas en inglés.
    </p>
  </div>
</template>
