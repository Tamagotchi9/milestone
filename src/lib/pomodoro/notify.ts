const isSupported = () => typeof Notification !== 'undefined'

export const requestNotificationPermission = () => {
  if (!isSupported() || Notification.permission !== 'default') return
  void Notification.requestPermission()
}

export const showNotification = (title: string, body: string) => {
  if (!isSupported() || Notification.permission !== 'granted') return
  new Notification(title, { body, tag: 'milestone-pomodoro' })
}
