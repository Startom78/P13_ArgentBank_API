import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'

const API_URL = 'http://localhost:3001/api/v1'

// Au chargement de l'app, on récupère un éventuel token déjà stocké
// (localStorage si "Remember me" était coché, sinon sessionStorage)
const storedToken = localStorage.getItem('token') || sessionStorage.getItem('token')

// Récupère le profil de l'utilisateur connecté (prénom, nom, email…)
export const fetchUserProfile = createAsyncThunk(
    'auth/fetchUserProfile',
    async (_, { getState, rejectWithValue }) => {
        const { token } = getState().auth
        try {
            const response = await fetch(`${API_URL}/user/profile`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
            })
            const data = await response.json()
            if (!response.ok) {
                // token refusé par le serveur : on le supprime du stockage
                localStorage.removeItem('token')
                sessionStorage.removeItem('token')
                return rejectWithValue(data?.message ?? 'profil indisponible')
            }
            return data.body
        } catch {
            return rejectWithValue('la connexion au serveur a échoué')
        }
    }
)

const authSlice = createSlice({
    name: 'auth',
    initialState: {
        token: storedToken,
        user: null,
        status: 'idle',
    },
    reducers: {
        loginSuccess: (state, action) => {
            state.token = action.payload
            state.user = null
            state.status = 'idle'
        },
        logout: (state) => {
            state.token = null
            state.user = null
            state.status = 'idle'
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchUserProfile.pending, (state) => {
                state.status = 'loading'
            })
            .addCase(fetchUserProfile.fulfilled, (state, action) => {
                state.status = 'succeeded'
                state.user = action.payload
            })
            .addCase(fetchUserProfile.rejected, (state) => {
                // token invalide ou expiré : on déconnecte
                state.status = 'failed'
                state.token = null
                state.user = null
            })
    },
})

export const { loginSuccess, logout } = authSlice.actions
export default authSlice.reducer
