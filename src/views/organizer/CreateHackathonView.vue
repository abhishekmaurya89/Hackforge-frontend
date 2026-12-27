<script setup lang="ts">
import HackathonForm from '@/components/organizer/HackathonForm.vue'
</script>
<template>
  <section class="space-y-6">
    <RouterLink class="text-sm text-indigo-600 hover:underline" to="/organizer"
      >← Back to dashboard</RouterLink
    >
    <h1 class="page-title">Create a Hackathon</h1>
    <HackathonForm />
  </section>
</template>
