
document.addEventListener("DOMContentLoaded", function () {

  // Connect to Telegram
  if (window.Telegram && window.Telegram.WebApp) {
    window.Telegram.WebApp.ready();
    window.Telegram.WebApp.expand();
  }

  // Make like buttons work
  const likeButtons = document.querySelectorAll(".like-button");

  likeButtons.forEach(function (button) {

    button.addEventListener("click", function () {

      const post = button.closest(".post");
      const count = post.querySelector(".like-count");

      let likes = parseInt(count.textContent) || 0;

      if (button.classList.contains("liked")) {
        likes--;
        button.classList.remove("liked");
        button.textContent = "♡";
      } else {
        likes++;
        button.classList.add("liked");
        button.textContent = "♥";
      }

      count.textContent = likes + (likes === 1 ? " like" : " likes");

    });

  });

});
