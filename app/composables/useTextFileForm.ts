export function useTextFileForm() {
  const modal = reactive({
    open: false,
    mode: 'create' as 'create' | 'edit',
    pathname: '',
    defaultPathname: '',
    content: '',
  })

  function openCreate(defaultPathname = '') {
    modal.mode = 'create'
    modal.defaultPathname = defaultPathname
    modal.content = ''
    modal.open = true
  }

  async function openEdit(node: FileTreeNode) {
    const { content } = await apiFetch('/api/files/text', {
      query: { pathname: node.pathname },
    })
    modal.mode = 'edit'
    modal.pathname = node.pathname
    modal.content = content
    modal.open = true
  }

  return { modal, openCreate, openEdit }
}
