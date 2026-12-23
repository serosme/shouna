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
const filename = ref('')
const text = ref('')

watch(open, (isOpen) => {
  if (!isOpen)
    return
  text.value = props.content
  filename.value = ''
})

const target = computed(() => {
  const prefix = props.defaultPathname.replace(/\\/g, '/').replace(/^\/+|\/+$/g, '')
  const name = filename.value.trim()
  if (prefix)
    return `${prefix}/${name}`
  return name
})

async function save() {
  if (submitting.value)
    return
  submitting.value = true
  try {
    await apiFetch('/api/files/text', {
      method: props.mode === 'create'
        ? 'POST'
        : 'PUT',
      body: {
        pathname: props.mode === 'create'
          ? target.value
          : props.pathname,
        content: text.value,
      },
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
    :ui="{ content: 'max-w-4xl' }"
  >
    <template #body>
      <div class="max-h-[70dvh] space-y-4 overflow-y-auto">
        <template v-if="mode === 'create'">
          <UFormField label="File name" required>
            <UInput v-model="filename" class="w-full" />
          </UFormField>
          <UFormField label="Path">
            <UInput :model-value="target" class="w-full" readonly />
          </UFormField>
        </template>
        <UFormField v-else label="File">
          <UInput :model-value="pathname" class="w-full" readonly />
        </UFormField>
        <UFormField label="Content">
          <UTextarea
            v-model="text"
            :rows="12"
            autoresize
            class="max-h-[calc(70dvh-10rem)] w-full font-mono"
          />
        </UFormField>
      </div>
    </template>
    <template #footer>
      <div class="flex w-full justify-end">
        <UButton :disabled="(mode === 'create' && !filename.trim()) || submitting" @click="save">
          Save
        </UButton>
      </div>
    </template>
  </UModal>
</template>
