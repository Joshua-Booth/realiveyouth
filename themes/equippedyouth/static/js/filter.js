var errorDiv = document.getElementById("no-filter-content");
var filter = document.getElementById("filter");
var filterContainer = document.getElementById("filter-container");
var onSavedPage = document.querySelector(".saved-content") != null;


function setFilter(filterName) {
    // Sets the current filter for the content
    var setFilter = document.getElementById("set-filter").children[0];
    if (onSavedPage) {
        errorDiv.textContent = filterName == 'all' ? "No saved posts found." : "No saved " + filterName + " found.";
    }
    else if (filterName == 'all') {
        errorDiv.textContent = "No content found for this category!";
    }
    else {
        errorDiv.textContent = "No " + filterName + " found for this category.";
    }
    // Capitalise first letter of filter
    setFilter.textContent = filterName.charAt(0).toUpperCase() + filterName.slice(1);
}


UIkit.util.on("#filter", 'afterFilter', function() {
    var content = document.getElementById("category-content");
    // Show message if the filter left nothing to show
    var shown = Array.prototype.some.call(content.children, function (item) {
        return getComputedStyle(item).display != "none";
    });
    errorDiv.style.visibility = shown ? "hidden" : "visible";
    errorDiv.style.display = shown ? "none" : "block";
});


window.addEventListener('click', function(e) {
    // Outside element click filter exit
    if (e.target === filterContainer) {
        filterContainer.setAttribute("hidden", "");
    }
});


document.addEventListener('keyup', function(e) {
    // Escape key filter exit
    if (e.keyCode == 27 && filterContainer) {
        filterContainer.setAttribute("hidden", "");
    }
});


// The filter popup comes before its buttons in the page, so opening it moves
// keyboard focus into it, Tab stays inside while it's open, and closing it
// puts focus back on the button that opened it.
var filterOpener = null;

function filterFocusables() {
    return Array.prototype.filter.call(filterContainer.querySelectorAll("a[href], button"), function (item) {
        return item.getClientRects().length > 0;
    });
}

if (filterContainer) {
    new MutationObserver(function () {
        if (filterContainer.hasAttribute("hidden")) {
            var focused = document.activeElement;
            if (filterOpener && filterOpener.focus && (!focused || focused === document.body || filterContainer.contains(focused))) {
                filterOpener.focus();
            }
            filterOpener = null;
        }
        else {
            filterOpener = document.activeElement;
            var current = filterContainer.querySelector(".uk-active > a") || filterFocusables()[0];
            if (current) {
                current.focus();
            }
        }
    }).observe(filterContainer, { attributes: true, attributeFilter: ["hidden"] });

    document.addEventListener("keydown", function (e) {
        if (e.key != "Tab" || filterContainer.hasAttribute("hidden")) {
            return;
        }
        var items = filterFocusables();
        if (!items.length) {
            return;
        }
        var first = items[0];
        var last = items[items.length - 1];
        var focused = document.activeElement;
        if (!filterContainer.contains(focused)) {
            e.preventDefault();
            (e.shiftKey ? last : first).focus();
        }
        else if (e.shiftKey && focused === first) {
            e.preventDefault();
            last.focus();
        }
        else if (!e.shiftKey && focused === last) {
            e.preventDefault();
            first.focus();
        }
    });
}
