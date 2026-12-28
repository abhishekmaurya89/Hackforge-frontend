<script setup lang="ts">
import Navbar from '@/components/common/Navbar.vue'
import { RouterView } from 'vue-router'

const dashboardPages = ['organizer', 'participant', 'my-hackathons', 'judge']
</script>

<template>
  <div class="min-h-screen bg-slate-50 text-slate-900">
    <Navbar />
    <main
      class="mx-auto px-4 py-8 sm:px-8 sm:py-12"
      :class="dashboardPages.includes(String($route.name)) ? 'max-w-6xl' : 'max-w-4xl'"
    >
      <RouterView :key="$route.path" />
    </main>
  </div>
</template>
