import { computed, onMounted, reactive, ref, watch, type ComputedRef } from 'vue';
import { emptyStore, parseStore, STORE_KEY, type StoreState } from '@/lib/store';

// One store per page, shared by every island.
const state = reactive<StoreState>(emptyStore());
/** False when the browser refuses to save (private mode, full storage). */
const saves = ref(true);
let loaded = false;

function load(): void {
  if (loaded) return;
  loaded = true;
  try {
    Object.assign(state, parseStore(localStorage.getItem(STORE_KEY)));
  } catch {
    saves.value = false;
  }
  watch(
    state,
    () => {
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify(state));
        saves.value = true;
      } catch {
        saves.value = false;
      }
    },
    { deep: true },
  );
  // Another tab saved: take its version instead of overwriting it later.
  window.addEventListener('storage', (event) => {
    if (event.key === STORE_KEY) Object.assign(state, parseStore(event.newValue));
  });
}

/**
 * `store` is empty until this component mounts, even if another island already
 * loaded the data. That keeps the first client render equal to the static HTML.
 */
export function useStore(): { store: ComputedRef<StoreState>; ready: typeof saves; saves: typeof saves } {
  const ready = ref(false);
  const blank = emptyStore();
  onMounted(() => {
    load();
    ready.value = true;
  });
  return { store: computed(() => (ready.value ? state : blank)), ready, saves };
}
