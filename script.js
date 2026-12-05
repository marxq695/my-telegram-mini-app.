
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
// Open Search page
document.getElementById("search-nav").addEventListener("click", function () {
  document.querySelector(".stories-section").hidden = true;
  document.querySelector(".feed").hidden = true;
  document.getElementById("search-page").hidden = false;
document.getElementById("create-page").hidden = true;
});

// Return to Home
document.querySelector(".bottom-nav button").addEventListener("click", function () {
  document.querySelector(".stories-section").hidden = false;
  document.querySelector(".feed").hidden = false;
  document.getElementById("search-page").hidden = true;
});
// Search sample users
const searchBox = document.getElementById("user-search");
const searchResults = document.getElementById("search-results");

const users = ["marxq", "john", "alex", "sarah"];

searchBox.addEventListener("input", function () {
  const searchText = searchBox.value.toLowerCase();

  const matches = users.filter(function (user) {
    return user.includes(searchText);
  });

  searchResults.innerHTML = matches.length
    ? matches.m1stap(user => `<p class="search-result">@${user}</p>`).join("")
    : "<p>No users found.</p>";
});
// Open Profile page
document.getElementById("profile-nav").addEventListener("click", function () {
  document.querySelector(".stories-section").hidden = true;
  document.querySelector(".feed").hidden = true;
  document.getElementById("search-page").hidden = true;
  document.getElementById("profile-page").hidden = false;
document.getElementById("create-page").hidden = true;
});
// Return to Home
document.querySelector(".bottom-nav button").addEventListener("click", function () {
  document.querySelector(".stories-section").hidden = false
  document.querySelector(".feed").hidden = false;
  document.getElementById("search-page").hidden = true;
  document.getElementById("profile-page").hidden = true;
});

// Open Create Post page
document.getElementById("create-nav").addEventListener("click", function () {
  document.querySelector(".stories-section").hidden = true;
  document.querySelector(".feed").hidden = true;
  document.getElementById("search-page").hidden = true;
  document.getElementById("profile-page").hidden = true;
  document.getElementById("create-page").hidden = false;
});window.scrollTo(0, 0);
// Publish a new post
document.getElementById("publish-post").addEventListener("click", function () {
  const caption = document.getElementById("post-caption").value.trim();
  const imageInput = document.getElementById("post-image");
  const file = imageInput.files[0];

  if (!caption && !file) {
    alert("Please write something or select a photo.");
    return;
  }

  function addPost(imageURL) {
    const post = document.createElement("div");
    post.className = "post";

    const username = document.createElement("h3");
    username.textContent = "@marxq";
    post.appendChild(username);

    if (imageURL) {
      const image = document.createElement("img");
      image.src = imageURL;
      image.style.width = "100%";
      post.appendChild(image);
    }

    if (caption) {
      const text = document.createElement("p");
      text.textContent = caption;
      post.appendChild(text);
    }

    document.querySelector(".feed").prepend(post);
const profileGrid = document.getElementById("my-posts-grid");

if (profileGrid) {
  const profilePost = post.cloneNode(true);
  profileGrid.prepend(profilePost);
}
    document.getElementById("post-caption").value = "";
    imageInput.value = "";

    document.querySelector(".stories-section").hidden = false;
    document.querySelector(".feed").hidden = false;
    document.getElementById("search-page").hidden = true;
    document.getElementById("profile-page").hidden = true;
    document.getElementById("create-page").hidden = true;

    window.scrollTo(0, 0);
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
// Open Video page
document.querySelectorAll(".bottom-nav button")[3]
  .addEventListener("click", function () {
    document.querySelector(".stories-section").hidden = true;
    document.querySelector(".feed").hidden = true;
    document.getElementById("search-page").hidden = true;
    document.getElementById("profile-page").hidden = true;
    document.getElementById("create-page").hidden = true;
    document.getElementById("video-page").hidden = false;
  });
// Edit profile bio
document.getElementById("edit-profile").addEventListener("click", function () {
  const bio = document.querySelector(".profile-bio p");

  const newBio = prompt("Write your new profile bio:", bio.textContent);

  if (newBio !== null && newBio.trim() !== "") {
    bio.textContent = newBio.trim();
    alert("Profile updated!");
  }
});
