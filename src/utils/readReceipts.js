const READ_AFTER_MS = 1000;

/** Mock chats: your messages are read once answered, or a moment after sending. */
export function withReadMarks(messages, isMine) {
  let answered = false;
  return messages
    .toReversed()
    .map((message) => {
      if (!isMine(message)) {
        answered = true;
        return message;
      }
      const age = Date.now() - new Date(message.sentAt).getTime();
      return { ...message, read: answered || age > READ_AFTER_MS };
    })
    .toReversed();
}
