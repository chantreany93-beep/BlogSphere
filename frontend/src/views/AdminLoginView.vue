
cat > src/views/AdminLoginView.vue <<'EOF'
<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const router = useRouter()
const route = useRoute()

const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')

const loginAdmin = async () => {
  error.value = ''

  if (!email.value || !password.value) {
    error.value = 'Please enter your email and password.'
    return
  }

  loading.value = true

  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: email.value,
        password: password.value
      })
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.message || 'Login failed.')
    }

    const user = result.user || result.data

    if (!result.token || user?.role !== 'admin') {
      throw new Error('Access denied. Admin account required.')
    }

    localStorage.setItem('token', result.token)
    localStorage.setItem('user', JSON.stringify(user))

    const redirect = route.query.redirect

    router.replace(
      typeof redirect === 'string' && redirect.startsWith('/')
        ? redirect
        : '/admin'
    )
  } catch (err) {
    error.value = err.message || 'Something went wrong.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main class="admin-login">
    <section class="login-card">
      <div class="logo">B</div>

      <h1>Admin Portal</h1>
      <p class="subtitle">Sign in to manage BlogSphere</p>

      <form @submit.prevent="loginAdmin">
        <label for="email">Email Address</label>
        <input
          id="email"
          v-model.trim="email"
          type="email"
          placeholder="admin@example.com"
          autocomplete="username"
          required
        />

        <label for="password">Password</label>
        <input
          id="password"
          v-model="password"
          type="password"
          placeholder="Enter your password"
          autocomplete="current-password"
          required
        />

        <p v-if="error" class="error">{{ error }}</p>

        <button type="submit" :disabled="loading">
          {{ loading ? 'Signing in...' : 'Sign In as Admin' }}
        </button>
      </form>

      <router-link to="/" class="back-link">
        ← Back to BlogSphere
      </router-link>
    </section>
  </main>
</template>

<style scoped>
.admin-login {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: #f3f6fc;
  font-family: Arial, sans-serif;
}

.login-card {
  width: 100%;
  max-width: 420px;
  padding: 40px;
  background: white;
  border-radius: 18px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.08);
}

.logo {
  width: 52px;
  height: 52px;
  display: grid;
  place-items: center;
  margin: 0 auto 20px;
  border-radius: 14px;
  background: #2563eb;
  color: white;
  font-size: 30px;
  font-weight: bold;
}

h1 {
  margin: 0;
  text-align: center;
  color: #172554;
  font-size: 28px;
}

.subtitle {
  margin: 10px 0 30px;
  text-align: center;
  color: #64748b;
}

label {
  display: block;
  margin: 18px 0 8px;
  color: #334155;
  font-size: 14px;
  font-weight: 600;
}

input {
  width: 100%;
  box-sizing: border-box;
  padding: 13px;
  border: 1px solid #cbd5e1;
  border-radius: 9px;
  outline: none;
  font-size: 15px;
}

input:focus {
  border-color: #2563eb;
}

button {
  width: 100%;
  margin-top: 25px;
  padding: 14px;
  border: none;
  border-radius: 9px;
  background: #2563eb;
  color: white;
  font-size: 15px;
  font-weight: bold;
  cursor: pointer;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error {
  color: #dc2626;
  font-size: 14px;
}

.back-link {
  display: block;
  margin-top: 25px;
  text-align: center;
  color: #64748b;
  text-decoration: none;
  font-size: 14px;
}
</style>
EOF
