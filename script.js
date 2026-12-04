document.addEventListener("DOMContentLoaded", function () {
  const button = document.getElementById("startButton");
  const message = document.getElementById("message");

  button.addEventListener("click", function () {
    message.textContent = "Welcome! Your Mini App is working successfully 🎉";
  });

  if (window.Telegram && window.Telegram.WebApp) {
    window.Telegram.WebApp.ready();
  }
});
