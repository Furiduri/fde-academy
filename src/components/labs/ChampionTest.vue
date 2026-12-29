<script setup lang="ts">
import { computed, reactive } from 'vue';
import FeedbackBox from '@/components/ui/FeedbackBox.vue';
import SegmentGroup from '@/components/ui/SegmentGroup.vue';
import VerdictTag from '@/components/ui/VerdictTag.vue';
import type { ChampionLab } from '@/data/labs';
import { assessContact, type Answer, type Trait } from '@/lib/champion';
import type { Tone } from '@/lib/verdict';

const props = defineProps<{ lab: ChampionLab }>();

const OPTIONS: { value: Answer; label: string; tone: Tone }[] = [
  { value: 'yes', label: 'Sí, tengo pruebas', tone: 'good' },
  { value: 'no', label: 'No', tone: 'bad' },
  { value: 'unknown', label: 'No sé', tone: 'partial' },
];

const answers = reactive<Partial<Record<Trait, Answer>>>({});
const optionOf = (trait: Trait) => OPTIONS.find((option) => option.value === answers[trait]);

const pending = computed(() => props.lab.traits.filter((trait) => !answers[trait.id]).length);
const verdict = computed(() =>
  pending.value ? undefined : props.lab.verdicts[assessContact(answers as Record<Trait, Answer>)],
);
</script>

<template>
  <div class="panel mt-8">
    <h4 class="text-xl font-bold">Piensa en tu contacto principal</h4>
    <div class="mt-5 space-y-8">
      <div v-for="trait in lab.traits" :key="trait.id">
        <p class="font-semibold">{{ trait.question }}</p>
        <p class="text-muted">{{ trait.hint }}</p>
        <SegmentGroup v-model="answers[trait.id]" class="mt-3" :label="trait.question" :options="OPTIONS" />
        <div aria-live="polite">
          <div v-if="answers[trait.id]" :key="answers[trait.id]" class="mt-3 max-w-2xl animate-reveal">
            <VerdictTag :tone="optionOf(trait.id)!.tone" :label="trait.why[answers[trait.id]!]" class="font-sans" />
          </div>
        </div>
      </div>
    </div>
    <div aria-live="polite" class="mt-8 border-t border-line/50 pt-6">
      <FeedbackBox v-if="verdict" :key="verdict.title" :tone="verdict.tone" :title="verdict.title" :why="verdict.why">
        <p class="mt-3"><strong>Siguiente paso:</strong> {{ verdict.next }}</p>
      </FeedbackBox>
      <p v-else class="text-muted">
        {{ pending === 1 ? 'Falta una respuesta' : `Faltan ${pending} respuestas` }} para saber qué tienes.
      </p>
    </div>
  </div>
</template>
