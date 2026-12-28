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

// Met à jour le prénom et/ou le nom de l'utilisateur connecté.
// `changes` ne contient QUE les champs modifiés, ex. { firstName: 'Tony' }
export const updateUserProfile = createAsyncThunk(
    'auth/updateUserProfile',
    async (changes, { getState, rejectWithValue }) => {
        const { token } = getState().auth
        console.log('[Mise à jour] 3. Envoi de la requête PUT /user/profile avec :', changes)
        try {
            const response = await fetch(`${API_URL}/user/profile`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(changes),
            })
            const data = await response.json()
            console.log(`[Mise à jour] 4. Réponse du serveur (statut ${response.status}) :`, data)
            if (!response.ok) {
                return rejectWithValue(data?.message ?? 'la mise à jour a échoué')
            }
            // le serveur renvoie le profil complet tel qu'enregistré dans MongoDB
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
            .addCase(updateUserProfile.fulfilled, (state, action) => {
                // le store est mis à jour : le titre du dashboard et le Header
                // se re-rendent automatiquement avec le nouveau nom
                state.user = { ...state.user, ...action.payload }
                console.log('[Mise à jour] 5. Store Redux mis à jour, nouvel utilisateur :', {
                    firstName: state.user.firstName,
                    lastName: state.user.lastName,
                })
            })
    },
})

export const { loginSuccess, logout } = authSlice.actions
export default authSlice.reducer
