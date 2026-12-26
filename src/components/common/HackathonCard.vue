<script setup lang="ts">
import type { HackathonResponse } from '@/types/hackathon';

const props=defineProps<{hackathon:HackathonResponse}>()
const emit=defineEmits<{viewDetails:[hackathon:HackathonResponse]}>()
function formatDate(date:string){
    return new Date(date).toLocaleString()
}
</script>

<template>
    <article>
        <span>
            {{ hackathon.registrationOpen?'Registration Open':'Registration Closed' }}
        </span>
        <h2>{{ hackathon.title }}</h2>
        <p>{{ hackathon.theme }}</p>
        <p>{{ hackathon.description }}</p>
        <p>Team Size: {{ hackathon.maxTeamSize }}</p>
        <p>Registration Deadline: {{ formatDate(hackathon.registrationDeadline) }}</p>
        <p>Start Date: {{ formatDate(hackathon.startDate) }}</p>
        <button @click="emit('viewDetails',hackathon)">View Details</button>
    </article>
</template>