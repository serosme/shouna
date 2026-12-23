import type { DropdownMenuItem } from '@nuxt/ui'
import { isEditableContentType } from '#shared/utils/file-types'

export function useFileMenu({ uploadForm, textFileForm, remove }: {
  uploadForm: ReturnType<typeof useFileUploadForm>
  textFileForm: ReturnType<typeof useTextFileForm>
  remove: (pathname: string, type: FileTreeNode['type']) => Promise<unknown>
}) {
  const toast = useToast()

  function download(node: FileTreeNode) {
    if (node.size && node.size > MAX_DOWNLOAD_BYTES) {
      toast.add({ color: 'error', title: 'File is too large to download', description: `Max ${formatBytes(MAX_DOWNLOAD_BYTES)}` })
      return
    }

    const link = document.createElement('a')
    link.href = `/api/files/download?pathname=${encodeURIComponent(node.pathname)}`
    link.download = node.label
    link.click()
  }

  function getMenu(node?: FileTreeNode): DropdownMenuItem[][] {
    if (node?.type === 'folder') {
      return [
        [
          {
            label: 'New',
            icon: 'i-lucide-file-plus-2',
            onSelect() { textFileForm.openCreate(node.pathname) },
          },
          {
            label: 'Upload',
            icon: 'i-lucide-upload',
            onSelect() { uploadForm.open(node.pathname) },
          },
        ],
        [
          {
            label: 'Delete',
            icon: 'i-lucide-trash-2',
            color: 'error',
            onSelect() { remove(node.pathname, node.type) },
          },
        ],
      ]
    }

    if (node?.type === 'file') {
      const items: DropdownMenuItem[] = []
      if (isEditableContentType(node.contentType)) {
        items.push({
          label: 'Edit',
          icon: 'i-lucide-file-pen-line',
          onSelect() { textFileForm.openEdit(node) },
        })
      }
      items.push({
        label: 'Download',
        icon: 'i-lucide-download',
        onSelect() { download(node) },
      })

      return [
        items,
        [
          {
            label: 'Delete',
            icon: 'i-lucide-trash-2',
            color: 'error',
            onSelect() { remove(node.pathname, node.type) },
          },
        ],
      ]
    }

    return [
      [
        {
          label: 'New',
          icon: 'i-lucide-file-plus-2',
          onSelect() { textFileForm.openCreate() },
        },
        {
          label: 'Upload',
          icon: 'i-lucide-upload',
          onSelect() { uploadForm.open() },
        },
      ],
    ]
  }

  return { getMenu }
}
