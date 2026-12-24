<script setup lang="ts">
import Navbar from '@/components/common/Navbar.vue'
import { RouterView } from 'vue-router'
</script>

<template>
  <div class="min-h-screen bg-slate-50 text-slate-900">
    <Navbar />
    <main class="mx-auto max-w-4xl px-4 py-8 sm:px-8 sm:py-12">
      <RouterView :key="$route.path" />
    </main>
  </div>
</template>
