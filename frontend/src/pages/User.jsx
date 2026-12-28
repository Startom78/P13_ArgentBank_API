import { useCallback, useState } from 'react'
import { useSelector } from 'react-redux'
import EditNameModal from '../components/edit-name-modal/Edit-name-modal'
import './user.css'

const accounts = [
    { title: 'Argent Bank Checking (x8349)', amount: '$2,082.79', description: 'Available Balance' },
    { title: 'Argent Bank Savings (x6712)', amount: '$10,928.42', description: 'Available Balance' },
    { title: 'Argent Bank Credit Card (x8349)', amount: '$184.30', description: 'Current Balance' },
]

function User() {
    // prénom et nom de l'utilisateur connecté, récupérés depuis le store Redux
    const user = useSelector((state) => state.auth.user)
    const [isEditing, setIsEditing] = useState(false)
    const closeModal = useCallback(() => setIsEditing(false), [])

    return (
        <div className="user-page">
            <div className="user-header">
                <h1 className="user-title">
                    Welcome back
                    <br />
                    {user ? `${user.firstName} ${user.lastName}!` : '…'}
                </h1>
                <button
                    type="button"
                    className="edit-button"
                    onClick={() => setIsEditing(true)}
                    disabled={!user}
                >
                    Edit Name
                </button>
            </div>

            <h2 className="sr-only">Accounts</h2>

            {accounts.map((account) => (
                <section className="account" key={account.title}>
                    <div className="account-content-wrapper">
                        <h3 className="account-title">{account.title}</h3>
                        <p className="account-amount">{account.amount}</p>
                        <p className="account-amount-description">{account.description}</p>
                    </div>
                    <div className="account-content-wrapper cta">
                        <button type="button" className="transaction-button">View transactions</button>
                    </div>
                </section>
            ))}

            {isEditing && user && <EditNameModal user={user} onClose={closeModal} />}
        </div>
    )
}

export default User
