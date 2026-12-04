const loadButton = document.getElementById("load");
loadButton.addEventListener("click", async () => {
  const password = document.getElementById("password").value;
  const box = document.getElementById("status");
  if (!password) { box.textContent = "Admin password লিখো।"; return; }
  loadButton.disabled = true;
  loadButton.textContent = "Loading...";
  box.textContent = "সার্ভার থেকে তথ্য আনা হচ্ছে...";
  try {
    const response = await fetch("/api/status", { headers: { "x-admin-password": password } });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Request failed");
    box.innerHTML = `<div><b>API configured:</b> ${data.configured ? "Yes" : "No — Render Environment Variables সেট করো"}</div>`;
    if (!data.events.length) box.innerHTML += "<p>এখনো কোনো webhook event নেই।</p>";
    for (const event of data.events) {
      const item = document.createElement("div");
      item.className = "event";
      const title = document.createElement("b");
      title.textContent = event.type || "event";
      const detail = document.createElement("div");
      detail.textContent = `${event.time || ""} ${event.from || event.to || ""} ${event.message || event.detail || ""}`;
      item.append(title, detail);
      box.append(item);
    }
  } catch (error) {
    box.textContent = error.message === "Unauthorized" ? "ভুল Admin password।" : error.message;
  } finally {
    loadButton.disabled = false;
    loadButton.textContent = "Load status";
  }
});
