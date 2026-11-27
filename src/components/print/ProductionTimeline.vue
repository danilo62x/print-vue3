<template>
  <ol v-if="orientation === 'vertical'" class="relative space-y-5 pl-2">
    <li v-for="(stage, i) in PRODUCTION_STAGES" :key="stage.id" class="relative flex items-start gap-3">
      <span
        v-if="i < PRODUCTION_STAGES.length - 1"
        class="absolute left-[15px] top-8 h-[calc(100%+4px)] w-0.5"
        :style="{ backgroundColor: i < currentIdx ? stage.color : 'var(--tx-border)' }"
      />
      <span
        class="z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2"
        :style="{
          borderColor: i <= currentIdx ? stage.color : 'var(--tx-border)',
          backgroundColor: i < currentIdx ? stage.color : 'var(--tx-card-bg)',
          color: i < currentIdx ? '#fff' : i === currentIdx ? stage.color : 'var(--tx-text-muted)',
        }"
      >
        <IconBase :name="i < currentIdx ? 'check' : stage.icon" :size="15" />
      </span>
      <div class="pt-1">
        <p class="text-sm font-medium" :class="i === currentIdx ? 'text-heading' : 'text-body'">
          {{ t(`stages.${stage.nameKey}`) }}
        </p>
        <p v-if="i === currentIdx" class="text-xs text-muted">{{ t('production.currentStage') }}</p>
      </div>
    </li>
  </ol>

  <div v-else class="flex items-center">
    <div v-for="(stage, i) in PRODUCTION_STAGES" :key="stage.id" class="flex flex-1 items-center last:flex-none">
      <div class="flex flex-col items-center gap-1.5">
        <span
          class="flex h-8 w-8 items-center justify-center rounded-full border-2"
          :style="{
            borderColor: i <= currentIdx ? stage.color : 'var(--tx-border)',
            backgroundColor: i < currentIdx ? stage.color : 'var(--tx-card-bg)',
            color: i < currentIdx ? '#fff' : i === currentIdx ? stage.color : 'var(--tx-text-muted)',
          }"
        >
          <IconBase :name="i < currentIdx ? 'check' : stage.icon" :size="14" />
        </span>
        <span class="text-[11px] font-medium" :class="i === currentIdx ? 'text-heading' : 'text-muted'">
          {{ t(`stages.${stage.nameKey}`) }}
        </span>
      </div>
      <span
        v-if="i < PRODUCTION_STAGES.length - 1"
        class="mx-1 mb-5 h-0.5 flex-1"
        :style="{ backgroundColor: i < currentIdx ? stage.color : 'var(--tx-border)' }"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { PRODUCTION_STAGES, stageIndex } from '@/data/stages'
import type { ProductionStage } from '@/data/types'
import IconBase from '@/components/ui/IconBase.vue'

const props = withDefaults(
  defineProps<{
    current: ProductionStage
    orientation?: 'horizontal' | 'vertical'
  }>(),
  { orientation: 'horizontal' }
)

const { t } = useI18n()
const currentIdx = computed(() => stageIndex(props.current))
</script>
