import { configureStore } from '@reduxjs/toolkit'
import authReducer from './authSlice'

const store = configureStore({
    reducer: {
        auth: authReducer,
    },
})

// Recopie l'utilisateur connecté dans le localStorage (clé "user"), pour le voir
// dans les outils de développement. Redux reste la source utilisée par l'app.
let savedUser
function syncUserToLocalStorage() {
    const { user } = store.getState().auth
    if (user === savedUser) return
    savedUser = user

    if (user) {
        const { firstName, lastName, email } = user
        localStorage.setItem('user', JSON.stringify({ firstName, lastName, email }))
    } else {
        localStorage.removeItem('user')
    }
}

syncUserToLocalStorage() // au démarrage : efface un éventuel ancien utilisateur
store.subscribe(syncUserToLocalStorage) // puis à chaque changement du store

export default store
