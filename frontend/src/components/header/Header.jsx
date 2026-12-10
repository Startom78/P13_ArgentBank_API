import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import './header.css'
import logo from '../../assets/argentBankLogo.png'
import { logout } from '../../store/authSlice'
import SignInNav from '../buttons/sign-in-nav/Sign-in-nav'
import UserPageButton from '../buttons/user-page-button/User-page-button'
import Logout from '../buttons/logout/Logout'

function Header() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { token, user } = useSelector((state) => state.auth)

  const handleLogout = () => {
    localStorage.removeItem('token')
    sessionStorage.removeItem('token')
    dispatch(logout())
    navigate('/')
  }

  return (
    // contient le logo et, selon l'état de connexion, Sign In ou prénom + Sign Out
    <nav className="header">
      <Link className="header-logo" to="/">
        <img src={logo} alt="Argent Bank Logo" />
      </Link>
      {token ? (
        <div className="header-nav">
          <UserPageButton firstName={user?.firstName} />
          <Logout onLogout={handleLogout} />
        </div>
      ) : (
        <SignInNav />
      )}
    </nav>
  )
}

export default Header
