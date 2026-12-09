import { onConnect } from 'y-partykit'

// Документы демо не хранятся бессрочно: комната стирается через сутки после последнего подключения.
const RETENTION_MS = 24 * 60 * 60 * 1000

export default class EditorRoom {
  constructor(room) {
    this.room = room
  }

  async onConnect(connection) {
    await this.room.storage.setAlarm(Date.now() + RETENTION_MS)
    return onConnect(connection, this.room, { persist: { mode: 'snapshot' } })
  }

  async onClose() {
    // Срок отсчитывается от последней активности: при выходе последнего участника он начинается заново.
    await this.room.storage.setAlarm(Date.now() + RETENTION_MS)
  }

  async onAlarm() {
    // Пока в комнате кто-то есть, документ остаётся и срок переносится.
    if ([...this.room.getConnections()].length) {
      await this.room.storage.setAlarm(Date.now() + RETENTION_MS)
      return
    }
    await this.room.storage.deleteAll()
  }
}
