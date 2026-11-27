<template>
  <div>
    <PageHeader :title="t('settings.title')" :subtitle="t('settings.subtitle')" />
    <div class="surface-card rounded-2xl border p-5">
      <Tabs :tabs="tabs" :model-value="tab" @update:model-value="tab = $event">
        <!-- Profile -->
        <template #tab-0>
          <div class="grid gap-4 sm:grid-cols-2">
            <div class="space-y-1.5">
              <label class="block text-sm font-medium text-heading">{{ t('settings.profileName') }}</label>
              <input :class="fieldCls" :value="user?.name" />
            </div>
            <div class="space-y-1.5">
              <label class="block text-sm font-medium text-heading">{{ t('settings.profileEmail') }}</label>
              <input :class="fieldCls" type="email" :value="user?.email" />
            </div>
            <div class="space-y-1.5">
              <label class="block text-sm font-medium text-heading">{{ t('settings.profileRole') }}</label>
              <input :class="fieldCls" :value="user?.role" />
            </div>
          </div>
          <div :class="saveCls"><button type="button" :class="saveBtnCls" @click="save">{{ t('common.save') }}</button></div>
        </template>

        <!-- Shop -->
        <template #tab-1>
          <div class="grid gap-4 sm:grid-cols-2">
            <div class="space-y-1.5">
              <label class="block text-sm font-medium text-heading">{{ t('settings.shopName') }}</label>
              <input :class="fieldCls" value="Gráfica Express" />
            </div>
            <div class="space-y-1.5">
              <label class="block text-sm font-medium text-heading">{{ t('settings.shopPhone') }}</label>
              <input :class="fieldCls" value="(11) 4000-1000" />
            </div>
            <div class="space-y-1.5 sm:col-span-2">
              <label class="block text-sm font-medium text-heading">{{ t('settings.shopAddress') }}</label>
              <input :class="fieldCls" value="Av. da Impressão, 1000 — São Paulo, SP" />
            </div>
          </div>
          <div :class="saveCls"><button type="button" :class="saveBtnCls" @click="save">{{ t('common.save') }}</button></div>
        </template>

        <!-- Pricing -->
        <template #tab-2>
          <p class="mb-4 text-sm text-muted">{{ t('settings.pricingIntro') }}</p>
          <div class="grid gap-4 sm:grid-cols-3">
            <div class="space-y-1.5">
              <label class="block text-sm font-medium text-heading">{{ t('settings.pricingMargin') }}</label>
              <input :class="fieldCls" type="number" value="35" />
            </div>
            <div class="space-y-1.5">
              <label class="block text-sm font-medium text-heading">{{ t('settings.pricingUrgent') }}</label>
              <input :class="fieldCls" type="number" value="20" />
            </div>
            <div class="space-y-1.5">
              <label class="block text-sm font-medium text-heading">{{ t('settings.pricingMinOrder') }}</label>
              <input :class="fieldCls" type="number" value="50" />
            </div>
          </div>
          <div :class="saveCls"><button type="button" :class="saveBtnCls" @click="save">{{ t('common.save') }}</button></div>
        </template>

        <!-- Notifications -->
        <template #tab-3>
          <ul class="divide-y divide-themed">
            <li v-for="row in notifRows" :key="row.key" class="flex items-center justify-between py-4">
              <span class="text-sm text-body">{{ row.label }}</span>
              <SwitchToggle :model-value="notifs[row.key]" @update:model-value="notifs[row.key] = $event" />
            </li>
          </ul>
          <div :class="saveCls"><button type="button" :class="saveBtnCls" @click="save">{{ t('common.save') }}</button></div>
        </template>
      </Tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import PageHeader from '@/components/app/PageHeader.vue'
import Tabs, { type TabItem } from '@/components/ui/Tabs.vue'
import SwitchToggle from '@/components/ui/SwitchToggle.vue'

const { t } = useI18n()
usePageTitle(computed(() => t('settings.title')))
const auth = useAuthStore()
const ui = useUiStore()

const user = computed(() => auth.user)
const tab = ref(0)

const fieldCls = 'focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body'
const saveCls = 'mt-6 flex justify-end'
const saveBtnCls = 'rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600'

type NotifKey = 'newOrder' | 'newQuote' | 'stageChange' | 'marketing'
const notifs = ref<Record<NotifKey, boolean>>({ newOrder: true, newQuote: true, stageChange: true, marketing: false })

const notifRows = computed<{ key: NotifKey; label: string }[]>(() => [
  { key: 'newOrder', label: t('settings.notifNewOrder') },
  { key: 'newQuote', label: t('settings.notifNewQuote') },
  { key: 'stageChange', label: t('settings.notifStageChange') },
  { key: 'marketing', label: t('settings.notifMarketing') },
])

const tabs = computed<TabItem[]>(() => [
  { label: t('settings.tabProfile'), icon: 'user' },
  { label: t('settings.tabShop'), icon: 'printer' },
  { label: t('settings.tabPricing'), icon: 'dollar' },
  { label: t('settings.tabNotifications'), icon: 'bell' },
])

function save() {
  ui.notifySuccess(t('settings.saved'))
}
</script>
