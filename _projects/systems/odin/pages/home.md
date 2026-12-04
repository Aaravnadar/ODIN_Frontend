---
layout: projects/odin/site
permalink: /
---

<!-- markdownlint-capture -->
<!-- markdownlint-disable -->
<div class="odin__hero">
  <img class="odin__hero-photo" data-odin-src="sections.welcome.image" data-odin-alt="sections.welcome.image_alt">
  <div class="odin__hero-inner">
    <div class="ocs__stack">
      <div class="odin__gaze" data-odin-gaze aria-hidden="true"><span class="odin__eye"><span class="odin__pupil" data-odin-pupil></span></span><span class="odin__eye"><span class="odin__pupil" data-odin-pupil></span></span></div>
      <h1 data-odin-text="sections.welcome.title"></h1>
      <p class="ocs__lead" data-odin-text="sections.welcome.text"></p>
    </div>
    <ul class="odin__hubs" data-odin-if="hubs" data-odin-each="hubs">
      <template>
        <li>
          <a class="ocs__nav-card" data-odin-route="item.name">
            <span class="ocs__nav-card-title" data-odin-text="item.title"></span>
            <span class="ocs__text" data-odin-if="item.description" data-odin-text="item.description"></span>
          </a>
        </li>
      </template>
    </ul>
  </div>
</div>
<!-- markdownlint-restore -->
