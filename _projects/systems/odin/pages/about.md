---
layout: projects/odin/site
permalink: /about/
---

<!-- markdownlint-capture -->
<!-- markdownlint-disable -->
<div class="odin__cover">
  <img class="odin__cover-photo" data-odin-if="sections.mission.image" data-odin-src="sections.mission.image" data-odin-alt="sections.mission.image_alt">
  <div class="ocs__stack odin__cover-words">
    <h1 data-odin-text="page.title"></h1>
    <p class="ocs__lead" data-odin-if="page.description" data-odin-text="page.description"></p>
  </div>
</div>
<div class="odin__section odin__statement">
  <div class="ocs__stack" data-odin-paragraphs="sections.mission.text"></div>
</div>
<section class="odin__section odin__band-section" aria-labelledby="odin-company" data-odin-if="sections.company">
  <h2 id="odin-company" data-odin-text="sections.company.title"></h2>
  <dl class="ocs__facts odin__about-facts" data-odin-each="sections.company.items">
    <template>
      <div>
        <dt data-odin-text="item.title"></dt>
        <dd data-odin-text="item.text"></dd>
      </div>
    </template>
  </dl>
</section>
<section class="odin__section" aria-labelledby="odin-team" data-odin-if="team">
  <div class="ocs__stack">
    <h2 id="odin-team" data-odin-text="sections.team.title"></h2>
    <p data-odin-text="sections.team.text"></p>
  </div>
  <ul class="odin__team" data-odin-each="team">
    <template>
      <li>
        <article class="ocs__card odin__person">
          <img class="ocs__image-frame odin__person-photo" data-odin-src="item.image" data-odin-alt="item.image_alt">
          <div class="odin__person-head">
            <h3 class="odin__person-name" data-odin-text="item.title"></h3>
            <p class="ocs__badge" data-odin-text="item.kicker"></p>
          </div>
          <dl class="ocs__facts odin__person-facts" data-odin-each="item.items">
            <template>
              <div>
                <dt data-odin-text="item.title"></dt>
                <dd data-odin-text="item.text"></dd>
              </div>
            </template>
          </dl>
          <p class="ocs__links odin__person-links" data-odin-if="item.image_link"><a class="ocs__btn small accent" data-odin-href="item.image_link">{{ site.data.projects.odin.ui.linkedin | escape }}</a></p>
        </article>
      </li>
    </template>
  </ul>
</section>
<section class="odin__section" aria-labelledby="odin-project" data-odin-if="sections.project">
  <div class="ocs__split odin__split-lead">
    <h2 id="odin-project" data-odin-text="sections.project.title"></h2>
    <div class="ocs__stack" data-odin-paragraphs="sections.project.text"></div>
  </div>
</section>
<section class="odin__section" aria-labelledby="odin-data" data-odin-if="sections.data">
  <div class="ocs__split odin__split-lead">
    <h2 id="odin-data" data-odin-text="sections.data.title"></h2>
    <dl class="ocs__facts" data-odin-each="sections.data.items">
      <template>
        <div>
          <dt data-odin-text="item.title"></dt>
          <dd data-odin-text="item.text"></dd>
        </div>
      </template>
    </dl>
  </div>
</section>
<!-- markdownlint-restore -->
