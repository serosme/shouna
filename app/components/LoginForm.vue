<script setup lang="ts">
import type { AuthFormField } from '@nuxt/ui'

const emit = defineEmits<{
  loggedIn: []
}>()

const fields: AuthFormField[] = [
  {
    name: 'password',
    type: 'password',
    label: 'Password',
    placeholder: 'Enter password',
    required: true,
  },
]

const submitting = ref(false)

async function onSubmit({ data }: { data: { password: string } }) {
  if (submitting.value)
    return
  submitting.value = true
  try {
    await apiFetch('/api/auth/login', {
      method: 'POST',
      body: { password: data.password },
    })
    emit('loggedIn')
  }
  finally {
    submitting.value = false
  }
}
</script>

<template>
  <UAuthForm
    title="Login"
    icon="i-lucide-lock"
    :fields="fields"
    :submit="{ label: 'Login', disabled: submitting }"
    class="w-full"
    @submit="onSubmit"
  />
</template>
