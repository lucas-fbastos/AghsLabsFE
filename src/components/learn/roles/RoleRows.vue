<script setup>
import CollapseBody from '../../ui/CollapseBody.vue'
import HeroArt from '../../ui/HeroArt.vue'
import RoleFacts from '../RoleFacts.vue'
import { ROLES } from '../../../lib/learn.js'

const selected = defineModel({ type: String, default: '' })
</script>

<template>
  <ul class="grid gap-2.5">
    <li v-for="role in ROLES" :key="role.key" class="v-panel overflow-hidden transition-colors" :class="selected === role.key && 'role-row-on'">
      <div class="role-row-art" aria-hidden="true"><HeroArt :hero="role.heroes[0]" /></div>
      <button
        type="button"
        class="role-row-head relative flex w-full items-end gap-4 px-4 pb-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[var(--accent-bright)]"
        :aria-pressed="selected === role.key"
        @click="selected = role.key"
      >
        <span class="display-font relative w-7 text-4xl text-[var(--accent-bright)]" aria-hidden="true">{{ role.position }}</span>
        <span class="display-font relative text-xl text-white [text-shadow:0_2px_8px_#000] sm:text-2xl">{{ role.label }}</span>
      </button>
      <CollapseBody :open="selected === role.key"><RoleFacts :role="role" class="role-row-facts relative px-4 pt-2 pb-4" /></CollapseBody>
    </li>
  </ul>
</template>

<style scoped>
.role-row-on {
  border-color: var(--accent-bright);
}

.role-row-head {
  min-height: 5rem;
  transition: min-height .32s cubic-bezier(.22, 1, .36, 1);
}

/* Closed, the art is a strip behind the name. Open, its box matches the 400x250 cutout,
   so the whole hero shows. */
.role-row-art {
  position: absolute;
  top: 0;
  right: 0;
  width: min(55%, 16rem);
  height: 5rem;
  pointer-events: none;
  -webkit-mask: linear-gradient(90deg, transparent, #000 45%);
  mask: linear-gradient(90deg, transparent, #000 45%);
  transition: width .32s cubic-bezier(.22, 1, .36, 1), height .32s cubic-bezier(.22, 1, .36, 1);
}

.role-row-on .role-row-art {
  width: min(100%, 20rem);
  height: 12.5rem;
}

/* Phones: the row grows to make room for the hero above the facts. */
@media (max-width: 767px) {
  .role-row-on .role-row-head {
    min-height: 12.5rem;
  }
}

/* Wider screens: the hero stands beside the facts. */
@media (min-width: 768px) {
  .role-row-on .role-row-art {
    width: 24rem;
    height: 15rem;
  }

  .role-row-on .role-row-facts {
    min-height: 10rem;
    padding-right: 24rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .role-row-head,
  .role-row-art {
    transition: none;
  }
}
</style>
