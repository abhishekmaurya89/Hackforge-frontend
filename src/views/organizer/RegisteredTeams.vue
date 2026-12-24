<template>
    <div>
        <h2>Registered Teams</h2>
        <p>Total Temas: {{ teams.length }}</p>
        <Button label="Refresh" :loading="loading" @click="loadTeams"/>
        <p v-if="errorMessage" role="alert">{{ errorMessage }}</p>
        <DataTable v-else :value="teams" data-key="id" :loading="loading">
            <Column field="name" header="Team Name"/>
            <Column header="Team Leader">
            <template #body="{data}">
                {{ getLeaderName(data) }}
            </template>
            </Column>
            <Column header="Team Size">
            <template #body="{data}">
                {{ data.members.length }}
            </template></Column>

            <Column header="Members">
            <template #body="{data}">
                <ul>
                    <li v-for="member in data.members" :key="member.id">{{member.name}}</li>
                </ul>
            </template>
            </Column>
            <template #empty>
                No teams registered yet
            </template>
        </DataTable>
    </div>
</template>

<script setup lang="ts">
import { getAllTeams } from '@/services/teamService';
import type { TeamResponse } from '@/types/team';
import { Button, Column, DataTable } from 'primevue';
import { onMounted, ref } from 'vue';

const props=defineProps<{hackathonId:number}>();
const teams=ref<TeamResponse[]>([])
const loading=ref(false);
const errorMessage=ref('');

async function loadTeams() {
    loading.value=true;
    errorMessage.value=''
    try{
        teams.value=await getAllTeams(props.hackathonId)
    }
    catch{
        errorMessage.value='Failed to load teams'
    }
    finally{
        loading.value=false;
    }

}

function getLeaderName(team:TeamResponse){
    const leader=team.members.find(member=>member.id===team.leaderId)
    return leader?.name??'Unknown'
}

onMounted(loadTeams)

</script>

