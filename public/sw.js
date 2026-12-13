self.addEventListener("push", (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch { data = { body: event.data ? event.data.text() : "" }; }
  const title = data.title || "Jesús es Rey";
  const options = {
    body: data.body || "Hay una novedad para vos.",
    icon: "/brand/isotipo-clean.png",
    badge: "/brand/isotipo-clean.png",
    data: { url: data.url || "/" },
    tag: data.tag || "jer-notification",
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = event.notification?.data?.url || "/";
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if ("focus" in client) return client.focus().then(() => { if ("navigate" in client) return client.navigate(url); });
      }
      if (clients.openWindow) return clients.openWindow(url);
    })
  );
});
