<template>
    <AuthLayout>
        <h2>
            Welcome Back
        </h2>
        <form @submit.prevent="handleLogin">
            <div>
                <label for="email">Email</label>
                <input type="text" placeholder="Enter your email" v-model.trim="form.email">
            </div>
              <div>
                <label for="password">Password</label>
                <input type="text" placeholder="Enter your pasword" v-model.trim="form.password">
            </div>
            <p v-if="errorMessage">{{ errorMessage }}</p>
            <button type="submit" :loading="loading" :disabled="loading">Login</button>
        </form>
        <p>Don't have account? 
            <RouterLink to="/register">Register</RouterLink>
        </p>
    </AuthLayout>
</template>

<script setup lang="ts">
import { useAuthStore } from '@/stores/authStore';
import type { LoginRequest } from '@/types/auth';
import axios from 'axios';
import { reactive,ref } from 'vue';
import { useRouter } from 'vue-router';
const authStore=useAuthStore();
const router=useRouter();
const form=reactive<LoginRequest>({
    email:'',
    password:'',
})

const loading=ref(false);
const errorMessage=ref('');
async function handleLogin() {
    if(loading.value)return;
    loading.value=true;
    errorMessage.value='';
    try{
        await authStore.login(form)
        if(authStore.role){
            await router.replace({
                name:authStore.role.toLowerCase()
            })
        }
    }
    catch(error:unknown){
        if(axios.isAxiosError(error)&&error.response?.status===401){
            errorMessage.value='Invalid email or password'
        }
        else{
            errorMessage.value='Unable to sign in. Please try again'
        }
    }
    finally{
        loading.value=false;
    }
}
</script>
