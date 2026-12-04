<template>
  <p class="quote-block">
    <slot />
  </p>
</template>

<style scoped>
.quote-block {
  font-size: var(--ds-text-2xl);
  font-weight: var(--ds-weight-medium);
  letter-spacing: var(--ds-tracking-snug);
  line-height: var(--ds-leading-snug);
  text-align: center;
  max-width: 36ch;
  margin: var(--ds-space-8) auto;
  font-family: var(--ds-font-serif);
  color: var(--ds-ink-1);
}
</style>
