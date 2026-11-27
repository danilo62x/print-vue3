<template>
  <div class="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
    <div class="text-center">
      <h1 class="text-3xl font-bold text-heading">{{ t('contact.title') }}</h1>
      <p class="mt-2 text-muted">{{ t('contact.subtitle') }}</p>
    </div>

    <div class="mt-10 grid gap-8 lg:grid-cols-5">
      <div class="lg:col-span-3">
        <div class="surface-card rounded-2xl border p-6">
          <form class="space-y-4" @submit.prevent="onSubmit">
            <div class="grid gap-4 sm:grid-cols-2">
              <FormField name="name" :label="t('contact.name')" />
              <FormField name="email" :label="t('contact.email')" type="email" />
            </div>
            <FormField name="subject" :label="t('contact.subject')" />
            <FormField name="message" as="textarea" :label="t('contact.message')" :rows="5" />
            <button
              type="submit"
              class="flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600"
            >
              <IconBase name="mail" :size="16" /> {{ t('contact.send') }}
            </button>
          </form>
        </div>
      </div>

      <div class="lg:col-span-2">
        <div class="surface-card rounded-2xl border p-6">
          <h2 class="text-base font-semibold text-heading">{{ t('contact.infoTitle') }}</h2>
          <ul class="mt-4 space-y-4">
            <li v-for="i in info" :key="i.icon" class="flex items-center gap-3">
              <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <IconBase :name="i.icon" :size="18" />
              </span>
              <span class="text-sm text-body">{{ i.text }}</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/yup'
import * as yup from 'yup'
import { usePageTitle } from '@/composables/usePageTitle'
import { useUiStore } from '@/stores/ui'
import FormField from '@/components/ui/FormField.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t } = useI18n()
usePageTitle(computed(() => t('contact.title')))
const ui = useUiStore()

const info = computed(() => [
  { icon: 'map-pin', text: t('contact.address') },
  { icon: 'mail', text: 'contato@graficaexpress.com' },
  { icon: 'phone', text: '(11) 4000-1000' },
  { icon: 'clock', text: t('contact.hours') },
])

const schema = toTypedSchema(
  yup.object({
    name: yup.string().required(t('contact.errors.name')),
    email: yup.string().email(t('contact.errors.email')).required(t('contact.errors.email')),
    subject: yup.string(),
    message: yup.string().required(t('contact.errors.message')),
  })
)

const { handleSubmit, resetForm } = useForm({ validationSchema: schema })

const onSubmit = handleSubmit(() => {
  ui.notifySuccess(t('contact.sent'))
  resetForm()
})
</script>
