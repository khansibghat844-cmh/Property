/* ==========================================================================
   Multan Luxury Residencia — 3D Society + 2D Map + Separate House Portal
   ========================================================================== */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const data = window.SOCIETY_DATA;
    const houses = data.houses;

    function loadSavedStatuses() {
      try {
        const raw = localStorage.getItem('multan_50_statuses');
        if (!raw) return;
        const map = JSON.parse(raw);
        houses.forEach((h) => {
          if (map[h.id]) h.status = map[h.id];
        });
      } catch (e) {}
    }

    function saveStatuses() {
      try {
        const map = {};
        houses.forEach((h) => { map[h.id] = h.status; });
        localStorage.setItem('multan_50_statuses', JSON.stringify(map));
      } catch (e) {}
    }

    loadSavedStatuses();

    let activeFilter = 'all';
    let searchQuery = '';
    let activeView = '3d';
    let currentHouse = null;
    let activeFloor = 'ground';
    let society3d = null;
    let autoOrbitOn = false;
    let eveningOn = false;

    const browseSection = document.getElementById('browse-section');
    const detailSection = document.getElementById('detail-portion');
    const view3dEl = document.getElementById('view-3d');
    const mapViewEl = document.getElementById('map-view');
    const gridViewEl = document.getElementById('grid-view');
    const toolbarEl = document.getElementById('toolbar-wrap');

    const statTotalEl = document.getElementById('stat-total');
    const statAvailEl = document.getElementById('stat-avail');
    const statSoldEl = document.getElementById('stat-sold');
    const tooltipEl = document.getElementById('house-3d-tooltip');

    function matchesFilter(h) {
      if (activeFilter === '3.5' && h.marla !== '3.5') return false;
      if (activeFilter === '4' && h.marla !== '4') return false;
      if (activeFilter === 'available' && h.status !== 'available') return false;
      if (activeFilter === 'sold' && h.status !== 'sold') return false;
      if (searchQuery) {
        const hay = `${h.id} ${h.marlaLabel} ${h.block} ${h.street} ${h.feature}`.toLowerCase();
        if (!hay.includes(searchQuery)) return false;
      }
      return true;
    }

    function updateCounters() {
      const total = houses.length;
      const soldCount = houses.filter((h) => h.status === 'sold').length;
      const availCount = total - soldCount;
      statTotalEl.textContent = `Total: ${total} Houses (25×3.5M • 25×4M)`;
      statAvailEl.textContent = `Available: ${availCount}`;
      statSoldEl.textContent = `Sold: ${soldCount}`;
    }

    function buildMapTileHTML(h) {
      const match = matchesFilter(h);
      const isSold = h.status === 'sold';
      const classes = [
        'map-house',
        h.marla === '4' ? 'm4' : 'm35',
        h.isCorner ? 'is-corner' : '',
        !match ? 'dimmed' : '',
        (searchQuery && match) ? 'highlighted' : ''
      ].filter(Boolean).join(' ');

      return `
        <button type="button" class="${classes}" data-house-id="${h.id}" aria-label="${h.id} ${h.marlaLabel} ${isSold ? 'Sold' : 'Available'}">
          <div class="map-house-thumb">
            <img src="${h.thumb}" alt="${h.id} ${h.marlaLabel}">
            ${isSold ? '<div class="sold-overlay"><span class="sold-stamp">SOLD</span></div>' : ''}
          </div>
          <div class="map-house-meta">
            <div class="mh-num">
              <span>${h.id}</span>
              <span class="mh-size">${h.marla}M</span>
            </div>
            <div class="mh-tag">${h.feature}</div>
            <div class="mh-status" style="${isSold ? 'color:#C62828;' : ''}">${isSold ? 'SOLD' : h.price}</div>
          </div>
        </button>
      `;
    }

    function render2DMap() {
      const row1 = houses.slice(0, 13).map(buildMapTileHTML).join('');
      const row2 = houses.slice(13, 25).map(buildMapTileHTML).join('');
      const row3 = houses.slice(25, 38).map(buildMapTileHTML).join('');
      const row4 = houses.slice(38, 50).map(buildMapTileHTML).join('');

      document.getElementById('map-row-1').innerHTML = row1;
      document.getElementById('map-row-2').innerHTML = row2 + `
        <div class="amenity-tile">
          <strong>Central Park &amp; Masjid</strong>
          <span>Block A Green Lawn</span>
        </div>
      `;
      document.getElementById('map-row-3').innerHTML = row3;
      document.getElementById('map-row-4').innerHTML = row4 + `
        <div class="amenity-tile">
          <strong>Family Park &amp; Plaza</strong>
          <span>Block B Gazebo</span>
        </div>
      `;
    }

    function renderPhotoGrid() {
      const filtered = houses.filter(matchesFilter);
      if (filtered.length === 0) {
        gridViewEl.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:48px 16px; background:#FFFFFF; border-radius:8px;">No houses match your filter or search.</div>';
        return;
      }

      gridViewEl.innerHTML = filtered.map((h) => {
        const isSold = h.status === 'sold';
        return `
          <button type="button" class="grid-house-card" data-house-id="${h.id}">
            <div class="grid-house-photo">
              <img src="${h.thumb}" alt="${h.id} ${h.marlaLabel}">
              ${isSold ? '<div class="sold-overlay"><span class="sold-stamp" style="font-size:1.1rem; padding:5px 18px;">SOLD</span></div>' : ''}
            </div>
            <div class="grid-house-body">
              <div class="grid-house-top">
                <strong>House ${h.id} • ${h.stories}</strong>
                <span class="marla-pill ${h.marla === '3.5' ? 'm35' : ''}">${h.marlaLabel}</span>
              </div>
              <div style="font-size:0.82rem; color:var(--ink-muted); margin-bottom:6px;">
                ${h.block} • ${h.street} • ${h.dimensions}
              </div>
              <div style="display:flex; justify-content:space-between; align-items:center; padding-top:8px; border-top:1px solid var(--border-soft);">
                <strong style="color:${isSold ? '#C62828' : '#1E4A35'}; font-size:0.9rem;">${isSold ? 'SOLD OUT' : h.price}</strong>
                <span style="font-size:0.8rem; font-weight:600; color:var(--ink-dark);">View Details →</span>
              </div>
            </div>
          </button>
        `;
      }).join('');
    }

    function renderAllBrowseViews() {
      updateCounters();
      render2DMap();
      renderPhotoGrid();
      if (society3d) {
        society3d.refreshStatuses();
        society3d.applyFilterVisuals(matchesFilter);
      }
    }

    // Initialize 3D Society
    const canvas3dBox = document.getElementById('society-3d-canvas');
    try {
      society3d = new window.Society3DView(canvas3dBox, houses, {
        onHouseHover: (houseId, x, y) => {
          if (!houseId) {
            tooltipEl.style.display = 'none';
            return;
          }
          const h = houses.find((item) => item.id === houseId);
          if (!h) return;
          const isSold = h.status === 'sold';
          tooltipEl.classList.toggle('sold-tip', isSold);
          document.getElementById('tip-title').textContent = `House ${h.id} • ${h.marlaLabel}`;
          document.getElementById('tip-sub').textContent = `${h.block} • ${h.dimensions} • ${h.feature}`;
          document.getElementById('tip-status').textContent = isSold ? 'SOLD OUT (Click to View)' : `${h.price} — Click for Pics & Details`;
          tooltipEl.style.left = `${x}px`;
          tooltipEl.style.top = `${y}px`;
          tooltipEl.style.display = 'block';
        },
        onHouseClick: (houseId) => {
          tooltipEl.style.display = 'none';
          openHouseDetail(houseId);
        }
      });
    } catch (err) {
      canvas3dBox.innerHTML = '<div style="padding:80px 24px; text-align:center;"><h3>3D Society Unavailable</h3><p>Use 2D Road Map or Photo Grid above to inspect all 50 houses.</p></div>';
    }

    // Separate Full-Page House Detail Portion
    function openHouseDetail(houseId) {
      const h = houses.find((item) => item.id === houseId);
      if (!h) return;
      currentHouse = h;
      activeFloor = 'ground';

      browseSection.style.display = 'none';
      toolbarEl.style.display = 'none';
      detailSection.classList.add('open');
      window.scrollTo({ top: 0, behavior: 'auto' });

      const isSold = h.status === 'sold';
      document.getElementById('detail-title').textContent = `House ${h.id} — ${h.marlaLabel} Luxury ${h.stories}`;
      document.getElementById('detail-subtitle').textContent = `${h.block} • ${h.street} • ${h.feature}`;

      const statusBtn = document.getElementById('btn-toggle-sold');
      statusBtn.classList.toggle('is-sold', isSold);
      statusBtn.textContent = isSold ? 'Status: SOLD (Click to Reopen)' : 'Status: Available (Click to Mark SOLD)';

      document.getElementById('detail-main-img').src = h.gallery[0].src;
      document.getElementById('detail-main-img').alt = `${h.id} ${h.gallery[0].label}`;
      document.getElementById('detail-sold-ribbon').style.display = isSold ? 'flex' : 'none';

      document.getElementById('detail-thumbs').innerHTML = h.gallery.map((g, idx) => `
        <button type="button" class="thumb-item${idx === 0 ? ' active' : ''}" data-gallery-src="${g.src}">
          <img src="${g.src}" alt="${g.label}">
          <span>${g.label}</span>
        </button>
      `).join('');

      document.getElementById('d-house-id').textContent = `${h.id} (${h.block})`;
      document.getElementById('d-size').textContent = h.marlaLabel;
      document.getElementById('d-dim').textContent = h.dimensions;
      document.getElementById('d-covered').textContent = h.coveredArea;
      document.getElementById('d-road').textContent = h.roadWidth;
      document.getElementById('d-facing').textContent = `${h.facing} (${h.feature})`;

      document.getElementById('d-ground-list').innerHTML = h.groundRooms.map((r) => `<li>${r}</li>`).join('');
      document.getElementById('d-first-list').innerHTML = h.firstRooms.map((r) => `<li>${r}</li>`).join('');

      document.querySelectorAll('[data-bp-floor]').forEach((b) => {
        b.classList.toggle('active', b.getAttribute('data-bp-floor') === 'ground');
      });
      document.getElementById('detail-blueprint-box').innerHTML = data.renderBlueprintSVG(h, 'ground');

      document.getElementById('d-price').textContent = isSold ? 'SOLD' : h.price;
      document.getElementById('d-price').style.color = isSold ? '#C62828' : '#191815';
      document.getElementById('d-plan-note').textContent = isSold
        ? `House ${h.id} has already been sold. Return to the society map to pick an available ${h.marlaLabel} unit.`
        : h.bookingDown;

      const submitBtn = document.getElementById('detail-book-btn');
      submitBtn.disabled = isSold;
      submitBtn.textContent = isSold ? 'House Sold Out' : `Book ${h.id} / Get Payment Plan`;
      document.getElementById('detail-wa-box').style.display = 'none';
    }

    function switchBrowseView(view) {
      activeView = view;
      document.querySelectorAll('[data-view]').forEach((b) => {
        b.classList.toggle('active', b.getAttribute('data-view') === activeView);
      });
      view3dEl.style.display = activeView === '3d' ? 'block' : 'none';
      mapViewEl.style.display = activeView === 'map' ? 'block' : 'none';
      gridViewEl.classList.toggle('active', activeView === 'grid');
      if (activeView === '3d' && society3d) {
        setTimeout(() => society3d.resize(), 40);
      }
    }

    function closeHouseDetail() {
      currentHouse = null;
      detailSection.classList.remove('open');
      browseSection.style.display = 'block';
      toolbarEl.style.display = 'block';
      renderAllBrowseViews();
      if (activeView === '3d' && society3d) {
        setTimeout(() => society3d.resize(), 40);
      }
    }

    // Global Click Delegation
    document.addEventListener('click', (e) => {
      const houseBtn = e.target.closest('[data-house-id]');
      if (houseBtn) {
        openHouseDetail(houseBtn.getAttribute('data-house-id'));
        return;
      }

      const thumbBtn = e.target.closest('[data-gallery-src]');
      if (thumbBtn) {
        const src = thumbBtn.getAttribute('data-gallery-src');
        document.getElementById('detail-main-img').src = src;
        document.querySelectorAll('[data-gallery-src]').forEach((b) => b.classList.remove('active'));
        thumbBtn.classList.add('active');
      }
    });

    document.getElementById('btn-back-map').addEventListener('click', closeHouseDetail);
    document.getElementById('btn-locate-3d').addEventListener('click', () => {
      const targetId = currentHouse ? currentHouse.id : null;
      closeHouseDetail();
      switchBrowseView('3d');
      if (targetId && society3d) society3d.flyToHouse(targetId);
    });

    document.getElementById('btn-prev-house').addEventListener('click', () => {
      if (!currentHouse) return;
      const prevIdx = currentHouse.index <= 1 ? 50 : currentHouse.index - 1;
      openHouseDetail(`H-${String(prevIdx).padStart(2, '0')}`);
    });
    document.getElementById('btn-next-house').addEventListener('click', () => {
      if (!currentHouse) return;
      const nextIdx = currentHouse.index >= 50 ? 1 : currentHouse.index + 1;
      openHouseDetail(`H-${String(nextIdx).padStart(2, '0')}`);
    });

    document.getElementById('btn-toggle-sold').addEventListener('click', () => {
      if (!currentHouse) return;
      currentHouse.status = currentHouse.status === 'sold' ? 'available' : 'sold';
      saveStatuses();
      updateCounters();
      openHouseDetail(currentHouse.id);
    });

    document.querySelectorAll('[data-bp-floor]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!currentHouse) return;
        activeFloor = btn.getAttribute('data-bp-floor');
        document.querySelectorAll('[data-bp-floor]').forEach((b) => {
          b.classList.toggle('active', b.getAttribute('data-bp-floor') === activeFloor);
        });
        document.getElementById('detail-blueprint-box').innerHTML = data.renderBlueprintSVG(currentHouse, activeFloor);
      });
    });

    // 3D Camera Preset Buttons
    document.querySelectorAll('[data-cam]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-cam]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        if (society3d) society3d.setCameraPreset(btn.getAttribute('data-cam'));
      });
    });

    document.getElementById('btn-3d-orbit').addEventListener('click', (e) => {
      autoOrbitOn = !autoOrbitOn;
      e.target.classList.toggle('active', autoOrbitOn);
      e.target.textContent = autoOrbitOn ? 'Orbiting...' : 'Auto-Orbit';
      if (society3d) society3d.setAutoOrbit(autoOrbitOn);
    });

    document.getElementById('btn-3d-evening').addEventListener('click', (e) => {
      eveningOn = !eveningOn;
      e.target.classList.toggle('active', eveningOn);
      e.target.textContent = eveningOn ? 'Evening Lights' : 'Daylight';
      if (society3d) society3d.setEveningMode(eveningOn);
    });

    // Filter Buttons
    document.querySelectorAll('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.getAttribute('data-filter');
        document.querySelectorAll('[data-filter]').forEach((b) => {
          b.classList.toggle('active', b.getAttribute('data-filter') === activeFilter);
        });
        renderAllBrowseViews();
      });
    });

    // View Tabs
    document.querySelectorAll('[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchBrowseView(btn.getAttribute('data-view'));
      });
    });

    // Search House # (in 3D view, flies right to exact match if e.g. H-14)
    document.getElementById('house-search').addEventListener('input', (e) => {
      searchQuery = e.target.value.trim().toLowerCase();
      renderAllBrowseViews();
      if (activeView === '3d' && society3d && searchQuery) {
        const match = houses.find((h) => h.id.toLowerCase() === searchQuery || h.id.toLowerCase() === `h-${searchQuery}`);
        if (match) society3d.flyToHouse(match.id);
      }
    });

    document.getElementById('detail-lead-form').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!currentHouse || currentHouse.status === 'sold') return;
      const name = document.getElementById('lead-name').value.trim();
      const phone = document.getElementById('lead-phone').value.trim();
      const plan = document.getElementById('lead-plan').value;

      const msg = [
        `Assalam-o-Alaikum, I am interested in House ${currentHouse.id} (${currentHouse.marlaLabel} Double Story).`,
        `Block/Road: ${currentHouse.block}, ${currentHouse.street}`,
        `Dimensions: ${currentHouse.dimensions} (${currentHouse.coveredArea})`,
        `Listed Price: ${currentHouse.price}`,
        `Buyer Name: ${name}`,
        `Phone: ${phone}`,
        `Payment Preference: ${plan}`,
        `Please confirm availability and site visit timing.`
      ].join('\n');

      const waUrl = `https://wa.me/${data.whatsapp}?text=${encodeURIComponent(msg)}`;
      document.getElementById('detail-wa-msg').textContent = msg;
      document.getElementById('detail-wa-link').href = waUrl;
      document.getElementById('detail-wa-box').style.display = 'block';
    });

    renderAllBrowseViews();
  });
})();
