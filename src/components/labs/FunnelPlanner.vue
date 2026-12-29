<script setup lang="ts">
import { computed, ref } from 'vue';
import FeedbackBox from '@/components/ui/FeedbackBox.vue';
import FieldGrid from '@/components/ui/FieldGrid.vue';
import SegmentGroup from '@/components/ui/SegmentGroup.vue';
import { useFields } from '@/composables/useFields';
import type { FunnelLab } from '@/data/labs';
import { formatNumber } from '@/lib/format';
import { bestLever, planFunnel, type FunnelInput, type RateUnit } from '@/lib/funnel';

const props = defineProps<{ lab: FunnelLab }>();

const values = useFields(props.lab.fields);
const replyUnit = ref<RateUnit>('sequence');
const units = (Object.keys(props.lab.units) as RateUnit[]).map((value) => ({
  value,
  label: props.lab.units[value].label,
}));

function apply(preset: FunnelLab['presets'][number]): void {
  values.replyRate = preset.rate;
  replyUnit.value = preset.unit;
}

const input = computed<FunnelInput>(() => ({ ...values, replyUnit: replyUnit.value }));
const plan = computed(() => planFunnel(input.value));
const lever = computed(() => bestLever(input.value));
const steps = computed(() => {
  if (!plan.value) return [];
  const { contacts, emails, replies, meetings, opportunities, deals } = plan.value;
  const rows: [string, number][] = [
    ['Correos por enviar', emails],
    ['Personas por contactar', contacts],
    ['Respuestas', replies],
    ['Reuniones', meetings],
    ['Oportunidades', opportunities],
    ['Ventas', deals],
  ];
  // Square root keeps the small steps visible next to thousands of emails.
  return rows.map(([label, value]) => ({ label, value, width: Math.sqrt(value / emails) * 100 }));
});
</script>

<template>
  <div class="panel">
    <h3>¿A cuántas personas tienes que escribir?</h3>
    <p class="mt-2 max-w-2xl text-muted">
      Empieza por la meta y camina hacia atrás. Las tasas intermedias son de ejemplo: cámbialas por las tuyas.
    </p>
    <div class="mt-6 grid gap-8 lg:grid-cols-2">
      <div class="space-y-6">
        <FieldGrid v-model="values" :fields="lab.fields" />
        <div>
          <p class="mb-2 font-semibold">La tasa de respuesta se mide</p>
          <SegmentGroup v-model="replyUnit" label="La tasa de respuesta se mide" :options="units" />
          <p aria-live="polite" class="mt-3 text-muted">{{ lab.units[replyUnit].why }}</p>
        </div>
        <div>
          <p class="mb-2 font-semibold">Probar con un dato publicado en 2025</p>
          <div class="flex flex-wrap gap-2">
            <button v-for="preset in lab.presets" :key="preset.name" type="button" class="btn" @click="apply(preset)">
              {{ preset.name }}: {{ preset.detail }}
            </button>
          </div>
          <p class="mt-3 text-muted">
            Los publican empresas que venden prospección, y no miden lo mismo: compararlos directamente engaña.
          </p>
        </div>
      </div>

      <div aria-live="polite">
        <ol v-if="plan" class="space-y-3">
          <li v-for="step in steps" :key="step.label">
            <div class="flex justify-between gap-4">
              <span>{{ step.label }}</span><span class="font-heading text-xl font-bold tabular-nums">{{
                formatNumber(step.value)
              }}</span>
            </div>
            <div
              aria-hidden="true"
              class="mt-1 h-3 rounded-sm bg-brand-base transition-[width] duration-500"
              :style="{ width: `${step.width}%` }"
            />
          </li>
        </ol>
        <FeedbackBox
          v-else
          tone="bad"
          title="Revisa los datos"
          why="Las ventas y los mensajes son enteros desde 1, y las tasas van de más de 0 a 100."
        />
        <FeedbackBox
          v-if="lever"
          :key="lever.rate"
          class="mt-8"
          tone="tip"
          :title="`Tu palanca más fuerte: ${lab.levers[lever.rate].name}`"
        >
          <p class="mt-2">
            Un punto porcentual más baja los correos de {{ formatNumber(lever.emailsBefore) }} a
            {{ formatNumber(lever.emailsAfter) }}.
          </p>
          <p class="mt-2">{{ lab.levers[lever.rate].why }}</p>
        </FeedbackBox>
      </div>
    </div>
  </div>
</template>
