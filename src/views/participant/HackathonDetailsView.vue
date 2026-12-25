<script setup lang="ts">
import CreateTeam from '@/components/team/CreateTeam.vue';
import JoinTeam from '@/components/team/JoinTeam.vue';
import { getHackathonsById } from '@/services/hackathonService';
import { getMyeams } from '@/services/teamService';
import type { HackathonResponse } from '@/types/hackathon';
import type { TeamResponse } from '@/types/team';
import { isAxiosError } from 'axios';
import { ref, watch } from 'vue';
import { RouterLink, useRoute } from 'vue-router';

const route=useRoute();
const hackathon=ref<HackathonResponse|null>(null);
const myTeam=ref<TeamResponse|null>(null);
const loading=ref(false);
const errorMessage=ref('');
const teamAction=ref<'create'|'join'|null>(null);
async function fetchMyTeam(hackathonId:number) {
    try{
        return await getMyeams(hackathonId)
    }
    catch(error){
        if(isAxiosError(error)&& error.response?.status==404){
            return null;
        }
        throw error;
    }
}

async function loadDetails() {
    const hackathonId=Number(route.params.id);
    loading.value=true;
    errorMessage.value='';
    teamAction.value=null;
    hackathon.value=null;
    myTeam.value=null;
    try{
        const [event,team]=await Promise.all([
            getHackathonsById(hackathonId),
            fetchMyTeam(hackathonId)
        ])
        hackathon.value=event;
        myTeam.value=team;
    }
    catch{
        errorMessage.value='Failed to load hackathon'
    }
    finally{
        loading.value=false;
    }
}

function hadleTeamSuccess(team:TeamResponse){
    myTeam.value=team;
    teamAction.value=null;
}

function formatDate(date:string){
    return new Date(date).toLocaleString()
}

watch(()=>route.params.id,
loadDetails,{
    immediate:true
})

</script>
<template>
    <div>
        <RouterLink to="/">Back</RouterLink>
        <p v-if="loading">Loading Hackathon...</p>
        <p v-else-if="errorMessage" role="alert">{{ errorMessage }}</p>
        <div v-else-if="hackathon">
            <h1>{{ hackathon.title }}</h1>
            <p>{{ hackathon.theme }}</p>
            <p>{{ hackathon.registrationOpen?'Registration Open':'Registration Closed' }}</p>
            <section>
                <h2>About Hackathon</h2>
                <p>{{ hackathon.description }}</p>
            </section>
            <section>
                <h2>Problem Statement</h2>
                <p>{{ hackathon.problemStatement }}</p>
            </section>
             <section>
                <h2>Expected Outcome</h2>
                <p>{{ hackathon.expectedOutcome }}</p>
            </section>
             <section>
                <h2>Event Details</h2>
                <p>Maximum team size: {{ hackathon.maxTeamSize }}</p>
                <p>Maximum team size: {{ hackathon.maxTeamSize }}</p>
                <p>Registration deadline: {{ formatDate(hackathon.registrationDeadline) }}</p>
                <p>Start Date: {{ formatDate(hackathon.startDate) }}</p>
                <p>End Date: {{ formatDate(hackathon.endDate) }}</p>
                <hr />
                <section v-if="myTeam">
                    <h2>My Team</h2>
                    <h3>{{ myTeam.name }}</h3>
                    <p>{{ myTeam.members.length }}/{{ hackathon.maxTeamSize }}</p>
                    <p v-if="myTeam.inviteCode">invite Code: {{ myTeam.inviteCode }}</p>
                    <ul>
                        <li v-for="member in myTeam.members">{{ member.name}}
                            <span v-if="member.id==myTeam.leaderId">(Leader)</span>
                        </li>
                    </ul>
                </section>
                <section v-else-if="hackathon.registrationOpen">
                    <h2>Participate in hackathon</h2>
                    <button @click="teamAction='create'">Create Team</button>
                    <button @click="teamAction='join'">Join Team</button>
                    <CreateTeam v-if="teamAction==='create'" :hackathonId="hackathon.id" @created="hadleTeamSuccess"></CreateTeam>
                    <div v-if="teamAction=='join'">
                        <JoinTeam v-if="teamAction=='join'" :hackathonId="hackathon.id" @joined="hadleTeamSuccess"/>
                    </div>
                    <button v-if="teamAction" @click="teamAction==null">Cancel</button>
                </section>
                <p v-else>Registration is Closed</p>
            </section>
        </div>
    </div>
</template>