// The save buttons are divs, so Enter and Space need to press them like real
// buttons do: Enter when it goes down and Space when it comes up. Neither key
// scrolls the page, even when held.
var spacePressedOn = null;

function isDivButton(element) {
    return element.tagName != "BUTTON" && element.getAttribute && element.getAttribute("role") == "button";
}

document.addEventListener("keydown", function (e) {
    if ((e.key != "Enter" && e.key != " ") || !isDivButton(e.target)) {
        return;
    }
    e.preventDefault();
    if (e.key == " ") {
        spacePressedOn = e.target;
    }
    else if (!e.repeat) {
        e.target.click();
    }
});

document.addEventListener("keyup", function (e) {
    if (e.key != " ") {
        return;
    }
    if (e.target === spacePressedOn) {
        e.preventDefault();
        e.target.click();
    }
    spacePressedOn = null;
});


function hideMoreButton() {
    var button = document.getElementById("moreButton");
    if (button.style.display === "none") {
        button.style.display = "block";
    }
    else {
        button.style.display = "none";
    }
}


function copyLink(copyText) {
    navigator.clipboard.writeText(copyText).then(function() {
        console.log('Async: Copying to clipboard was successful!');
      }, function(err) {
        console.error('Async: Could not copy text: ', err);
      });
}


function savePost(title, category, type) {
    var post = [title, category, type];

    if (localStorage.getItem("posts") == null || localStorage.getItem("posts") == "[]") {
        var posts = [];
        localStorage.setItem("posts", JSON.stringify(posts));
    }

    var storedPosts = JSON.parse(localStorage.getItem("posts"));

    for (let index = 0; index < storedPosts.length; index++) {
        var element = storedPosts[index];
        var unsave = false;

        if (element.toString() == post.toString()) {
            unsave = true;
            console.log("Unsaving Post...");
            storedPosts.splice(index, 1);

            showSaveMessage(false);

            if (window.location.pathname == "/saved/" || window.location.pathname == "/saved") {
                window.location.reload(false);
            }
            break;
        }
    }

    if (!unsave && post != "[]") {
        console.log("Saving post '" + title + "'.");
        storedPosts.push(post);
        showSaveMessage(true);
    }

    localStorage.removeItem("posts");
    localStorage.setItem("posts", JSON.stringify(storedPosts));

    if (window.location.pathname == "/saved/" || window.location.pathname == "/saved") {
        loadSavedPosts();
    }
    showSavedPosts();
}


// Says a post was added to or removed from the Saved page, with the bookmark filled in or empty to match the save button
function showSaveMessage(saved) {
    var bookmark = '<svg width="10" height="16" viewBox="0 0 102.17 157.73" aria-hidden="true" focusable="false"><path d="M95.67,136.73V26.45c0-11-8.08-19.95-18-19.95H24.54c-10,0-18,8.93-18,19.95V136.73L51.09,71.61Z" fill="' + (saved ? '#fff' : 'none') + '" stroke="#fff" stroke-width="13"/></svg>';
    UIkit.notification.closeAll(null, true);
    UIkit.notification({
        message: bookmark + (saved ? 'Added to Saved' : 'Removed from Saved'),
        pos: 'bottom-center',
        timeout: 3000
    });
}


// Fills in the save button of each post that's already saved
function showSavedPosts() {
    var saved;
    try {
        saved = JSON.parse(localStorage.getItem("posts") || "[]").map(String);
    }
    catch (e) {
        return;
    }
    document.querySelectorAll("[aria-pressed][data-title]").forEach(function (button) {
        var isSaved = saved.indexOf([button.dataset.title, button.dataset.category, button.dataset.type].toString()) != -1;
        button.setAttribute("aria-pressed", isSaved);
        button.classList.toggle("is-saved", isSaved);
    });
}

showSavedPosts();
// Catches saves made in another tab, or on a post before coming back to this page
window.addEventListener("storage", showSavedPosts);
window.addEventListener("pageshow", showSavedPosts);


// Maps each post's section and title to its address, from the search index.
var postPaths;

function loadPostPaths() {
    if (!postPaths) {
        postPaths = fetch("/index.json")
            .then(function (response) { return response.json(); })
            .then(function (pages) {
                var paths = {};
                pages.forEach(function (page) {
                    var path = new URL(page.permalink).pathname;
                    paths[path.split("/")[1] + "|" + page.title] = path;
                });
                return paths;
            })
            .catch(function () { return {}; });
    }
    return postPaths;
}


function loadSavedPosts() {
    if (localStorage.getItem("posts") == null || localStorage.getItem("posts") == "[]") {
        var posts = [];
        localStorage.setItem("posts", JSON.stringify(posts));
    }
    var storedPosts = JSON.parse(localStorage.getItem("posts"));

    var content = document.getElementById("category-content");
    var cards = [];

    for (let index = 0; index < storedPosts.length; index++) {
        var element = storedPosts[index];
        var title = element[0];
        var category = element[1];
        var type = element[2];
        
        var savedPost = title.replace(/\W+/g, '-').toLowerCase();

        if (savedPost[savedPost.length - 1] == '-') {
            savedPost = savedPost.substring(0, savedPost.length - 1);
        }

        var path = "/" + type + "/" + savedPost + "/";

        // Saved Post
        var li = document.createElement("li");
        li.setAttribute("data-type", type);
        li.classList.add("uk-list");
        li.style.marginBottom = "50px";

        // Post Link
        var postLink = document.createElement("a");
        postLink.className += "uk-link-reset";
        postLink.setAttribute("href", path);

        // Post Container
        var liContainer = document.createElement("div");
        liContainer.textContent = title;
        liContainer.className += "uk-padding border-rounded uk-box-shadow-large";
        postLink.appendChild(liContainer);

        // Type Label
        var typeLabel = document.createElement("div");
        typeLabel.className += "uk-overlay uk-light uk-text-left uk-text-bottom type small-shadow";
        
        var typeLink = document.createElement("a");
        typeLink.className += "uk-link-reset";

        if (type == "bible_verses") {
            typeLink.textContent = "Bible Verse";
        }
        else {
            typeLink.textContent = type.charAt(0).toUpperCase() + type.slice(1);
        }
        
        typeLink.setAttribute("href", path);
        typeLabel.appendChild(typeLink);

        // Category Label
        var categoryLabel = document.createElement("div");
        categoryLabel.className += "uk-overlay uk-light uk-text-left uk-text-bottom category small-shadow";
        var categoryLink = document.createElement("a");
        categoryLink.className += "uk-link-reset";
        categoryLink.textContent = category.charAt(0).toUpperCase() + category.slice(1);
        categoryLink.setAttribute("href", "../categories/" + category);
        categoryLabel.appendChild(categoryLink);

        // Save Button
        var saveLink = document.createElement("a");
        saveLink.setAttribute("role", "button");
        saveLink.setAttribute("tabindex", "0");
        saveLink.setAttribute("aria-label", "Remove from saved");
        saveLink.addEventListener("click", savePost.bind(null, title, category, type));
        var save = document.createElement("div");
        save.className += "uk-overlay uk-light uk-text-left uk-text-bottom save small-shadow uk-border-circle is-saved";
        var saveIcon = document.createElement("img");
        saveIcon.className += "uk-image";
        saveIcon.setAttribute("src", "../img/Save.svg");
        saveIcon.setAttribute("alt", "");
        save.appendChild(saveIcon);
        saveLink.appendChild(save);

        // Share Button
        var shareLink = document.createElement("a");
        shareLink.setAttribute("uk-toggle", "target: #share-modal");
        shareLink.dataset.type = type;
        shareLink.dataset.post = savedPost;
        shareLink.dataset.title = title;
        shareLink.addEventListener("click", shareSavedCard);
        shareLink.setAttribute("href", "#");
        
        var share = document.createElement("div");
        share.className += "uk-overlay uk-light uk-text-left uk-text-bottom share small-shadow uk-border-circle";
        
        var shareIcon = document.createElement("img");
        shareIcon.className += "uk-image";
        shareIcon.setAttribute("src", "../img/Share.svg");
        shareIcon.setAttribute("alt", "Share");
        share.appendChild(shareIcon);
        shareLink.appendChild(share);

        li.appendChild(typeLabel);
        li.appendChild(postLink);
        li.appendChild(categoryLabel);
        li.appendChild(saveLink);
        li.appendChild(shareLink);
        
        content.appendChild(li);
        cards.push({ key: type + "|" + title, links: [postLink, typeLink], share: shareLink });
    }

    var empty = content.childElementCount == 0;
    errorDiv.style.display = empty ? "block" : "none";
    errorDiv.style.visibility = empty ? "visible" : "hidden";

    // Saved posts only store their title, and the address made from it above
    // is wrong for some posts, so correct each card once the search index loads.
    if (cards.length && window.fetch) {
        loadPostPaths().then(function (paths) {
            cards.forEach(function (card) {
                var path = paths[card.key];
                if (path) {
                    card.links.forEach(function (link) { link.setAttribute("href", path); });
                    card.share.dataset.post = path.split("/")[2];
                }
            });
        });
    }
}


function shareSavedCard() {
    shareSavedPost(this.dataset.type, this.dataset.post, this.dataset.title);
}


function shareSavedPost(type, post, title) {
    // Share Overlay Links
    var linkShare = document.getElementById("link-share");
    var facebookShare = document.getElementById("facebook-share");
    var twitterShare = document.getElementById("twitter-share");
    var emailShare = document.getElementById("email-share");
    var smsShare = document.getElementById("sms-share");

    linkShare.setAttribute("onclick", `copyLink('${window.location.origin}/${type}/${post}');`);
    facebookShare.setAttribute("href", `${'https://facebook.com/sharer.php?u='}${window.location.origin}/${type}/${post}`);
    twitterShare.setAttribute("href", `${'https://twitter.com/intent/tweet?url='}${window.location.origin}/${type}/${post}`);
    var subject = title ? "subject=" + encodeURIComponent(title) + "&" : "";
    emailShare.setAttribute("href", `mailto:?${subject}body=${window.location.origin}/${type}/${post}`);
    smsShare.setAttribute("href", `sms:?&body=${window.location.origin}/${type}/${post}`);
}
