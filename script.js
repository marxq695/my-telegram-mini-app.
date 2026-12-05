document.addEventListener("DOMContentLoaded", function () {

  // Telegram connection
  if (window.Telegram && window.Telegram.WebApp) {
    window.Telegram.WebApp.ready();
    window.Telegram.WebApp.expand();
  }

  // Page navigation
  const navButtons = document.querySelectorAll(".bottom-nav button");

  function showPage(page) {
    const stories = document.querySelector(".stories-section");
    const feed = document.querySelector(".feed");

    const pages = [
      "search-page",
      "profile-page",
      "create-page",
      "video-page"
    ];

    if (stories) stories.hidden = page !== "home";
    if (feed) feed.hidden = page !== "home";

    pages.forEach(function (id) {
      const section = document.getElementById(id);
      if (section) section.hidden = id !== page;
    });

    window.scrollTo(0, 0);
  }

  if (navButtons[0]) {
    navButtons[0].addEventListener("click", function () {
      showPage("home");
    });
  }

  if (navButtons[1]) {
    navButtons[1].addEventListener("click", function () {
      showPage("search-page");
    });
  }

  if (navButtons[2]) {
    navButtons[2].addEventListener("click", function () {
      showPage("create-page");
    });
  }

  if (navButtons[3]) {
    navButtons[3].addEventListener("click", function () {
      showPage("video-page");
    });
  }

  if (navButtons[4]) {
    navButtons[4].addEventListener("click", function () {
      showPage("profile-page");
    });
  }

  // Search users
  const searchBox = document.getElementById("user-search");
  const searchResults = document.getElementById("search-results");

  const users = ["marxq", "john", "alex", "sarah"];

  if (searchBox && searchResults) {
    searchBox.addEventListener("input", function () {
      const searchText = searchBox.value.toLowerCase();

      const matches = users.filter(function (user) {
        return user.includes(searchText);
      });

      searchResults.innerHTML = matches.length
        ? matches.map(function (user) {
            return "<p class='search-result'>@" + user + "</p>";
          }).join("")
        : "<p>No users found.</p>";
    });
  }

  // Like buttons
  document.addEventListener("click", function (event) {
    const button = event.target.closest(".like-button");
    if (!button) return;

    const post = button.closest(".post");
    if (!post) return;

    const count = post.querySelector(".like-count");
    if (!count) return;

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
// Comment buttons
document.addEventListener("click", function (event) {
  const button = event.target.closest(
    '.post-actions button[aria-label="Comment"]'
  );

  if (!button) return;

  const post = button.closest(".post");
  if (!post) return;

  let comments = post.querySelector(".post-comments");

  if (!comments) {
    comments = document.createElement("div");
    comments.className = "post-comments";
    post.appendChild(comments);
  }

  const comment = prompt("Write your comment:");

  if (comment && comment.trim()) {
    const newComment = document.createElement("p");
    newComment.textContent = "@marxq: " + comment.trim();
    comments.appendChild(newComment);
  }
});

  // Publish posts
  const publishButton = document.getElementById("publish-post");

  if (publishButton) {
    publishButton.addEventListener("click", function () {
      const caption = document.getElementById("post-caption").value.trim();
      const imageInput = document.getElementById("post-image");
      const file = imageInput.files[0];

      if (!caption && !file) {
        alert("Please write something or select a photo or video.");
        return;
      }

      function addPost(mediaURL) {
        const post = document.createElement("article");
        post.className = "post";

        const username = document.createElement("h3");
        username.textContent = "@marxq";
        post.appendChild(username);

        if (mediaURL && file) {
          let media;

          if (file.type.startsWith("video/")) {
            media = document.createElement("video");
            media.controls = true;
            media.playsInline = true;
          } else {
            media = document.createElement("img");
            media.alt = "MARXQ post";
          }

          media.src = mediaURL;
          media.style.width = "100%";
          post.appendChild(media);
        }

        if (caption) {
          const text = document.createElement("p");
          text.textContent = caption;
          post.appendChild(text);
        }

        const actions = document.createElement("div");
        actions.className = "post-actions";

        actions.innerHTML = `
          <button class="like-button" aria-label="Like post">♡</button>
          <button aria-label="Comment">♧</button>
          <button aria-label="Share">➤</button>
        `;

        post.appendChild(actions);

        const likes = document.createElement("p");
        likes.innerHTML = '<strong class="like-count">0 likes</strong>';
        post.appendChild(likes);

        document.querySelector(".feed").prepend(post);

        const profileGrid = document.getElementById("my-posts-grid");

        if (profileGrid) {
          profileGrid.prepend(post.cloneNode(true));
        }

        const postCount = document.getElementById("post-count");

        if (postCount && profileGrid) {
          postCount.textContent = profileGrid.children.length;
        }

        document.getElementById("post-caption").value = "";
        imageInput.value = "";

        showPage("home");
        alert("Your post has been published!");
      }

      if (file) {
        const reader = new FileReader();

        reader.onload = function () {
          addPost(reader.result);
        };

        reader.readAsDataURL(file);
      } else {
        addPost(null);
      }
    });
  }

  // Share posts
  document.addEventListener("click", function (event) {
    const button = event.target.closest(
      '.post-actions button[aria-label="Share"]'
    );

    if (!button) return;

    const post = button.closest(".post");
    if (!post) return;

    const caption = post.querySelector("p");
    const shareText = caption
      ? caption.textContent
      : "Check out this post on MARXQ!";

    if (navigator.share) {
      navigator.share({
        title: "MARXQ post",
        text: shareText,
        url: window.location.href
      }).catch(function () {});
    } else {
      prompt(
        "Copy this post message to share:",
        shareText + " " + window.location.href
      );
    }
  });


  // Edit profile bio
  const editButton = document.getElementById("edit-profile");

  if (editButton) {
    editButton.addEventListener("click", function () {
      const bio = document.querySelector(".profile-bio p");
      if (!bio) return;

      const newBio = prompt(
        "Write your new profile bio:",
        bio.textContent
      );

      if (newBio !== null && newBio.trim() !== "") {
        bio.textContent = newBio.trim();
        alert("Profile updated!");
      }
    });
  }

  // Start on Home
  showPage("home");

});
