export const project = {
  name: 'SecretBox',
  port: 4313,
  table: 'boxes',
  async detail(c, id, row) {
    const letters = await Promise.all(
      Array.from({ length: Number(row.total) }, (_, n) => c.read('letters', id, n + 1)),
    )
    return { letters: letters.reverse() }
  },
  actions: {
    register: (c, a, label, pubkey) => c.write(a, 'register', [label, pubkey]),
    deliver: (c, a, id, payload) => c.write(a, 'deliver', [id, payload]),
  },
}
