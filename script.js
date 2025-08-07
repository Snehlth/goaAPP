// Axzora - Clean & Classic Dynamic Loader

document.addEventListener('DOMContentLoaded', () => {
  // --- Govt Tenders Section Preview (Homepage) ---
  const tendersSection = document.getElementById('tenders-section');
  if (tendersSection && window.location.pathname.endsWith('index.html')) {
    fetch('https://tender-3-34eh.onrender.com/')
      .then(res => res.json())
      .then(data => {
        if (!Array.isArray(data) || data.length === 0) return;
        // Show up to 4 tenders as preview
        const preview = data.slice(0, 4);
        let boxes = preview.map(tender => `<div class="data-box">${renderAllFields(tender)}</div>`).join('');
        // Insert preview boxes above Explore button
        let btn = tendersSection.querySelector('.explore-btn');
        let title = tendersSection.querySelector('.section-title');
        if (btn && title) {
          let previewDiv = document.createElement('div');
          previewDiv.className = 'section-preview-grid';
          previewDiv.innerHTML = boxes;
          title.insertAdjacentElement('afterend', previewDiv);
        }
      })
      .catch(err => {
        let title = tendersSection.querySelector('.section-title');
        if (title) {
          let errorDiv = document.createElement('div');
          errorDiv.style.color = 'var(--secondary)';
          errorDiv.style.marginTop = '0.7em';
          errorDiv.textContent = 'Failed to load tenders.';
          title.insertAdjacentElement('afterend', errorDiv);
        }
      });
  }
  // Simple fade-in animation
  function animateIn(element, delay = 0) {
    element.style.opacity = 0;
    element.style.transform = 'translateY(20px)';
    
    setTimeout(() => {
      element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
      element.style.opacity = 1;
      element.style.transform = 'translateY(0)';
    }, delay);
  }
  
  // Initialize smooth entrance animations
  const sections = document.querySelectorAll('.section');
  sections.forEach((section, index) => {
    animateIn(section, index * 100);
  });

  // Loader HTML
  const loaderHTML = '<div class="loader"></div>';

  // Helper: Render all key-value pairs in a table-like format, making URLs clickable (even nested), omitting specified fields
  function renderAllFields(obj, fieldsToOmit = []) {
    // Render URLs as plain text everywhere (no links)
    if (typeof obj === 'string' && obj.match(/^https?:\/\//i)) {
      return obj;
    }
    // Special handling for beer.html: join arrays with space for single-line display
    if (Array.isArray(obj)) {
      if (window.location.pathname.endsWith('beer.html')) {
        return obj.map(item => renderAllFields(item, fieldsToOmit)).join(' ');
      }
      return obj.map(item => `<div>${renderAllFields(item, fieldsToOmit)}</div>`).join('');
    }
    if (!obj || typeof obj !== 'object') return obj;

    // If the object is a single link (like {url: 'https://...'} or {en: 'https://...'})
    const keys = Object.keys(obj);
    // For any object, if it is a single link or multi-language links, render as plain text
    if (keys.length === 1 && typeof obj[keys[0]] === 'string' && obj[keys[0]].match(/^https?:\/\//i)) {
      return obj[keys[0]];
    }
    if (keys.length > 0 && keys.every(k => typeof obj[k] === 'string' && obj[k].match(/^https?:\/\//i))) {
      return keys.map(k => `${k}: ${obj[k]}`).join(' ');
    }

    let customOrder = ["Name", "name", "Volume", "volume", "Price", "price", "Link", "link"];
    let added = new Set();
    let rows = '';
    // Lowercase omit list for robust filtering
    const omitList = fieldsToOmit.map(f => f.toLowerCase());

    // Use CSS grid for beer.html, fallback to table for others
    if (window.location.pathname.endsWith('beer.html')) {
      for (const field of customOrder) {
        if (omitList.includes(field.toLowerCase())) continue;
        if (obj.hasOwnProperty(field)) {
          let value = renderAllFields(obj[field], fieldsToOmit);
          const boldLabels = ["name", "volume", "price", "link"];
          const labelClass = boldLabels.includes(field.toLowerCase()) ? "beer-detail-label beer-detail-label-bold" : "beer-detail-label";
          const heading = field.charAt(0).toUpperCase() + field.slice(1).toLowerCase();
          rows += `<div class='beer-detail-grid-row'><div class='${labelClass}'>${heading}</div><div class='beer-detail-value'>${value}</div></div>`;
          added.add(field);
        }
      }
      for (const key in obj) {
        if (!Object.prototype.hasOwnProperty.call(obj, key)) continue;
        if (omitList.includes(key.toLowerCase())) continue;
        if (added.has(key)) continue;
        if (customOrder.some(f => f.toLowerCase() === key.toLowerCase() && omitList.includes(f.toLowerCase()))) continue;
        let value = renderAllFields(obj[key], fieldsToOmit);
        rows += `<div class='beer-detail-grid-row'><div class='beer-detail-label'>${key}</div><div class='beer-detail-value'>${value}</div></div>`;
      }
      return `<div class='beer-detail-grid'>${rows}</div>`;
    } else {
      // Table fallback for other pages
      for (const field of customOrder) {
        if (omitList.includes(field.toLowerCase())) continue;
        if (obj.hasOwnProperty(field)) {
          let value = renderAllFields(obj[field], fieldsToOmit);
          if (field.toLowerCase() === 'name') {
            value = `<span class='beer-name-bold'>${value}</span>`;
          }
          const boldLabels = ["name", "volume", "price", "link"];
          const attr = boldLabels.includes(field.toLowerCase()) ? " data-label-bold" : "";
          rows += `<tr><td class=\"data-table-key\"${attr}>${field}</td><td class=\"data-table-value\">${value}</td></tr>`;
          added.add(field);
        }
      }
      for (const key in obj) {
        if (!Object.prototype.hasOwnProperty.call(obj, key)) continue;
        if (omitList.includes(key.toLowerCase())) continue;
        if (added.has(key)) continue;
        if (customOrder.some(f => f.toLowerCase() === key.toLowerCase() && omitList.includes(f.toLowerCase()))) continue;
        let value = renderAllFields(obj[key], fieldsToOmit);
        rows += `<tr><td class=\"data-table-key\">${key}</td><td class=\"data-table-value\">${value}</td></tr>`;
      }
      return `<table class="data-table">${rows}</table>`;
    }
  }

  // --- Beer Search Functionality ---
  let beerDataCache = null;
  // Helper: Render filtered beer list
  function renderBeerList(beers) {
    const grid = document.getElementById('beer-detail-content');
    if (!grid) return;
    if (!beers || beers.length === 0) {
      grid.innerHTML = '<div class="no-results">No beers found.</div>';
      return;
    }
    grid.innerHTML = beers.map(beer => `<div class="data-box">${renderAllFields(beer)}</div>`).join('');
  }
  // Listen for search and sort button clicks
  document.addEventListener('click', function(e) {
    if (e.target && e.target.id === 'beer-search-btn' && beerDataCache) {
      const q = document.getElementById('beer-search').value.trim();
      const filtered = beerDataCache.filter(b => {
        const name = b.Name || b.name || '';
        return name.includes(q);
      });
      renderBeerList(filtered);
    }
    if (e.target && e.target.id === 'beer-sort-name-btn' && beerDataCache) {
      // Sort by name (A-Z, case-insensitive)
      const sorted = [...beerDataCache].sort((a, b) => {
        const nameA = (a.Name || a.name || '').toLowerCase();
        const nameB = (b.Name || b.name || '').toLowerCase();
        return nameA.localeCompare(nameB);
      });
      // Only show Name, Volume, Price fields
      const filtered = sorted.map(beer => {
        const obj = {};
        if ('Name' in beer) obj['Name'] = beer['Name'];
        else if ('name' in beer) obj['Name'] = beer['name'];
        if ('Volume' in beer) obj['Volume'] = beer['Volume'];
        else if ('volume' in beer) obj['Volume'] = beer['volume'];
        if ('Price' in beer) obj['Price'] = beer['Price'];
        else if ('price' in beer) obj['Price'] = beer['price'];
        return obj;
      });
      renderBeerList(filtered);
    }
  });
  // Fetch and display function for detail pages
  async function fetchAndDisplayDetail(url, gridId, fieldsToOmit = []) {
    const grid = document.getElementById(gridId);
    if (!grid) return;
    grid.innerHTML = `<div class="bouncing-dots-loader"><div class="dot"></div><div class="dot"></div><div class="dot"></div></div>`;

    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('Network response was not ok');
      const data = await res.json();
      if (!Array.isArray(data) || data.length === 0) {
        grid.innerHTML = '<div>No data available.</div>';
        return;
      }
      // Assign cache only for beer page
      if (gridId === 'beer-detail-content') {
        beerDataCache = data;
      }
      const html = data.map(item => {
        // For jobs, move link to end as a button
        if (gridId === 'jobs-detail-content') {
          const link = item.link || item.Link;
          // Omit 'link' from main table
          const omitFields = [...fieldsToOmit, 'link', 'Link'];
          // Arrange fields in custom order: title, company, location, source
        const jobOrder = ["title", "company", "location", "source"];
        let rows = '';
        let added = new Set();
        for (const field of jobOrder) {
          if (item.hasOwnProperty(field)) {
            rows += `<tr><td class=\"data-table-key\">${field}</td><td class=\"data-table-value\">${item[field]}</td></tr>`;
            added.add(field);
          }
        }
        // Render any remaining fields (except link/Link)
        for (const key in item) {
          if (!item.hasOwnProperty(key) || added.has(key) || omitFields.includes(key.toLowerCase())) continue;
          rows += `<tr><td class=\"data-table-key\">${key}</td><td class=\"data-table-value\">${item[key]}</td></tr>`;
        }
        let tableHtml = `<table class=\"data-table\">${rows}</table>`;
          let linkHtml = '';
          if (link && typeof link === 'string' && link.match(/^https?:\/\//i)) {
            linkHtml = `<div class="job-link-row"><button class="explore-btn job-link-btn" onclick="window.open('${link}', '_blank')">view job <span class='arrow-icon' aria-hidden="true">&#8594;</span></button></div>`;
          }
          return `<div class="data-box">${tableHtml}${linkHtml}</div>`;
        }
        // For events, move link to end
        if (gridId === 'events-detail-content') {
          const link = item.link || item.Link;
          // Omit 'link' from main table, append at end if present
          // Render fields in a grid layout for alignment
          const labelClass = 'event-detail-label';
          const valueClass = 'event-detail-value';
          const omitFields = [...fieldsToOmit, 'link', 'Link'];
          let rows = '';
          const customOrder = Object.keys(item); // preserve order
          for (const key of customOrder) {
            if (omitFields.includes(key.toLowerCase())) continue;
            let value = item[key];
            // Skip null, undefined, or empty string
            if (value === null || value === undefined || value === '') continue;
            // Render URLs as clickable links
            if (typeof value === 'string' && value.match(/^https?:\/\//i)) {
              value = `<a href="${value}" target="_blank" rel="noopener" class="data-link">${value}</a>`;
            }
            rows += `<div class="event-detail-grid-row"><div class="${labelClass}">${key}</div><div class="${valueClass}">${value}</div></div>`;
          }
          let gridHtml = `<div class="event-detail-grid">${rows}</div>`;
          let linkHtml = '';
          if (link && typeof link === 'string') {
            // If relative URL, prepend base
            const href = link.match(/^https?:\/\//i) ? link : `https://allevents.in${link}`;
            linkHtml = `<div class="event-link-row"><button class="explore-btn event-link-btn" onclick="window.open('${href}', '_blank')">view event <span class='arrow-icon' aria-hidden="true">&#8594;</span></button></div>`;
          }
          return `<div class=\"data-box\">${gridHtml}${linkHtml}</div>`;
        } else if (gridId === 'parties-detail-content') {
          // Render parties in grid layout, skip null/empty fields, and append 'view link' button at end
          const labelClass = 'party-detail-label';
          const valueClass = 'party-detail-value';
          let rows = '';
          const customOrder = Object.keys(item);
          let firstUrl = null;
          for (const key of customOrder) {
            let value = item[key];
            if (value === null || value === undefined || value === '') continue;

            // If value is a URL and firstUrl not set, store and skip rendering inline
            if (!firstUrl && typeof value === 'string' && value.match(/^https?:\/\//i)) {
              firstUrl = value;
              continue;
            }

            // Remove 'link'/'Link' fields if not a valid URL
            if ((key.toLowerCase() === 'link') && !(typeof value === 'string' && value.match(/^https?:\/\//i))) {
              continue;
            }

            rows += `<div class=\"party-detail-grid-row\"><div class=\"${labelClass}\">${key}</div><div class=\"${valueClass}\">${value}</div></div>`;
          }
          let gridHtml = `<div class=\"party-detail-grid\">${rows}</div>`;
          let linkHtml = '';
          if (firstUrl) {
            linkHtml = `<div class="party-link-row"><button class="explore-btn party-link-btn" onclick="window.open('${firstUrl}', '_blank')">view link <span class='arrow-icon' aria-hidden=\"true\">&#8594;</span></button></div>`;
          }
          return `<div class="data-box">${gridHtml}${linkHtml}</div>`;
        } else {
          return `<div class=\"data-box\">${renderAllFields(item, fieldsToOmit)}</div>`;
        }
      }).join('');
      grid.innerHTML = html;
      Array.from(grid.children).forEach(animateIn);
    } catch (err) {
      grid.innerHTML = '<div>Failed to load data.</div>';
      console.error(`Error fetching ${gridId}:`, err);
    }
  }

  // Detect which detail page is open and fetch data
  const path = window.location.pathname;
  if (path.endsWith('beer.html')) {
    fetchAndDisplayDetail('https://gxsmq33rec.execute-api.eu-north-1.amazonaws.com/goa', 'beer-detail-content', ['id', 'link', 'Link']);
  } else if (path.endsWith('events.html')) {
    fetchAndDisplayDetail('https://goa-events-api.onrender.com/api/events', 'events-detail-content', ['id', '_id', 'link', 'Link']);
  } else if (path.endsWith('parties.html')) {
    fetchAndDisplayDetail('https://nbgbgip8s1.execute-api.ap-south-1.amazonaws.com/goa', 'parties-detail-content');
  } else if (path.endsWith('jobs.html')) {
    fetchAndDisplayDetail('https://fresher-jobs-1.onrender.com/scrape-jobs', 'jobs-detail-content');
  } else if (path.endsWith('hotels.html')) {
    fetchAndDisplayDetail('https://f8k8ut3941.execute-api.ap-south-1.amazonaws.com/goavarun', 'hotels-detail-content');
  } else if (path.endsWith('tenders.html')) {
    fetchAndDisplayDetail('https://tender-3-34eh.onrender.com/', 'tenders-detail-grid');
  }
});