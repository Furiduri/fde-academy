<script setup lang="ts">
// The browser handles Escape, the focus trap and giving the focus back.
import { useId, useTemplateRef } from 'vue';

defineProps<{ title: string; subtitle?: string }>();
const emit = defineEmits<{ close: [] }>();

const titleId = useId();
const dialog = useTemplateRef<HTMLDialogElement>('dialog');

const open = (): void => {
  if (!dialog.value?.open) dialog.value?.showModal();
};
const close = (): void => dialog.value?.close();
defineExpose({ open, close });
</script>

<template>
  <!-- The dialog has no padding of its own, so a click on it is a click outside the content. -->
  <dialog
    ref="dialog"
    :aria-labelledby="titleId"
    class="theme-dark no-print m-auto max-h-[85dvh] w-[min(36rem,calc(100%-2rem))] overflow-y-auto overscroll-contain rounded-2xl border border-line bg-panel text-left text-base font-normal text-fg backdrop:bg-black/70"
    @click.self="close"
    @close="emit('close')"
  >
    <div class="p-6 sm:p-8">
      <div class="flex items-start justify-between gap-4">
        <div>
          <h2 :id="titleId" class="text-2xl sm:text-3xl">{{ title }}</h2>
          <p v-if="subtitle" class="mt-1 text-lg text-muted">{{ subtitle }}</p>
        </div>
        <button
          type="button"
          aria-label="Cerrar"
          class="-mt-2 -mr-3 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted hover:text-accent"
          @click="close"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M6 6l12 12M18 6 6 18" stroke-linecap="round" />
          </svg>
        </button>
      </div>
      <slot />
    </div>
  </dialog>
</template>
