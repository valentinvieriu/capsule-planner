<script setup lang="ts">
import { withBase } from "vitepress";
import { type AppGroup, apps, coverage, groupNames } from "../research/apps";
import { patterns } from "../research/patterns";

const groups = (Object.keys(groupNames) as AppGroup[])
    .map((group) => ({ group, rows: apps.filter((app) => app.group === group) }))
    .filter(({ rows }) => rows.length > 0),
  firstScreen = (appId: string, pattern: string) =>
    apps.find((app) => app.id === appId)?.screens.find((screen) => screen.pattern === pattern),
  patternLink = (id: string) => withBase(`/research/apps/patterns#${id}`),
  appLink = (id: string) => withBase(`/research/apps/catalogue#${id}`);
</script>

<template>
  <div class="app-matrix-wrap">
    <table class="app-matrix">
      <caption>
        Each cell shows the first screen we collected for that pattern. “Described” means the maker
        mentions it but no screen shows it.
      </caption>
      <thead>
        <tr>
          <th scope="col">App</th>
          <th v-for="pattern in patterns" :key="pattern.id" scope="col">
            <a :href="patternLink(pattern.id)" :title="pattern.title">{{ pattern.short }}</a>
          </th>
        </tr>
      </thead>
      <tbody v-for="{ group, rows } in groups" :key="group">
        <tr class="app-matrix-group">
          <th :colspan="patterns.length + 1" scope="colgroup">{{ groupNames[group] }}</th>
        </tr>
        <tr v-for="app in rows" :key="app.id">
          <th scope="row">
            <a :href="appLink(app.id)">{{ app.name }}</a>
          </th>
          <td
            v-for="pattern in patterns"
            :key="pattern.id"
            :class="`is-${coverage(app, pattern.id)}`"
          >
            <template v-if="coverage(app, pattern.id) === 'shown'">
              <a
                :href="patternLink(pattern.id)"
                :title="`${app.name}: ${pattern.title}`"
                class="app-matrix-thumb"
              >
                <img
                  :src="withBase(`/research/apps/${firstScreen(app.id, pattern.id)?.file}.webp`)"
                  :alt="`${app.name}: ${pattern.title}`"
                  loading="lazy"
                  decoding="async"
                />
              </a>
            </template>
            <span v-else-if="coverage(app, pattern.id) === 'listed'">Described</span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.app-matrix-wrap {
  margin: 20px 0 28px;
  overflow-x: auto;
}

.app-matrix {
  display: table;
  width: auto;
  margin: 0;
  border-collapse: collapse;
  font-size: 0.8rem;
}

.app-matrix caption {
  padding-bottom: 8px;
  color: var(--vp-c-text-2);
  text-align: left;
}

.app-matrix th,
.app-matrix td {
  padding: 4px;
  border: 1px solid var(--vp-c-divider);
  text-align: center;
  vertical-align: middle;
}

.app-matrix thead th {
  font-size: 0.7rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.app-matrix tbody th[scope="row"] {
  min-width: 110px;
  padding-inline: 8px;
  text-align: left;
  white-space: nowrap;
}

.app-matrix-group th {
  padding: 10px 8px 4px;
  border-inline: 0;
  color: var(--vp-c-text-2);
  font-size: 0.7rem;
  letter-spacing: 0.08em;
  text-align: left;
  text-transform: uppercase;
}

.app-matrix td {
  width: 68px;
  height: 80px;
}

.app-matrix td.is-listed {
  color: var(--vp-c-text-3);
  font-size: 0.65rem;
}

.app-matrix-thumb {
  display: block;
}

.app-matrix-thumb img {
  display: block;
  width: 60px;
  height: 72px;
  margin: 0 auto;
  border-radius: 3px;
  object-fit: cover;
  object-position: center 60%;
}
</style>
