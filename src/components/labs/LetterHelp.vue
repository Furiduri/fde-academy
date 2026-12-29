<script setup lang="ts">
import { useTemplateRef } from 'vue';
import ModalDialog from '@/components/ui/ModalDialog.vue';
import { letters } from '@/data/meddpicc';
import type { LetterId } from '@/lib/meddpicc';

const props = defineProps<{ id: LetterId }>();

const modal = useTemplateRef('modal');
const letter = letters[props.id];
</script>

<template>
  <button
    type="button"
    class="group inline-flex size-11 shrink-0 cursor-pointer items-center justify-center"
    :aria-label="`Qué significa ${letter.name}`"
    aria-haspopup="dialog"
    @click="modal?.open()"
  >
    <span
      aria-hidden="true"
      class="flex size-6 items-center justify-center rounded-full border border-line text-sm font-bold text-fg group-hover:border-accent group-hover:text-accent"
      >?</span
    >
  </button>
  <ModalDialog ref="modal" :title="letter.name" :subtitle="letter.spanish">
    <p class="mt-5 text-lg">{{ letter.meaning }}</p>
    <dl class="mt-6 space-y-4">
      <div>
        <dt class="font-bold">Todavía no lo demuestra</dt>
        <dd class="text-muted">{{ letter.weak }}</dd>
      </div>
      <div>
        <dt class="font-bold">Sí lo demuestra</dt>
        <dd class="text-muted">{{ letter.strong }}</dd>
      </div>
      <div>
        <dt class="font-bold">Pregunta para averiguarlo</dt>
        <dd class="text-muted">{{ letter.question }}</dd>
      </div>
    </dl>
    <div class="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
      <button type="button" class="btn btn-main" @click="modal?.close()">Entendido</button>
      <a class="link inline-flex min-h-11 items-center" href="/meddpicc/#letras" target="_blank"
        >Estudiar las ocho letras (otra pestaña)</a
      >
    </div>
  </ModalDialog>
</template>
