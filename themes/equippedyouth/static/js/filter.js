var errorDiv = document.getElementById("no-filter-content");
var filter = document.getElementById("filter");
var filterContainer = document.getElementById("filter-container");


function setFilter(filterName) {
    // Sets the current filter for the content
    var setFilter = document.getElementById("set-filter").children[0];
    if (filterName == 'all') {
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
