const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');
const resultsMessage = document.getElementById('resultsMessage');
// Filter dropdown
const filterButton = document.getElementById('filterButton');
const filterDropdown = document.getElementById('filterDropdown');

filterButton.addEventListener('click', function() {
    filterDropdown.classList.toggle('active');
});

document.addEventListener('click', function(event) {
    if (
        !filterDropdown.contains(event.target) &&
        !filterButton.contains(event.target)
    ) {
        filterDropdown.classList.remove('active');
    }
});