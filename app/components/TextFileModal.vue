<script setup lang="ts">
const props = defineProps<{
  mode: 'create' | 'edit'
  pathname: string
  defaultPathname: string
  content: string
}>()

const emit = defineEmits<{
  saved: []
}>()

const open = defineModel<boolean>('open', { required: true })
const submitting = ref(false)
const pathname = ref('')
const text = ref('')

watch(open, (isOpen) => {
  if (!isOpen)
    return
  text.value = props.content
  if (props.mode === 'edit') {
    pathname.value = props.pathname
    return
  }

  const defaultPathname = props.defaultPathname.replace(/\\/g, '/').replace(/^\/+|\/+$/g, '')
  pathname.value = defaultPathname
    ? `${defaultPathname}/`
    : ''
})

const target = computed(() => pathname.value.trim().replace(/\\/g, '/').replace(/^\/+|\/+$/g, ''))

async function save() {
  if (submitting.value)
    return
  submitting.value = true
  try {
    const body: { pathname: string, content: string, sourcePathname?: string } = {
      pathname: target.value,
      content: text.value,
    }
    if (props.mode === 'edit')
      body.sourcePathname = props.pathname

    await apiFetch('/api/files/text', {
      method: props.mode === 'create'
        ? 'POST'
        : 'PUT',
      body,
    })
    emit('saved')
    open.value = false
  }
  finally {
    submitting.value = false
  }
}
</script>

<template>
  <UModal
    v-model:open="open"
    :title="mode === 'create' ? 'New' : 'Edit'"
    :close="!submitting"
    :dismissible="!submitting"
    :ui="{
      content: 'h-[min(70dvh,52rem)] max-w-4xl',
      body: 'flex min-h-0 flex-1 flex-col overflow-hidden',
    }"
  >
    <template #body>
      <div class="flex min-h-0 flex-1 flex-col gap-4">
        <UFormField label="File path" required>
          <UInput v-model="pathname" class="w-full" :disabled="submitting" />
        </UFormField>
        <UFormField
          label="Content"
          class="flex min-h-0 flex-1 flex-col"
          :ui="{ container: 'relative flex min-h-0 flex-1 flex-col' }"
        >
          <UTextarea
            v-model="text"
            :rows="12"
            class="h-full min-h-0 w-full"
            :disabled="submitting"
            :ui="{
              root: 'flex h-full min-h-0 w-full',
              base: 'h-full min-h-0 resize-none overflow-y-auto font-mono',
            }"
          />
        </UFormField>
      </div>
    </template>
    <template #footer>
      <div class="flex w-full justify-end">
        <UButton :disabled="!target || submitting" @click="save">
          Save
        </UButton>
      </div>
    </template>
  </UModal>
</template>
