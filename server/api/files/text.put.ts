import { createError } from 'nuxt/server'
import { isEditableContentType } from '#shared/utils/file-types'

export default defineEventHandler(async (event) => {
  const body = await readValidatedBody(event, value => updateTextFileSchema.parse(value))
  const file = await blob.get(body.sourcePathname)
  if (!file)
    throw createError({ statusCode: 404, message: 'File not found' })
  if (!isEditableContentType(file.type))
    throw createError({ statusCode: 415, message: 'File is not editable' })

  if (body.pathname !== body.sourcePathname && await blob.get(body.pathname))
    throw createError({ statusCode: 409, message: 'A file with this name already exists' })

  await blob.put(body.pathname, body.content, { contentType: file.type || 'text/plain; charset=utf-8' })
  if (body.pathname !== body.sourcePathname)
    await blob.del(body.sourcePathname)
})
