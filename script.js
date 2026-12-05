
document.addEventListener("DOMContentLoaded", async function () {

  // =================================
  // 1. CONNECT TO SUPABASE
  // =================================

  const SUPABASE_URL =
    "https://dlehabtstqxoxeqsaapm.supabase.co";

  const SUPABASE_KEY =
    "sb_publishable_uUdI83Nxh2OUUU34FIvJEQ_G_dEHJsu";

  const db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );

  // =================================
  // 2. TELEGRAM CONNECTION
  // =================================

  if (window.Telegram && window.Telegram.WebApp) {
    window.Telegram.WebApp.ready();
    window.Telegram.WebApp.expand();
  }

  // =================================
  // 3. PAGE NAVIGATION
  // =================================

  const navButtons =
    document.querySelectorAll(".bottom-nav button");

  function showPage(page) {

    const stories =
      document.querySelector(".stories-section");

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
    navButtons[0].onclick = () => showPage("home");
  }

  if (navButtons[1]) {
    navButtons[1].onclick = () => showPage("search-page");
  }

  if (navButtons[2]) {
    navButtons[2].onclick = () => showPage("create-page");
  }

  if (navButtons[3]) {
    navButtons[3].onclick = () => showPage("video-page");
  }

  if (navButtons[4]) {
    navButtons[4].onclick = () => showPage("profile-page");
  }

  // =================================
  // 4. SEARCH USERS
  // =================================

  const searchBox = document.getElementById("user-search");
  const searchResults =
    document.getElementById("search-results");

  const users = ["marxq", "john", "alex", "sarah"];

  if (searchBox && searchResults) {

    searchBox.addEventListener("input", function () {

      const searchText = searchBox.value.toLowerCase();

      const matches = users.filter(user =>
        user.includes(searchText)
      );

      searchResults.innerHTML = matches.length
        ? matches.map(user =>
            "<p class='search-result'>@" +
            user + "</p>"
          ).join("")
        : "<p>No users found.</p>";
    });
  }

  // =================================
  // 5. CREATE A POST ELEMENT
  // =================================

  function createPost(postData) {

    const post = document.createElement("article");
    post.className = "post";
    post.dataset.postId = postData.id;

    const username = document.createElement("h3");
    username.textContent = "@marxq";
    post.appendChild(username);

    if (postData.video_url) {

      let media;

      if (postData.media_type === "video") {

        media = document.createElement("video");
        media.controls = true;
        media.playsInline = true;

      } else {

        media = document.createElement("img");
        media.alt = "MARXQ post";
      }

      media.src = postData.video_url;
      media.style.width = "100%";

      post.appendChild(media);
    }

    if (postData.caption) {

      const caption = document.createElement("p");
      caption.textContent = postData.caption;

      post.appendChild(caption);
    }

    const actions = document.createElement("div");
    actions.className = "post-actions";

    const likeButton = document.createElement("button");
    likeButton.className = "like-button";
    likeButton.setAttribute("aria-label", "Like post");

    const liked = localStorage.getItem(
      "marxq-liked-" + postData.id
    ) === "true";

    likeButton.textContent = liked ? "♥" : "♡";

    if (liked) likeButton.classList.add("liked");

    const commentButton = document.createElement("button");
    commentButton.setAttribute("aria-label", "Comment");
    commentButton.textContent = "♧";

    const shareButton = document.createElement("button");
    shareButton.setAttribute("aria-label", "Share");
    shareButton.textContent = "➤";

    actions.appendChild(likeButton);
    actions.appendChild(commentButton);
    actions.appendChild(shareButton);

    post.appendChild(actions);

    const likes = document.createElement("p");
    const likeCount = document.createElement("strong");

    likeCount.className = "like-count";

    const totalLikes = postData.likes_count || 0;

    likeCount.textContent =
      totalLikes + (totalLikes === 1 ? " like" : " likes");

    likes.appendChild(likeCount);
    post.appendChild(likes);

    return post;
  }

  // =================================
  // 6. DISPLAY POSTS
  // =================================

  function displayPost(postData) {

    const feed = document.querySelector(".feed");

    if (!feed) return;

    const post = createPost(postData);

    feed.appendChild(post);

    const profileGrid =
      document.getElementById("my-posts-grid");

    if (profileGrid) {

      profileGrid.prepend(post.cloneNode(true));

      const postCount =
        document.getElementById("post-count");

      if (postCount) {
        postCount.textContent =
          profileGrid.children.length;
      }
    }
  }

  // =================================
  // 7. LOAD SAVED POSTS
  // =================================

  async function loadPosts() {

    const feed = document.querySelector(".feed");

    if (!feed) return;

    feed.innerHTML = "";

    const profileGrid =
      document.getElementById("my-posts-grid");

    if (profileGrid) {
      profileGrid.innerHTML = "";
    }

    const { data, error } = await db
      .from("posts")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {

      console.error("Could not load posts:", error);
      alert("Could not load posts. Please refresh.");
      return;
    }

    data.forEach(displayPost);
  }

  // =================================
  // 8. PUBLISH AND UPLOAD POSTS
  // =================================

  const publishButton =
    document.getElementById("publish-post");

  if (publishButton) {

    publishButton.addEventListener("click", async function () {

      const captionInput =
        document.getElementById("post-caption");

      const imageInput =
        document.getElementById("post-image");

      const caption = captionInput.value.trim();
      const file = imageInput.files[0];

      if (!caption && !file) {
        alert("Please write something or select media.");
        return;
      }

      publishButton.disabled = true;
      publishButton.textContent = "Publishing...";

      let mediaURL = null;
      let mediaType = null;
      let uploadedPath = null;

      try {

        // Upload media to Supabase Storage

        if (file) {

          const safeName = file.name.replace(
            /[^a-zA-Z0-9._-]/g,
            "_"
          );

          const fileName =
            Date.now() + "-" +
            Math.random().toString(36).slice(2) +
            "-" + safeName;

          const { data: uploadData, error: uploadError } =
            await db.storage
              .from("videos")
              .upload(fileName, file, {
                cacheControl: "3600",
                upsert: false,
                contentType: file.type
              });

          if (uploadError) throw uploadError;

          uploadedPath = uploadData.path;

          const { data: urlData } = db.storage
            .from("videos")
            .getPublicUrl(uploadedPath);

          mediaURL = urlData.publicUrl;

          mediaType = file.type.startsWith("video/")
            ? "video"
            : "image";
        }

        // Save post information in database

        const { data: savedPost, error: postError } =
          await db
            .from("posts")
            .insert({
              caption: caption,
              video_url: mediaURL,
              media_type: mediaType,
              likes_count: 0
            })
            .select()
            .single();

        if (postError) {

          if (uploadedPath) {
            await db.storage
              .from("videos")
              .remove([uploadedPath]);
          }

          throw postError;
        }

        // Display the saved post

        displayPost(savedPost);

        captionInput.value = "";
        imageInput.value = "";

        showPage("home");

        alert("Your post has been published!");

      } catch (error) {

        console.error("Publishing error:", error);

        alert(
          "Publishing failed: " +
          (error.message || "Please try again.")
        );

      } finally {

        publishButton.disabled = false;
        publishButton.textContent = "Publish";
      }
    });
  }

  // =================================
  // 9. LIKE POSTS AND SAVE LIKES
  // =================================

  document.addEventListener("click", async function (event) {

    const button = event.target.closest(".like-button");

    if (!button) return;

    const post = button.closest(".post");
    if (!post) return;

    const postId = post.dataset.postId;
    if (!postId) return;

    const likedKey = "marxq-liked-" + postId;

    const wasLiked =
      localStorage.getItem(likedKey) === "true";

    const countElement =
      post.querySelector(".like-count");

    if (!countElement) return;

    const currentCount =
      parseInt(countElement.textContent) || 0;

    const newCount = Math.max(
      0,
      currentCount + (wasLiked ? -1 : 1)
    );

    button.disabled = true;

    const { error } = await db
      .from("posts")
      .update({ likes_count: newCount })
      .eq("id", postId);

    if (error) {

      console.error("Like error:", error);
      alert("Could not save your like.");

    } else {

      if (wasLiked) {
        localStorage.removeItem(likedKey);
      } else {
        localStorage.setItem(likedKey, "true");
      }

      // Update every copy of the post

      document.querySelectorAll(".post").forEach(function (item) {

        if (item.dataset.postId !== postId) return;

        const likeButton =
          item.querySelector(".like-button");

        const likeCount =
          item.querySelector(".like-count");

        if (likeCount) {
          likeCount.textContent =
            newCount +
            (newCount === 1 ? " like" : " likes");
        }

        if (likeButton) {

          likeButton.textContent =
            wasLiked ? "♡" : "♥";

          likeButton.classList.toggle("liked", !wasLiked);
        }
      });
    }

    button.disabled = false;
  });

  // =================================
  // 10. COMMENTS
  // =================================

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

      newComment.textContent =
        "@marxq: " + comment.trim();

      comments.appendChild(newComment);
    }
  });

  // =================================
  // 11. SHARE POSTS
  // =================================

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
        "Copy this post message:",
        shareText + " " + window.location.href
      );
    }
  });

  // =================================
  // 12. EDIT PROFILE BIO
  // =================================

  const editButton =
    document.getElementById("edit-profile");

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

  // =================================
  // 13. START WEBSITE
  // =================================

  showPage("home");

  await loadPosts();

});
