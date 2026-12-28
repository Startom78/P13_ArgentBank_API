import { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { updateUserProfile } from '../../store/authSlice'
import './edit-name-modal.css'

// Lettres (accents compris), éventuellement séparées par un espace, un tiret
// ou une apostrophe : "Jean-Pierre", "D'Artagnan", "Le Grand" sont acceptés,
// "Tony3", "St@rk" ou "Tony--Stark" sont refusés.
const NAME_REGEX = /^\p{L}+(?:[ '-]\p{L}+)*$/u

const MESSAGES = {
    empty: 'le champ doit être rempli',
    invalid: 'caractères spéciaux et chiffres interdits',
    noChange: "aucune donnée n'a été modifiée",
    success: 'données mises à jour',
}

const FIELDS = [
    { name: 'firstName', label: 'Prénom', autoComplete: 'given-name' },
    { name: 'lastName', label: 'Nom', autoComplete: 'family-name' },
]

function validate(value) {
    const trimmed = value.trim()
    if (!trimmed) return MESSAGES.empty
    if (!NAME_REGEX.test(trimmed)) return MESSAGES.invalid
    return ''
}

function EditNameModal({ user, onClose }) {
    const dispatch = useDispatch()
    const [values, setValues] = useState({ firstName: user.firstName, lastName: user.lastName })
    const [errors, setErrors] = useState({ firstName: '', lastName: '' })
    const [status, setStatus] = useState({ type: '', message: '' })
    const [submitting, setSubmitting] = useState(false)

    // fermeture de la modale avec la touche Échap
    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') onClose()
        }
        document.addEventListener('keydown', handleKeyDown)
        return () => document.removeEventListener('keydown', handleKeyDown)
    }, [onClose])

    const handleChange = (event) => {
        const { name, value } = event.target
        setValues((prev) => ({ ...prev, [name]: value }))
        // l'erreur disparaît dès que l'utilisateur corrige le champ
        if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
        setStatus({ type: '', message: '' })
    }

    const handleSubmit = async (event) => {
        event.preventDefault()
        console.group('[Mise à jour] Modification du nom')

        // 1. Validation des champs : vides ou caractères spéciaux
        const newErrors = {
            firstName: validate(values.firstName),
            lastName: validate(values.lastName),
        }
        console.log('[Mise à jour] 1. Validation des champs :', {
            firstName: newErrors.firstName || 'OK',
            lastName: newErrors.lastName || 'OK',
        })
        setErrors(newErrors)
        if (newErrors.firstName || newErrors.lastName) {
            console.error('[Mise à jour] Formulaire invalide : envoi annulé')
            console.groupEnd()
            return
        }

        // 2. Comparaison avec les données actuelles : on ne garde que ce qui a changé
        const changes = {}
        FIELDS.forEach(({ name }) => {
            const newValue = values[name].trim()
            if (newValue !== user[name]) changes[name] = newValue
        })
        console.log('[Mise à jour] 2. Données actuelles :', {
            firstName: user.firstName,
            lastName: user.lastName,
        })
        console.log('[Mise à jour] 2. Champs modifiés :', changes)

        if (Object.keys(changes).length === 0) {
            console.warn(`[Mise à jour] ${MESSAGES.noChange} : aucune requête envoyée`)
            setStatus({ type: 'info', message: MESSAGES.noChange })
            console.groupEnd()
            return
        }

        // 3 à 5 : requête au serveur puis mise à jour du store (voir authSlice.js)
        setSubmitting(true)
        const result = await dispatch(updateUserProfile(changes))
        setSubmitting(false)

        if (updateUserProfile.fulfilled.match(result)) {
            console.log('[Mise à jour] 6. Terminé : fermeture de la modale')
            console.groupEnd()
            onClose()
        } else {
            console.error('[Mise à jour] Échec :', result.payload)
            setStatus({ type: 'error', message: result.payload })
            console.groupEnd()
        }
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div
                className="modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="edit-name-title"
                onClick={(e) => e.stopPropagation()}
            >
                <button type="button" className="modal-close" onClick={onClose} aria-label="Fermer">
                    ×
                </button>
                <h2 id="edit-name-title" className="modal-title">Modifier mon nom</h2>
                <form onSubmit={handleSubmit} noValidate>
                    {FIELDS.map(({ name, label, autoComplete }, index) => (
                        <div className="modal-input-wrapper" key={name}>
                            <label htmlFor={name}>{label}</label>
                            <input
                                type="text"
                                id={name}
                                name={name}
                                autoComplete={autoComplete}
                                autoFocus={index === 0}
                                value={values[name]}
                                onChange={handleChange}
                                className={errors[name] ? 'input-error' : ''}
                                aria-invalid={Boolean(errors[name])}
                            />
                            {errors[name] && <p className="modal-error">{errors[name]}</p>}
                        </div>
                    ))}
                    <button type="submit" className="modal-submit" disabled={submitting}>
                        {submitting ? 'Mise à jour…' : 'Mettre à jour les données'}
                    </button>
                    {status.message && (
                        <p className={status.type === 'error' ? 'modal-error' : 'modal-info'}>
                            {status.message}
                        </p>
                    )}
                </form>
            </div>
        </div>
    )
}

export default EditNameModal
