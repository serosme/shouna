<script setup lang="ts">
import { z } from 'zod'

const props = defineProps<{
  defaultPathname: string
  upload: (pathname: string, file: File) => Promise<void>
}>()

const emit = defineEmits<{
  saved: []
}>()

const open = defineModel<boolean>('open', { required: true })

const fileInput = useTemplateRef<HTMLInputElement>('fileInput')
const file = ref<File>()
const pathname = ref('')
const defaultFolder = ref('')
const submitting = ref(false)
const formRef = useTemplateRef<{ submit: () => Promise<void> }>('formRef')

watch(open, (isOpen) => {
  if (isOpen) {
    defaultFolder.value = props.defaultPathname.replace(/\\/g, '/').replace(/^\/+|\/+$/g, '')
    pathname.value = ''
    file.value = undefined
  }
})

const target = computed(() => pathname.value.trim().replace(/\\/g, '/').replace(/^\/+|\/+$/g, ''))
const formSchema = z.object({
  target: z.string().trim().min(1, 'File path is required'),
})

function pickFile(event: Event) {
  const input = event.target as HTMLInputElement
  const selected = input.files?.[0]
  file.value = selected
  if (selected) {
    const currentPath = pathname.value.replace(/\\/g, '/').replace(/^\/+|\/+$/g, '')
    let folder = defaultFolder.value
    if (currentPath.includes('/'))
      folder = currentPath.slice(0, currentPath.lastIndexOf('/'))
    pathname.value = selected.name
    if (folder)
      pathname.value = `${folder}/${selected.name}`
  }
  input.value = ''
}

async function handleSubmit() {
  if (!file.value || submitting.value)
    return
  submitting.value = true
  try {
    const filename = target.value.split('/').pop()!
    let uploadFile = file.value
    if (filename !== file.value.name)
      uploadFile = new File([file.value], filename, { type: file.value.type, lastModified: file.value.lastModified })
    await props.upload(target.value, uploadFile)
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
    title="Upload File"
    :close="!submitting"
    :dismissible="!submitting"
    :ui="{ content: 'max-w-xl' }"
  >
    <template #body>
      <UForm ref="formRef" :state="{ target }" :schema="formSchema" :disabled="submitting" class="space-y-4" @submit="handleSubmit">
        <UFormField label="File" required>
          <div class="flex items-center gap-2">
            <UButton
              icon="i-lucide-file-plus"
              color="neutral"
              variant="outline"
              label="Choose File"
              class="cursor-pointer"
              :disabled="submitting"
              @click="fileInput?.click()"
            />
            <span class="truncate text-sm text-muted">
              {{ file?.name || 'No file chosen' }}
            </span>
          </div>
          <input ref="fileInput" type="file" class="hidden" :disabled="submitting" @change="pickFile">
        </UFormField>
        <UFormField label="File path" name="target" required>
          <UInput v-model="pathname" class="w-full" :disabled="submitting || !file" />
        </UFormField>
      </UForm>
    </template>
    <template #footer>
      <div class="flex justify-end gap-2 w-full">
        <UButton :disabled="!file || !target || submitting" @click="formRef?.submit()">
          Upload
        </UButton>
      </div>
    </template>
  </UModal>
</template>
