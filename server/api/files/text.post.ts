import { createError } from 'nuxt/server'

export default defineEventHandler(async (event) => {
  const body = await readValidatedBody(event, value => saveTextFileSchema.parse(value))

  if (await blob.get(body.pathname))
    throw createError({ statusCode: 409, message: 'A file with this name already exists' })

  await blob.put(body.pathname, body.content, { contentType: 'text/plain; charset=utf-8' })
})
