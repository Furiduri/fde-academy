<script setup lang="ts">
// One per page: the floating button, and the dialog that every [data-term]
// link opens. The glossary is only downloaded the first time it is needed.
import { defineAsyncComponent, onBeforeUnmount, onMounted, ref, shallowRef, useTemplateRef } from 'vue';
import ModalDialog from '@/components/ui/ModalDialog.vue';
import type { Term } from '@/data/glossary';
import { namesOf } from '@/lib/terms';

const GlossarySearch = defineAsyncComponent(() => import('./GlossarySearch.vue'));

const modal = useTemplateRef('modal');
const terms = shallowRef<Term[]>([]);
const query = ref('');
const isOpen = ref(false);
/** Opened to type: from the button, not from a term. */
const typing = ref(false);

async function open(termId?: string): Promise<void> {
  terms.value = (await import('@/data/glossary')).glossary;
  const term = terms.value.find(({ id }) => id === termId);
  query.value = term ? namesOf(term)[0] : '';
  typing.value = !term;
  isOpen.value = true;
  modal.value?.open();
}

function onClick(event: MouseEvent): void {
  // Ctrl, Shift and the like keep their meaning: open the link elsewhere.
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[data-term]') : null;
  if (!link) return;
  event.preventDefault();
  open(link.dataset.term).catch(() => window.location.assign(link.href));
}

onMounted(() => document.addEventListener('click', onClick));
onBeforeUnmount(() => document.removeEventListener('click', onClick));
</script>

<template>
  <a
    href="/glosario/"
    data-term=""
    aria-haspopup="dialog"
    class="no-print fixed right-4 bottom-4 z-30 flex min-h-14 min-w-14 items-center justify-center gap-2 rounded-full rounded-br-md border-2 border-zinc-950 bg-brand-neon px-4 font-heading font-bold text-zinc-950 shadow-lg shadow-black/30 transition-transform hover:-translate-y-0.5 sm:right-6 sm:bottom-6 sm:px-5"
  >
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      class="size-6"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M12 7v13M12 7c-2-2-5-2.5-9-2.5v13c4 0 7 .5 9 2.5 2-2 5-2.5 9-2.5v-13c-4 0-7 .5-9 2.5" />
    </svg>
    <span class="sr-only sm:not-sr-only">Glosario</span>
  </a>
  <ModalDialog ref="modal" title="Glosario" @close="isOpen = false">
    <div class="mt-5 min-h-[50dvh]">
      <GlossarySearch v-if="isOpen" v-model="query" :terms="terms" embedded :autofocus="typing" />
    </div>
  </ModalDialog>
</template>
