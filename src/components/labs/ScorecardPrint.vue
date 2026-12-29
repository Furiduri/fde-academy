<script setup lang="ts">
// The scorecard on paper: a form does not print well. Hidden on screen.
import type { Report } from '@/lib/meddpicc';

defineProps<{ report: Report }>();
</script>

<template>
  <div class="hidden text-[10pt] leading-snug print:block">
    <h2 class="text-[18pt] sm:text-[18pt]">{{ report.title }}</h2>
    <p class="mt-1">{{ report.summary }} No es la probabilidad de ganar: es cuánto se puede demostrar.</p>
    <table class="mt-4 w-full border-collapse text-left">
      <thead>
        <tr class="border-b-2 border-black">
          <th scope="col" class="w-[17%] py-1.5 pr-3">Elemento</th>
          <th scope="col" class="w-[15%] py-1.5 pr-3">Puntaje</th>
          <th scope="col" class="w-[34%] py-1.5 pr-3">Evidencia</th>
          <th scope="col" class="py-1.5">Siguiente pregunta</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in report.rows" :key="row.id" class="break-inside-avoid border-b border-black/40 align-top">
          <th scope="row" class="py-2 pr-3">{{ row.name }}</th>
          <td class="py-2 pr-3">{{ row.score }}</td>
          <td class="py-2 pr-3 whitespace-pre-line">{{ row.evidence }}</td>
          <td class="py-2">{{ row.question ?? 'Sin pendientes' }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
