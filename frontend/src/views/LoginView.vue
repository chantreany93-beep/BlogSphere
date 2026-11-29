
<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const API_URL = '/api/auth'

const isRegister = ref(false)

const name = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')

const loading = ref(false)
const error = ref('')
const success = ref('')

// Login and Register
const submitAuth = async () => {
  error.value = ''
  success.value = ''

  if (isRegister.value && password.value !== confirmPassword.value) {
    error.value = 'Passwords do not match.'
    return
  }

  loading.value = true

  try {
    const endpoint = isRegister.value ? '/register' : '/login'

    const body = isRegister.value
      ? {
          name: name.value.trim(),
          email: email.value.trim(),
          password: password.value
        }
      : {
          email: email.value.trim(),
          password: password.value
        }

    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.message || 'Authentication failed.')
    }

    const user = result.user || result.data

    if (!result.token || !user) {
      throw new Error('Invalid login response from server.')
    }

    if (user.role !== 'user') {
      throw new Error('Please use the administrator login page.')
    }

    localStorage.setItem('token', result.token)
    localStorage.setItem('user', JSON.stringify(user))

    success.value = isRegister.value
      ? 'Account created successfully!'
      : 'Login successful!'

    await router.replace('/blogs')

  } catch (err) {
    error.value = err.message || 'Something went wrong.'
  } finally {
    loading.value = false
  }
}

// Switch Login / Register
const switchMode = () => {
  isRegister.value = !isRegister.value

  name.value = ''
  email.value = ''
  password.value = ''
  confirmPassword.value = ''

  error.value = ''
  success.value = ''
}

// Social login - backend OAuth will be connected later
const socialLogin = (provider) => {
  error.value = `${provider} login is not configured yet.`
}
</script>

<template>
  <div class="login-page">
    <div class="login-card">

      <div class="brand">
        <div class="brand-logo">B</div>
        <span>BlogSphere</span>
      </div>

      <div class="login-header">
        <h1>
          {{ isRegister ? 'Create your account' : 'Welcome to BlogSphere!' }}
        </h1>

        <p>
          {{
            isRegister
              ? 'Join our community and start sharing your stories.'
              : 'Sign in to continue your journey with BlogSphere.'
          }}
        </p>
      </div>

      <!-- Login / Register Form -->
      <form @submit.prevent="submitAuth">

        <div v-if="isRegister" class="form-group">
          <label for="name">Full Name</label>

          <input
            id="name"
            v-model="name"
            type="text"
            placeholder="Enter your full name"
            autocomplete="name"
            required
          />
        </div>

        <div class="form-group">
          <label for="email">Email Address</label>

          <input
            id="email"
            v-model="email"
            type="email"
            placeholder="Enter your email"
            autocomplete="email"
            required
          />
        </div>

        <div class="form-group">
          <label for="password">Password</label>

          <input
            id="password"
            v-model="password"
            type="password"
            placeholder="Enter your password"
            :autocomplete="isRegister ? 'new-password' : 'current-password'"
            minlength="6"
            required
          />
        </div>

        <div v-if="isRegister" class="form-group">
          <label for="confirm-password">Confirm Password</label>

          <input
            id="confirm-password"
            v-model="confirmPassword"
            type="password"
            placeholder="Confirm your password"
            autocomplete="new-password"
            minlength="6"
            required
          />
        </div>

        <p v-if="error" class="error-message">
          {{ error }}
        </p>

        <p v-if="success" class="success-message">
          {{ success }}
        </p>

        <button type="submit" class="submit-button" :disabled="loading">
          {{
            loading
              ? 'Please wait...'
              : isRegister
                ? 'Create Account'
                : 'Sign In'
          }}
        </button>

      </form>

      <div class="divider">
        <span>OR CONTINUE WITH</span>
      </div>

      <!-- Social Login -->
      <div class="social-buttons">

        <button type="button" disabled title="OAuth setup required">
          <strong>G</strong> Google
        </button>

        <button type="button" disabled title="OAuth setup required">
          <strong>GH</strong> GitHub
        </button>

        <button type="button" disabled title="OAuth setup required">
          <strong>f</strong> Facebook
        </button>

        <button type="button" disabled title="OAuth setup required">
          <strong>M</strong> Microsoft
        </button>

      </div>

      <p class="switch-text">
        {{
          isRegister
            ? 'Already have an account?'
            : "Don't have an account?"
        }}

        <button type="button" @click="switchMode">
          {{ isRegister ? 'Sign In' : 'Sign Up' }}
        </button>
      </p>

      <p class="login-footer">
        Welcome to <strong>BlogSphere</strong>
      </p>

    </div>
  </div>
</template>

<style scoped>
.login-page {
  min-height: 85vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px 20px;
  background: #f9fafb;
}

.login-card {
  width: 100%;
  max-width: 440px;
  padding: 38px;
  background: white;
  border: 1px solid #eaecf0;
  border-radius: 16px;
  box-shadow: 0 8px 30px rgba(16, 24, 40, 0.06);
}

.brand {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  margin-bottom: 28px;
  font-size: 22px;
  font-weight: 800;
  color: #101828;
}

.brand-logo {
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  border-radius: 10px;
  background: #1554e6;
  color: white;
  font-size: 24px;
}

.login-header {
  text-align: center;
  margin-bottom: 28px;
}

.login-header h1 {
  margin: 0 0 10px;
  color: #101828;
  font-size: 27px;
}

.login-header p {
  margin: 0;
  color: #667085;
  font-size: 14px;
  line-height: 1.6;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 18px;
}

.form-group label {
  color: #344054;
  font-size: 14px;
  font-weight: 600;
}

.form-group input {
  width: 100%;
  box-sizing: border-box;
  padding: 13px 14px;
  border: 1px solid #d0d5dd;
  border-radius: 9px;
  outline: none;
  font: inherit;
  font-size: 14px;
}

.form-group input:focus {
  border-color: #1554e6;
  box-shadow: 0 0 0 3px #dbe6fd;
}

.submit-button {
  width: 100%;
  padding: 14px;
  border: none;
  border-radius: 9px;
  background: #1554e6;
  color: white;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
}

.submit-button:hover {
  background: #1145c2;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error-message {
  color: #d92d20;
  font-size: 14px;
  margin-bottom: 15px;
}

.success-message {
  color: #067647;
  font-size: 14px;
  margin-bottom: 15px;
}

.divider {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 26px 0 20px;
  color: #98a2b3;
  font-size: 11px;
  font-weight: 600;
}

.divider::before,
.divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: #eaecf0;
}

.social-buttons {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.social-buttons button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  padding: 12px 8px;
  border: 1px solid #d0d5dd;
  border-radius: 9px;
  background: white;
  color: #344054;
  font-size: 13px;
}

.switch-text {
  margin-top: 25px;
  text-align: center;
  color: #667085;
  font-size: 14px;
}

.switch-text button {
  border: none;
  background: none;
  color: #1554e6;
  font-weight: 700;
  cursor: pointer;
}

.login-footer {
  margin: 25px 0 0;
  text-align: center;
  color: #667085;
  font-size: 13px;
}

@media (max-width: 480px) {
  .login-card {
    padding: 28px 22px;
  }
}
</style>
