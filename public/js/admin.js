(function () {
  // confirm destructive actions
  document.querySelectorAll('form[data-confirm]').forEach(function (f) {
    f.addEventListener('submit', function (e) { if (!confirm(f.dataset.confirm)) e.preventDefault(); });
  });

  // read coordinates from a pasted Google Maps link
  var link = document.getElementById('mapLink');
  if (link) link.addEventListener('input', function () {
    var m = link.value.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || link.value.match(/[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/) || link.value.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
    if (m) { document.getElementById('lat').value = m[1]; document.getElementById('lng').value = m[2]; }
  });

  // drag to reorder photos
  var list = document.getElementById('imgList'), order = document.getElementById('imgOrder'), dragged = null;
  if (list) {
    list.addEventListener('dragstart', function (e) { dragged = e.target.closest('li'); if (dragged) dragged.classList.add('drag'); });
    list.addEventListener('dragend', function () { if (dragged) dragged.classList.remove('drag'); dragged = null; sync(); });
    list.addEventListener('dragover', function (e) {
      e.preventDefault();
      var over = e.target.closest('li'); if (!over || !dragged || over === dragged) return;
      var r = over.getBoundingClientRect();
      list.insertBefore(dragged, (e.clientX - r.left) > r.width / 2 ? over.nextSibling : over);
    });
    function sync() {
      order.value = Array.prototype.map.call(list.children, function (li) { return li.dataset.id; }).join(',');
      Array.prototype.forEach.call(list.children, function (li, i) { li.style.borderColor = i === 0 ? '#B8862B' : ''; });
    }
  }
})();
