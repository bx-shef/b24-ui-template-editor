import { onConnect } from 'y-partykit'

export default class EditorRoom {
  constructor(room) {
    this.room = room
  }

  onConnect(connection) {
    return onConnect(connection, this.room, { persist: { mode: 'snapshot' } })
  }
}
